import { affectedPackages, vitestFilters } from './affected.js';

export function affectedChecks(files, packages) {
    const selection = files === null ? { all: true } : affectedPackages(files, packages);
    const tests = vitestFilters(selection, 'test');
    const stories = vitestFilters(selection, 'storybook');
    const checks = [];
    if (tests.run) {
        checks.push(['Typecheck (root)', 'npx', ['tsc', '-p', 'tsconfig.json']]);
        if (selection.all) {
            checks.push(['Typecheck (packages)', 'npm', ['run', 'typecheck']]);
        } else if (selection.folders.length) {
            checks.push([
                'Typecheck (packages)',
                'npm',
                [
                    'run',
                    'typecheck',
                    '--if-present',
                    ...selection.folders.map((folder) => '--workspace=' + folder),
                ],
            ]);
        }
        checks.push(['Test', 'npm', ['test', '--', '--passWithNoTests', ...tests.filters]]);
    }
    if (stories.run) {
        checks.push([
            'Storybook (both projects)',
            'npm',
            ['run', 'test:storybook', '--', '--passWithNoTests', ...stories.filters],
        ]);
    }
    return checks;
}

// Each lane runs in order. After a failure, let active checks finish without starting more.
export async function runChecks(lanes, run, keepGoing = false) {
    let failed = false;
    await Promise.all(
        lanes.map(async (lane) => {
            for (const check of lane) {
                if (failed && !keepGoing) break;
                if (!(await run(check))) failed = true;
            }
        }),
    );
}
