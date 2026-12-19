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

export function verificationPhases(checks, parallel) {
    if (!parallel) return [[checks]];
    const build = checks.findIndex(([name]) => name === 'Build');
    const split = (group, independent) => [
        group.filter(([name]) => !independent.includes(name)),
        group.filter(([name]) => independent.includes(name)),
    ];
    return [
        split(checks.slice(0, build), ['Lint']),
        split(checks.slice(build), ['Test', 'Storybook tests', 'Storybook dark, touch']),
    ];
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
    return !failed;
}
