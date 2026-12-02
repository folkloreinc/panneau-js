// Fails a pull request that breaks the public API without a `major` changeset (decision 0121).
//
//     node scripts/api-breaking.js [--base origin/v5.x] [--root <repository>]
//
// It compares the reports of `packages/*/api/` with those of the base branch:
//
// - `*.api.md`, without the internal entry points (`*-internal.api.md`, outside semver): a removed
//   declaration or member, a changed declaration or member, or an added required member of an
//   interface is breaking; an added declaration or optional member is not;
// - `*.classes.md`: a removed class name is breaking (decision 0024);
// - `intl.messages.md`: a removed id, a removed placeholder, a placeholder whose type changed, or
//   a removed `plural` or `select` branch is breaking; an added branch or placeholder is not.
//
// Each package whose report has a breaking change needs a `major` bump in a changeset that the pull
// request adds. The script prints each breaking change, with its old and new line.
//
// It is an alert, not a proof of compatibility: it reads the reports, not the behavior, and a
// widened type can be safe or not depending on where it is. A maintainer can let a false positive
// through with the `api-break-reviewed` label: the label counts only when someone other than the
// author of the pull request added it, and the description says why, on a line that starts with
// `API break reviewed:`. CI gives the label's state through the environment, from the event
// (`.github/workflows/api-breaking.yml`):
//
//     API_BREAK_LABELED=true        the pull request has the label
//     API_BREAK_LABELED_BY=<login>  who added it last
//     API_BREAK_LABELED_AT=<date>   when they added it
//     HEAD_PUSHED_AT=<date>         when the head commit was pushed: a label added before counts not
//     PR_AUTHOR=<login>             the author of the pull request
//     PR_BODY=<text>                its description
//
// The check is off while `.changeset/pre.json` exists: breaking changes are expected until 5.0.0,
// so it turns itself on with the release that exits pre-release mode.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { parseMessagesReport } from './messages-report.js';

/**
 * The TypeScript of an API report, without its imports and comments. A report without its `ts`
 * block is not one: reading it as empty would let every removal through.
 */
function reportCode(report) {
    if (report.trim() === '') {
        return '';
    }
    const match = /```ts\n([\s\S]*?)\n```/.exec(report);
    if (match === null) {
        throw new Error('An API report without its ```ts block: is it an API Extractor report?');
    }
    return match[1]
        .split('\n')
        .filter((line) => !/^\s*\/\//.test(line) && !/^import /.test(line))
        .join('\n');
}

/** The first word of a top-level declaration, exported or not. */
const DECLARATION_START =
    /^(?:export|declare|abstract|const|let|var|function|type|interface|class|enum|namespace) /;

/**
 * The name and kind of a declaration, from its first line. `exported` is false for a declaration
 * that API Extractor renamed (`function Text_2(…)`), exported by a later `export { Text_2 as Text }`.
 */
function declarationName(line) {
    const match =
        /^(export )?(?:declare )?(?:abstract )?(?:const )?(function|interface|type|const|let|var|class|enum|namespace) ([\w$]+)/.exec(
            line,
        );
    if (match !== null) {
        return { kind: match[2], name: match[3], exported: match[1] !== undefined };
    }
    return undefined;
}

/** The names of an `export { A as B, C }` line: `[local, exported]` pairs. */
function reexports(line) {
    const match = /^export \{([^}]*)\}/.exec(line);
    if (match === null) {
        return undefined;
    }
    return match[1]
        .split(',')
        .map((part) => part.trim())
        .filter((part) => part !== '')
        .map((part) => {
            const [local, exported = local] = part.split(/\s+as\s+/);
            return [local, exported];
        });
}

/**
 * The members of an interface or class: the lines indented by four spaces, each with the lines
 * indented further that continue it. A member is keyed by its name, or by its whole line for call
 * and index signatures.
 */
function parseMembers(lines) {
    const members = new Map();
    let current;
    for (const line of lines) {
        if (/^ {4}[^\s})\]]/.test(line)) {
            const text = line.trim();
            const name =
                /^(?:readonly |static |protected |get |set )*(['"]?[\w$-]+['"]?)(\??)\s*[:(<]/.exec(
                    text,
                );
            const key = name === null ? text : name[1];
            current = { text, optional: name !== null && name[2] === '?' };
            const previous = members.get(key);
            members.set(
                key,
                previous === undefined
                    ? current
                    : (current = { ...previous, text: `${previous.text}\n${text}` }),
            );
        } else if (/^ {4,}\S/.test(line) && current !== undefined) {
            current.text += `\n${line.trim()}`;
        }
    }
    return members;
}

/** Adds a declaration under `name`; overloads share their name. */
function addDeclaration(declarations, name, declaration) {
    const previous = declarations.get(name);
    declarations.set(
        name,
        previous === undefined
            ? declaration
            : { ...previous, head: `${previous.head}\n${declaration.head}` },
    );
}

/**
 * Splits an API report into its declarations, by exported name. A declaration that API Extractor
 * renamed to avoid a clash (`Text_2`, re-exported as `Text`) is read under its exported name; a
 * re-export of another module's name (`export { DialogTrigger as PopoverTrigger }`) is kept as its
 * line.
 */
export function parseApiReport(report) {
    const lines = reportCode(report).split('\n');
    const blocks = [];
    for (const line of lines) {
        if (DECLARATION_START.test(line)) {
            blocks.push([line]);
        } else if (blocks.length > 0) {
            blocks.at(-1).push(line);
        }
    }
    const locals = new Map();
    const declarations = new Map();
    const reexported = new Set();
    for (const blockLines of blocks) {
        while (blockLines.length > 1 && blockLines.at(-1).trim() === '') {
            blockLines.pop();
        }
        const pairs = reexports(blockLines[0]);
        if (pairs !== undefined) {
            for (const [local, name] of pairs) {
                const declaration = locals.get(local);
                if (declaration === undefined) {
                    addDeclaration(declarations, name, {
                        kind: 'export',
                        head: pairs.length === 1 ? blockLines[0] : `export { ${local} as ${name} }`,
                        members: new Map(),
                    });
                    continue;
                }
                reexported.add(local);
                // The head names the exported name: a rename by API Extractor alone (`Text_2` to
                // `Text_3`) is not a change.
                addDeclaration(declarations, name, {
                    ...declaration,
                    head: declaration.head.replace(
                        new RegExp(`\\b${local.replace(/\$/g, '\\$')}\\b`),
                        name,
                    ),
                });
            }
            continue;
        }
        const header = declarationName(blockLines[0]);
        if (header === undefined) {
            continue;
        }
        const isContainer = header.kind === 'interface' || header.kind === 'class';
        const declaration = {
            kind: header.kind,
            head: isContainer ? blockLines[0] : blockLines.join('\n'),
            members: isContainer ? parseMembers(blockLines.slice(1)) : new Map(),
        };
        addDeclaration(header.exported ? declarations : locals, header.name, declaration);
    }
    // A declaration that is neither exported nor re-exported is still in the report because a
    // public signature uses it: its changes count, under its own name.
    for (const [name, declaration] of locals) {
        if (!reexported.has(name) && !declarations.has(name)) {
            declarations.set(name, declaration);
        }
    }
    return declarations;
}

/** The breaking changes between two versions of an API report. */
export function compareApiReports(before, after) {
    const changes = [];
    const old = parseApiReport(before);
    const current = parseApiReport(after);
    for (const [name, declaration] of old) {
        const next = current.get(name);
        if (next === undefined) {
            changes.push({ name, change: 'removed', before: declaration.head });
            continue;
        }
        if (next.head !== declaration.head) {
            changes.push({ name, change: 'changed', before: declaration.head, after: next.head });
        }
        for (const [member, { text }] of declaration.members) {
            const nextMember = next.members.get(member);
            if (nextMember === undefined) {
                changes.push({ name: `${name}.${member}`, change: 'removed', before: text });
            } else if (nextMember.text !== text) {
                changes.push({
                    name: `${name}.${member}`,
                    change: 'changed',
                    before: text,
                    after: nextMember.text,
                });
            }
        }
        if (next.kind === 'interface') {
            for (const [member, { text, optional }] of next.members) {
                if (!declaration.members.has(member) && !optional) {
                    changes.push({
                        name: `${name}.${member}`,
                        change: 'added as required',
                        after: text,
                    });
                }
            }
        }
    }
    return changes;
}

/** The class names of a `*.classes.md` report. */
function parseClasses(report) {
    return new Set([...report.matchAll(/^- `\.([^`]+)`$/gm)].map((match) => match[1]));
}

/** The class names that a version of a `*.classes.md` report removes. */
export function compareClassReports(before, after) {
    const current = parseClasses(after);
    return [...parseClasses(before)]
        .filter((name) => !current.has(name))
        .map((name) => ({ name: `.${name}`, change: 'removed' }));
}

/** The breaking changes between two versions of `intl.messages.md`. */
export function compareMessageReports(before, after) {
    const changes = [];
    const current = parseMessagesReport(after);
    for (const [id, placeholders] of parseMessagesReport(before)) {
        const next = current.get(id);
        if (next === undefined) {
            changes.push({ name: id, change: 'removed' });
            continue;
        }
        for (const [name, { type, branches }] of placeholders) {
            const nextPlaceholder = next.get(name);
            if (nextPlaceholder === undefined) {
                changes.push({ name: `${id} {${name}}`, change: 'removed' });
                continue;
            }
            if (nextPlaceholder.type !== type) {
                changes.push({
                    name: `${id} {${name}}`,
                    change: 'changed',
                    before: type,
                    after: nextPlaceholder.type,
                });
            }
            const removed = branches.filter((branch) => !nextPlaceholder.branches.includes(branch));
            if (removed.length > 0) {
                changes.push({
                    name: `${id} {${name}}`,
                    change: `lost the branches ${removed.join(', ')}`,
                });
            }
        }
    }
    return changes;
}

/** The breaking changes of one report, by its kind. */
export function compareReports(file, before, after) {
    if (file.endsWith('.classes.md')) {
        return compareClassReports(before, after ?? '');
    }
    if (file.endsWith('.messages.md')) {
        return compareMessageReports(before, after ?? '');
    }
    return compareApiReports(before, after ?? '');
}

/** Whether a report is checked: public API reports, class names and messages. */
export function isCheckedReport(file) {
    return (
        /^packages\/[^/]+\/api\/[^/]+\.(api|classes|messages)\.md$/.test(file) &&
        !file.endsWith('-internal.api.md')
    );
}

/** The bump of each package in the frontmatter of a changeset. */
export function parseChangeset(content) {
    const frontmatter = /^---\n([\s\S]*?)\n---/.exec(content)?.[1] ?? '';
    return new Map(
        [...frontmatter.matchAll(/^\s*['"]?([^'":\s]+)['"]?\s*:\s*(major|minor|patch)\s*$/gm)].map(
            (match) => [match[1], match[2]],
        ),
    );
}

/**
 * Whether a maintainer let the breaking changes through: the label is on the pull request, someone
 * other than its author added it after the last push, and the description gives the reason.
 */
export function overrideOf(env) {
    if (env.API_BREAK_LABELED !== 'true') {
        return { allowed: false };
    }
    const by = env.API_BREAK_LABELED_BY ?? '';
    const author = env.PR_AUTHOR ?? '';
    if (by === '' || by === author) {
        return {
            allowed: false,
            reason: 'the `api-break-reviewed` label counts only when someone other than the author of the pull request adds it.',
        };
    }
    const labeledAt = Date.parse(env.API_BREAK_LABELED_AT ?? '');
    const pushedAt = Date.parse(env.HEAD_PUSHED_AT ?? '');
    if (Number.isNaN(labeledAt) || Number.isNaN(pushedAt) || labeledAt < pushedAt) {
        return {
            allowed: false,
            reason: 'the `api-break-reviewed` label was added before the last push: a maintainer reviews the new commits, then removes and adds the label again.',
        };
    }
    if (!/^\s*API break reviewed:\s*\S/im.test(env.PR_BODY ?? '')) {
        return {
            allowed: false,
            reason: 'with the `api-break-reviewed` label, the description needs a line `API break reviewed: <why it is safe>`.',
        };
    }
    return { allowed: true, by };
}

function format({ name, change, before, after }) {
    const lines = [`  ${name}: ${change}`];
    if (before !== undefined) {
        lines.push(...before.split('\n').map((line) => `    - ${line}`));
    }
    if (after !== undefined) {
        lines.push(...after.split('\n').map((line) => `    + ${line}`));
    }
    return lines.join('\n');
}

/**
 * The files that changed since `base`, with their status (`A`, `M`, `D`…). Renames are a deletion
 * and an addition, so that a moved report is compared as removed.
 */
function changedFiles(git, range, pathspec, filter) {
    return git([
        'diff',
        '--name-status',
        '--no-renames',
        ...(filter === undefined ? [] : [`--diff-filter=${filter}`]),
        range,
        '--',
        pathspec,
    ])
        .split('\n')
        .filter((line) => line !== '')
        .map((line) => {
            const [status, file] = line.split('\t');
            return { status, file };
        });
}

/**
 * Checks the reports of the repository at `root` against `base`, and returns the exit code. `env`
 * gives the label's state, `log` and `error` print.
 */
export function check({ root, base, env, log = console.log, error = console.error }) {
    const git = (args) =>
        execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    if (existsSync(resolve(root, '.changeset/pre.json'))) {
        log(
            'Pre-release mode (.changeset/pre.json): breaking changes are expected, the check is off.',
        );
        return 0;
    }
    const range = `${base}...HEAD`;
    const mergeBase = git(['merge-base', base, 'HEAD']).trim();
    const files = changedFiles(git, range, 'packages/*/api/*.md').filter(({ file }) =>
        isCheckedReport(file),
    );
    const breaking = new Map();
    for (const { status, file } of files) {
        if (status === 'A') {
            continue;
        }
        // The report existed at the base: a failure to read it is an error, not a pass.
        const before = git(['show', `${mergeBase}:${file}`]);
        const path = resolve(root, file);
        const after = existsSync(path) ? readFileSync(path, 'utf8') : undefined;
        let changes;
        try {
            changes = compareReports(file, before, after);
        } catch (cause) {
            error(`${file}: ${cause.message}`);
            return 1;
        }
        if (changes.length > 0) {
            const folder = file.split('/')[1];
            const { name } = JSON.parse(
                git(['show', `${mergeBase}:packages/${folder}/package.json`]),
            );
            breaking.set(file, { name, changes });
        }
    }
    if (breaking.size === 0) {
        log(`No breaking change in the API reports (${files.length} changed).`);
        return 0;
    }

    const bumps = new Map();
    for (const { file } of changedFiles(git, range, '.changeset/*.md', 'A')) {
        if (file.endsWith('README.md')) {
            continue;
        }
        for (const [name, bump] of parseChangeset(readFileSync(resolve(root, file), 'utf8'))) {
            if (bump === 'major') {
                bumps.set(name, file);
            }
        }
    }

    const override = overrideOf(env);
    let failed = false;
    for (const [file, { name, changes }] of breaking) {
        const covered = bumps.has(name);
        log(
            `${file} (${name}): ${changes.length} breaking change${changes.length > 1 ? 's' : ''}${covered ? `, with a major bump in ${bumps.get(name)}` : ''}`,
        );
        log(changes.map(format).join('\n'));
        if (!covered) {
            failed = true;
        }
    }
    if (!failed) {
        return 0;
    }
    if (override.allowed) {
        log(
            `\nNo major changeset, but ${override.by} added the api-break-reviewed label: let through.`,
        );
        return 0;
    }
    error(
        '\nThese changes break the public API: add a changeset with a `major` bump of each package above (`npx changeset`), or undo them.' +
            (override.reason === undefined ? '' : `\nNot let through: ${override.reason}`) +
            '\nThis check is an alert, not a proof: a maintainer can let a false positive through with the `api-break-reviewed` label (see "Breaking changes" in docs/packages.md).',
    );
    return 1;
}

if (process.argv[1] === import.meta.filename) {
    const { values: options } = parseArgs({
        options: {
            base: { type: 'string', default: 'origin/v5.x' },
            root: { type: 'string', default: resolve(import.meta.dirname, '..') },
        },
    });
    process.exit(check({ root: resolve(options.root), base: options.base, env: process.env }));
}
