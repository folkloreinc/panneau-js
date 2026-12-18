// Runs the checks of CI locally, with at most two checks at once.
//
//     npm run verify
//
// Use --affected for the quick checks plus affected types and tests. Storybook and the
// smoke test need Chromium for Playwright (`npx playwright install chromium`). The changeset
// check compares with origin/v5.x as it is locally: fetch it first.
//
//     node scripts/verify.js --decisions
//
// only checks that the table of docs/decisions/README.md and the `Status:` line of each record
// agree: the same state, and the same decisions that amend, extend or supersede it. And that a
// record a later one changes says so: its status names every record whose `Amends:`, `Changes:`,
// `Extends:` or `Supersedes:` line names it.
//
//     node scripts/verify.js --quick
//
// only runs the quick checks of the first CI job, in a few seconds: the pre-push hook
// (.githooks/pre-push) runs it. Prettier and ESLint only read the files that the branch changes
// since it left origin/v5.x (all of them when their config changes, or without origin/v5.x).
// It runs every quick check, even after one fails, and says which command fixes each failure.
// `--base <ref>` compares with another ref than origin/v5.x (a branch stacked on another).
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { relative, resolve } from 'node:path';

import { affectedChecks, runChecks } from './verification.js';
import { readWorkspacePackages } from './workspaces.js';

const root = resolve(import.meta.dirname, '..');

/**
 * The state of a status ("accepted" in "Accepted, amended by 0035"), and the numbers of the
 * decisions it names, sorted.
 */
function parseStatus(status, numbers) {
    const state = status.match(/^[A-Za-z]+/)?.[0].toLowerCase() ?? '';
    return { state, refs: [...new Set(numbers)].sort().join(', ') };
}

/** The problems between the table of docs/decisions/README.md and the records. */
function checkDecisions() {
    const dir = resolve(root, 'docs/decisions');
    const states = ['proposed', 'accepted', 'deprecated', 'superseded', 'rejected'];
    const problems = [];
    const records = readdirSync(dir).filter((file) => /^\d{4}-.+\.md$/.test(file));
    // The records each one changes ("- Amends: [0082](…)"), and the records each status names.
    const changes = [];
    const named = new Map();
    const rows = new Map();
    const table = readFileSync(resolve(dir, 'README.md'), 'utf8');
    for (const line of table.split('\n')) {
        // | [0045](0045-current-context.md) | A current context… | Accepted |
        const row = line.match(/^\|\s*\[(\d{4})\]\(([^)]+)\)\s*\|.*\|\s*([^|]*?)\s*\|\s*$/);
        if (!row) {
            continue;
        }
        const [, number, file, status] = row;
        if (rows.has(number)) {
            problems.push(`${number}: two rows in the table`);
        }
        rows.set(number, { file, status });
    }
    for (const file of records) {
        const number = file.slice(0, 4);
        const row = rows.get(number);
        rows.delete(number);
        if (!row) {
            problems.push(`${number}: no row in the table of README.md`);
            continue;
        }
        if (row.file !== file) {
            problems.push(`${number}: the table links to ${row.file}, not ${file}`);
        }
        const text = readFileSync(resolve(dir, file), 'utf8');
        const line = text.match(/^- Status: (.+)$/m)?.[1];
        if (!line) {
            problems.push(`${number}: no "- Status:" line in ${file}`);
            continue;
        }
        named.set(number, new Set([...line.matchAll(/\[(\d{4})\]\(/g)].map(([, ref]) => ref)));
        for (const [, verb, targets] of text.matchAll(
            /^- (Amends|Changes|Extends|Supersedes): (.+)$/gm,
        )) {
            for (const [, target] of targets.matchAll(/\[(\d{4})\]\(/g)) {
                changes.push({ number, verb: verb.toLowerCase(), target });
            }
        }
        // The decisions that the status line links to, and the numbers in the table's cell.
        const record = parseStatus(
            line,
            [...line.matchAll(/\[(\d{4})\]\(/g)].map(([, ref]) => ref),
        );
        const cell = parseStatus(row.status, row.status.match(/\b\d{4}\b/g) ?? []);
        if (!states.includes(record.state)) {
            problems.push(`${number}: unknown state "${record.state}" in ${file}`);
        }
        if (record.state !== cell.state) {
            problems.push(
                `${number}: "${record.state}" in ${file}, "${row.status}" in the table (it starts with the state)`,
            );
        }
        if (record.refs !== cell.refs) {
            problems.push(
                `${number}: the status names ${record.refs || 'no decision'} in ${file}, ${cell.refs || 'none'} in the table`,
            );
        }
    }
    for (const { number, verb, target } of changes) {
        if (named.has(target) && !named.get(target).has(number)) {
            problems.push(`${target}: ${number} ${verb} it, and its status doesn't name ${number}`);
        }
    }
    for (const [number, { file }] of rows) {
        if (!existsSync(resolve(dir, file))) {
            problems.push(`${number}: the table links to ${file}, which doesn't exist`);
        }
    }
    return problems;
}

if (process.argv.includes('--decisions')) {
    const problems = checkDecisions();
    for (const problem of problems) {
        console.error(problem);
    }
    console.log(
        problems.length > 0
            ? `\nThe decisions of docs/decisions disagree: ${problems.length} problems.`
            : 'The table of docs/decisions/README.md agrees with the records, and each record names the ones that change it.',
    );
    process.exit(problems.length > 0 ? 1 : 0);
}

// Git sets GIT_DIR for its hooks, to the folder of the worktree in .git/worktrees/ when it runs in
// a worktree: `changeset status` then finds no changeset on the branch. Git and the checks find the
// repository from the root instead.
const gitVariables = ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_COMMON_DIR', 'GIT_PREFIX'];
const env = Object.fromEntries(
    Object.entries(process.env).filter(([name]) => !gitVariables.includes(name)),
);
const git = (...args) => execFileSync('git', args, { cwd: root, env, encoding: 'utf8' }).trim();

const affected = process.argv.includes('--affected');
const quick = process.argv.includes('--quick');
const baseIndex = process.argv.indexOf('--base');
const baseRef = baseIndex > 0 ? process.argv[baseIndex + 1] : 'origin/v5.x';
const branch = git('rev-parse', '--abbrev-ref', 'HEAD');
// Like CI: v5.x itself and "Version packages" branches need no changeset.
const needsChangeset = branch !== 'v5.x' && !branch.startsWith('changeset-release/');

// Include both sides of a rename. Quick mode compares committed files only.
function changedFiles() {
    let base;
    try {
        base = git('merge-base', 'HEAD', baseRef);
    } catch {
        return null;
    }
    const paths = (...args) =>
        execFileSync('git', args, { cwd: root, env, encoding: 'utf8' }).split('\0').filter(Boolean);
    const files = paths(
        'diff',
        '--name-only',
        '--no-renames',
        '-z',
        base,
        ...(affected ? [] : ['HEAD']),
    );
    if (affected) {
        files.push(...paths('ls-files', '--others', '--exclude-standard', '-z'));
    }
    return files;
}

// Plugin updates can change diagnostics even when the source and config stay the same.
const lock = createHash('sha256')
    .update(readFileSync(resolve(root, 'package-lock.json')))
    .digest('hex')
    .slice(0, 16);
const cache = (tool) => [
    '--cache',
    '--cache-strategy',
    'content',
    '--cache-location',
    'node_modules/.cache/verify-' + tool + '-' + lock,
];
const format = [
    'Format',
    'npm',
    ['run', 'format:check', '--', ...cache('prettier')],
    'npm run format',
];
const lint = [
    'Lint',
    'npm',
    ['run', 'lint', '--', ...cache('eslint')],
    'npx eslint --fix ., then the rest by hand',
];

const changeset = needsChangeset
    ? [
          [
              'Changeset',
              'npx',
              ['changeset', 'status', `--since=${baseRef}`],
              'npx changeset (or npx changeset --empty for a change that ships nothing)',
          ],
      ]
    : [];

let checks;
if (quick || affected) {
    const changed = changedFiles();
    const shared =
        /^(\.prettierrc.*|prettier\.config\..*|\.prettierignore|eslint\.config\..*|package-lock\.json)$/;
    const files =
        changed === null || changed.some((file) => shared.test(file))
            ? null
            : changed.filter((file) => existsSync(resolve(root, file))).map((file) => './' + file);
    const linted = files?.filter((file) => /\.[cm]?[jt]sx?$/.test(file));
    checks = [
        files === null
            ? format
            : files.length > 0 && [
                  'Format',
                  'npx',
                  [
                      'prettier',
                      '--check',
                      '--ignore-unknown',
                      '--no-error-on-unmatched-pattern',
                      ...files,
                  ],
                  'npm run format',
              ],
        [
            'Decisions',
            'node',
            ['scripts/verify.js', '--decisions'],
            'make the table of docs/decisions/README.md and the "- Status:" lines of the records agree',
        ],
        linted === undefined
            ? lint
            : linted.length > 0 && [
                  'Lint',
                  'npx',
                  ['eslint', '--no-warn-ignored', ...linted],
                  `npx eslint --fix ${linted.join(' ')}, then the rest by hand`,
              ],
        [
            'Layers',
            'npm',
            ['run', 'check:layers'],
            'remove the dependency, or change the row of the package in docs/packages.md',
        ],
        [
            'Dependencies',
            'node',
            ['scripts/check-dependencies.js'],
            'declare what the package imports in its package.json',
        ],
        ...(changed?.length === 0 ? [] : changeset),
    ].filter(Boolean);
    if (affected) {
        const packages = readWorkspacePackages().map((pkg) => ({
            ...pkg,
            folder: relative(root, pkg.folder).replaceAll('\\', '/'),
        }));
        const selected = affectedChecks(changed, packages);
        console.log(
            selected.length
                ? 'Checking affected packages and their dependents.'
                : 'No affected types or tests.',
        );
        checks.push(...selected);
    }
} else {
    checks = [
        format,
        ['Decisions', 'node', ['scripts/verify.js', '--decisions']],
        lint,
        ['Layers', 'npm', ['run', 'check:layers']],
        ['Dependencies', 'node', ['scripts/check-dependencies.js']],
        ...changeset,
        ['Typecheck (root)', 'npx', ['tsc', '-p', 'tsconfig.json']],
        ['Typecheck (packages)', 'npm', ['run', 'typecheck']],
        ['Build', 'npm', ['run', 'build']],
        [
            'API reports',
            'node',
            ['scripts/api-report.js', '--workspaces', '--check'],
            'npm run api',
        ],
        ['API breaking changes', 'node', ['scripts/api-breaking.js']],
        ['Package template', 'npm', ['run', 'test:create-package']],
        ['Test', 'npm', ['test']],
        ['Storybook tests', 'npm', ['run', 'test:storybook', '--', '--project', 'storybook']],
        [
            'Storybook dark, touch',
            'npm',
            ['run', 'test:storybook', '--', '--project', 'storybook-dark-touch'],
        ],
        ['Storybook build', 'npm', ['run', 'build-storybook', '--', '--quiet']],
        ['Smoke test', 'npm', ['run', 'test:smoke']],
        ['Types (NodeNext)', 'npm', ['run', 'test:types']],
        ['Icons in bundles', 'npm', ['run', 'test:icons']],
        ['Bundle size', 'npm', ['run', 'test:bundle-size']],
    ];
}

// Browser and unit tests read sources. Keep builds and their consumers together.
const lanes = [checks];
if (!quick && !process.argv.includes('--serial')) {
    const independent = new Set([
        'Test',
        'Storybook tests',
        'Storybook dark, touch',
        'Storybook (both projects)',
    ]);
    if (!affected) independent.add('Lint');
    lanes.push(checks.filter(([name]) => independent.has(name)));
    lanes[0] = checks.filter(([name]) => !independent.has(name));
}
const results = [];
const started = performance.now();
await runChecks(
    lanes,
    async ([name, command, args, fix]) => {
        const shown =
            args.length > 12 ? [...args.slice(0, 12), `… (${args.length} arguments)`] : args;
        console.log(`\n=== ${name}: ${command} ${shown.join(' ')}\n`);
        const start = performance.now();
        const passed = await new Promise((done) => {
            const child = spawn(command, args, { cwd: root, env, stdio: 'inherit' });
            child.on('error', (error) => console.error(name, error.message));
            child.on('close', (code) => done(code === 0));
        });
        results.push({ name, fix, seconds: (performance.now() - start) / 1000, passed });
        return passed;
    },
    quick,
);

console.log('\n=== Summary\n');
for (const { name, seconds, passed } of results) {
    console.log(`${passed ? 'ok  ' : 'FAIL'}  ${name.padEnd(22)} ${seconds.toFixed(1)} s`);
}
const total = (performance.now() - started) / 1000;
const failures = results.filter(({ passed }) => !passed);
console.log(`\n${failures.length > 0 ? 'Failed' : 'All checks passed'} in ${total.toFixed(1)} s.`);
for (const { name, fix } of failures.filter(({ fix }) => fix)) {
    console.log(`To fix ${name}: ${fix}`);
}
process.exitCode = failures.length > 0 ? 1 : 0;
