// The screenshots of the stories tagged `visual` (decision 0139, docs/ci.md).
//
//     node scripts/screenshots.js accept <run>
//
// takes the screenshots of a failed run of the `Screenshots` job of CI (its id, or the URL of the
// run or of the job) and puts them in place of the references, or as new ones. Look at them with
// `git diff`, then commit them. It needs `gh`, signed in.
//
//     node scripts/screenshots.js collect
//
// is what CI runs when screenshots differ: it puts the reference next to each new screenshot and
// the difference in `.vitest-attachments`, which CI uploads, and says how to accept them.
//
// Vitest writes, for a story `On one line` of `packages/lists/src/filters/FilterBar.stories.tsx`:
//
// - the reference: `packages/lists/src/filters/__screenshots__/FilterBar.stories.tsx/On-One-Line-chromium-linux.png`
// - when it differs: `.vitest-attachments/packages/lists/src/filters/FilterBar.stories.tsx/On-One-Line-actual-chromium-linux.png`,
//   and `…-diff-…` next to it;
// - when there is no reference yet: `…-reference-…` there, the new screenshot.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, globSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const ARTIFACT = 'screenshots';
const SCREENSHOT = /^(.+)-(actual|reference|diff|before)-(chromium-[a-z0-9]+)\.png$/;

/**
 * The screenshots of a folder like `.vitest-attachments`: for each, its kind and the path of its
 * reference, relative to the root.
 */
function screenshots(folder) {
    return globSync('**/*.png', { cwd: folder }).flatMap((file) => {
        const match = basename(file).match(SCREENSHOT);
        if (!match) {
            return [];
        }
        const [, name, kind, browser] = match;
        const storyFile = dirname(file);
        const reference = join(
            dirname(storyFile),
            '__screenshots__',
            basename(storyFile),
            `${name}-${browser}.png`,
        );
        return [{ file: join(folder, file), kind, reference }];
    });
}

function collect() {
    const folder = resolve(root, '.vitest-attachments');
    const found = existsSync(folder) ? screenshots(folder) : [];
    const changed = found.filter(({ kind }) => kind === 'actual');
    const added = found.filter(({ kind }) => kind === 'reference');
    for (const { file, reference } of changed) {
        // The reference, as `before`, next to the new screenshot and the difference.
        copyFileSync(resolve(root, reference), file.replace('-actual-', '-before-'));
    }
    const run = process.env.GITHUB_RUN_ID ?? '<run>';
    const lines = [
        `${changed.length} screenshots differ from their reference, ${added.length} have none yet.`,
        '',
        ...changed.map(({ reference }) => `- changed: ${reference}`),
        ...added.map(({ reference }) => `- new: ${reference}`),
        '',
        `The artifact "${ARTIFACT}" of this run has, for each one, the reference (before), the new screenshot (actual) and the difference (diff).`,
        'If the change is intended, accept the new screenshots, look at them, and commit them:',
        '',
        `    node scripts/screenshots.js accept ${run}`,
    ];
    console.log(lines.join('\n'));
    if (process.env.GITHUB_STEP_SUMMARY) {
        execFileSync('sh', ['-c', 'cat >> "$GITHUB_STEP_SUMMARY"'], {
            input: `## Screenshots\n\n${lines.join('\n').replace(/^ {4}(.+)$/m, '```\n$1\n```')}\n`,
        });
    }
}

function accept(run) {
    const id = (run?.match(/runs\/(\d+)/) ?? run?.match(/^(\d+)$/))?.[1];
    if (!id) {
        console.error('Usage: node scripts/screenshots.js accept <run id or URL>');
        process.exit(1);
    }
    const folder = mkdtempSync(join(tmpdir(), 'panneau-screenshots-'));
    execFileSync('gh', ['run', 'download', id, '--name', ARTIFACT, '--dir', folder], {
        cwd: root,
        stdio: 'inherit',
    });
    const accepted = screenshots(folder).filter(({ kind }) =>
        ['actual', 'reference'].includes(kind),
    );
    for (const { file, reference } of accepted) {
        mkdirSync(dirname(resolve(root, reference)), { recursive: true });
        copyFileSync(file, resolve(root, reference));
        console.log(reference);
    }
    console.log(
        `\n${accepted.length} references updated. Look at them (git diff), then commit them.`,
    );
}

const [command, argument] = process.argv.slice(2);
if (command === 'collect') {
    collect();
} else if (command === 'accept') {
    accept(argument);
} else {
    console.error('Usage: node scripts/screenshots.js accept <run> | collect');
    process.exit(1);
}
