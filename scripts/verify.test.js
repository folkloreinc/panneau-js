import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';

import { affectedChecks, runChecks, verificationPhases } from './verification.js';

const root = resolve(import.meta.dirname, '..');

// Git sets GIT_DIR for the pre-push hook. In a worktree, `changeset status` then found no
// changeset on the branch, and every push of a package change was stopped.
it('ignores the GIT_DIR that git sets for hooks', () => {
    const { status, stdout, stderr } = spawnSync(
        'node',
        ['scripts/verify.js', '--quick', '--base', 'HEAD'],
        {
            cwd: root,
            encoding: 'utf8',
            env: { ...process.env, GIT_DIR: resolve(root, 'not-a-git-dir') },
        },
    );
    expect(stderr + stdout).toContain('All checks passed');
    expect(status).toBe(0);
}, 30_000);

const packages = [
    { name: 'ui', folder: 'packages/ui', workspaceDependencies: [] },
    { name: 'app', folder: 'packages/app', workspaceDependencies: [{ name: 'ui' }] },
    { name: 'other', folder: 'packages/other', workspaceDependencies: [] },
];

it('selects affected type checks, tests and both Storybook projects', () => {
    const checks = affectedChecks(['packages/ui/src/Button.tsx'], packages);
    expect(checks.map(([, , args]) => args)).toEqual([
        ['tsc', '-p', 'tsconfig.json'],
        ['run', 'typecheck', '--if-present', '--workspace=packages/app', '--workspace=packages/ui'],
        ['test', '--', '--passWithNoTests', 'packages/app/', 'packages/ui/', 'playground/'],
        ['run', 'test:storybook', '--', '--passWithNoTests', 'packages/app/', 'packages/ui/'],
    ]);
});

it('checks shared changes and missing bases in full and skips docs', () => {
    expect(affectedChecks(['docs/ci.md'], packages)).toEqual([]);
    const shared = affectedChecks(['scripts/verify.js'], packages);
    expect(shared).toEqual(affectedChecks(null, packages));
    expect(shared[2][2]).toEqual(['test', '--', '--passWithNoTests']);
    expect(affectedChecks(['playground/app.ts'], packages).map(([name]) => name)).toEqual([
        'Typecheck (root)',
        'Test',
    ]);
});

it('starts both lanes, waits for active checks and skips later work after a failure', async () => {
    const events = [];
    await runChecks(
        [
            ['build', 'smoke'],
            ['tests', 'stories'],
        ],
        async (name) => {
            events.push(name);
            if (name === 'tests') return false;
            await new Promise((resolve) => setImmediate(resolve));
            events.push('finished');
            return true;
        },
    );
    expect(events).toEqual(['build', 'tests', 'finished']);
});

it('runs all quick checks even on failure', async () => {
    const events = [];
    await runChecks(
        [['format', 'lint']],
        async (name) => {
            events.push(name);
            return false;
        },
        true,
    );
    expect(events).toEqual(['format', 'lint']);
});

it('finishes workspace type checks before starting Vitest and keeps build consumers in order', () => {
    const checks = [
        ['Lint'],
        ['Typecheck (packages)'],
        ['Build'],
        ['Test'],
        ['Storybook tests'],
        ['Smoke test'],
    ];
    expect(verificationPhases(checks, true)).toEqual([
        [[['Typecheck (packages)']], [['Lint']]],
        [
            [['Build'], ['Smoke test']],
            [['Test'], ['Storybook tests']],
        ],
    ]);
    expect(verificationPhases(checks, false)).toEqual([[checks]]);
});
