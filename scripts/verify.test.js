import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';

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
