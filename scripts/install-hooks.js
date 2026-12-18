// Turns on the git hooks of .githooks (the pre-push hook) for this clone and all its worktrees:
// `npm install` runs it, as the `prepare` script. It sets `core.hooksPath`, unless it already
// names another folder. It does nothing in CI or outside a git checkout, and never fails the
// install.
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const git = (...args) =>
    execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: 'pipe' }).trim();

if (!process.env.CI) {
    try {
        git('rev-parse', '--is-inside-work-tree');
        let current = '';
        try {
            current = git('config', 'core.hooksPath');
        } catch {
            // Not set.
        }
        if (current === '') {
            git('config', 'core.hooksPath', '.githooks');
            console.log('Git hooks: turned on the pre-push hook of .githooks.');
        } else if (current !== '.githooks') {
            console.log(
                `Git hooks: core.hooksPath is ${current}, so the pre-push hook of .githooks is off.`,
            );
        }
    } catch {
        // Not a git checkout (an unpacked tarball), or no git: nothing to turn on.
    }
}
