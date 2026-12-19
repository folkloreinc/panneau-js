# CI and merging

CI is [`.github/workflows/ci.yml`](../.github/workflows/ci.yml). Its jobs run in parallel, so the wait is the longest job, not the sum of them. The local commands below leave the CI jobs unchanged.

## Local verification

- `npm run verify:quick` runs the pre-push checks on the branch's commits.
- `npm run verify:affected` includes tracked edits and untracked files. It adds the root type check, workspace type checks and the unit and Storybook tests selected by [the CI dependency graph](../scripts/affected.js). Shared files trigger all types and tests. Documentation alone skips them. Both Storybook configurations run for affected components.
- `npm run verify` also checks the build, API reports, package template and distribution. It runs up to two commands at once. Tests read source files while distribution checks wait for the build. After a failure, active checks finish and no more start. The summary reports elapsed time.
- Append `-- --serial` on a memory-constrained machine. To test a stacked branch, use `npm run verify:affected -- --base <ref>` after fetching the base.

Full local formatting and lint checks reuse content caches under `node_modules/.cache/verify-*`. The lockfile selects the cache so dependency upgrades start fresh. Run `npm run format:check` and `npm run lint` directly for uncached checks.

## The pre-push hook

[`.githooks/pre-push`](../.githooks/pre-push) runs `node scripts/verify.js --quick` before each `git push`: the quick checks of the `Format, lint and changeset` job, which catch most of the failures of that job before CI does.

- **What it checks:** Prettier and ESLint on the files that the branch adds or changes since it left `origin/v5.x` (on every file when the config of Prettier or ESLint, or the lockfile, changes, or without `origin/v5.x`), the decisions of `docs/decisions`, the layers, the dependencies of the packages, and the changeset. Types, tests, the build and Storybook are left to `npm run verify` and CI.
- **How long:** about 4 seconds for a branch that changes 29 files, about 35 seconds when it checks every file.
- **When it fails,** it runs every quick check, then prints the command that fixes each failure: `npm run format`, `npx eslint --fix <files>`, `npx changeset` (or `npx changeset --empty`). Fix, commit, and push again.
- **Turning it on:** `npm install` runs the `prepare` script, [`scripts/install-hooks.js`](../scripts/install-hooks.js), which sets `core.hooksPath` to `.githooks` in the clone's config, so it holds for every worktree. It does nothing in CI, outside a git checkout, or when `core.hooksPath` already names another folder. The Release workflow installs with `--ignore-scripts`, and publishing a package doesn't run the root `prepare`.
- **Skipping it:** `git push --no-verify`. It also lets through a push that only deletes branches, and skips its checks, with a message, when `node_modules` is missing.
- It reads `origin/v5.x` as it is locally, like `npm run verify`. `--base <ref>` compares with another ref, for a branch stacked on another.

## What runs when

| Event                                        | What runs                                                                                         |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Push to `v5.x`                               | Everything                                                                                        |
| Pull request that changes something shared   | Everything                                                                                        |
| Pull request that only changes some packages | Every job, but the unit tests and the stories only for the affected packages (see below)          |
| Pull request that changes no package (docs…) | Every job, but the unit-test, Storybook and Screenshots jobs stop after the checkout, and succeed |

**Affected packages.** [`scripts/affected.js`](../scripts/affected.js) reads the files that a pull request changes (`git diff` with its base). It selects the packages that the pull request changes, and every package that depends on them through its `@panneau/*` dependencies, `dependencies`, `peerDependencies` or `devDependencies`. The `Test`, `Storybook (interactions and accessibility)`, `Storybook (dark scheme, touch density)` and `Screenshots` jobs pass the folders of those packages to Vitest as filters. To see what it selects for your branch:

```bash
node scripts/affected.js --base origin/v5.x
```

- **Shared files run everything:** any file outside `packages/` and `playground/` that is not in the ignored list below. That includes the root `package.json`, the lockfile, `tsconfig*.json`, the Vitest and ESLint configs, `.storybook/`, `config/`, `scripts/`, `.nvmrc` and `.github/`.
- **Ignored files:** `docs/`, `.changeset/`, `legacy/`, `smoke/` (the smoke job always runs), and the Markdown files at the root.
- **The playground's tests** run when the playground or a package changes.
- The other jobs (format and lint, typecheck, build and API reports, Storybook build, package template, smoke tests) always run in full.

Pushes to `v5.x` run everything, so a dependency that the script misses (an import that is not in a `package.json`) is still caught, once the change is on `v5.x`.

**Layers.** The format and lint job runs `npm run check:layers` ([`scripts/check-layers.js`](../scripts/check-layers.js)) on every event. It fails when a package depends on a package that its row in the [table of target packages](packages.md#target-packages) doesn't allow, and when a package has no row. Undeclared imports are the job of `scripts/check-dependencies.js`. See [Checking the layers](packages.md#checking-the-layers).

**Shared setup.** [`.github/actions/setup`](../.github/actions/setup/action.yml) restores `node_modules` (and the `node_modules` of packages that have their own) from a cache keyed by the lockfile and `.nvmrc`, and runs `npm ci` only when the cache misses. It then saves `node_modules` at once, before a job adds anything to it.

**Cancelled runs.** A new push to a pull request cancels the run of its previous commit. Runs on `v5.x` always finish.

**Breaking changes.** The `API breaking changes` workflow ([`api-breaking.yml`](../.github/workflows/api-breaking.yml)) runs `scripts/api-breaking.js` on pull requests, and again when a label or the description changes, without running CI. It does nothing while `v5.x` is in pre-release mode; see "Breaking changes" in [`packages.md`](packages.md#breaking-changes). Once 5.0.0 is out, a maintainer adds its job, `Breaking changes in the public API`, to the required checks below.

What it enforces, and what it doesn't:

- It enforces that a pull request that changes a public API report in a breaking way adds a `major` changeset for that package, or carries the `api-break-reviewed` label of someone other than its author, added after its last push.
- A `major` changeset lets any breaking change through, without the label: the bump is the declaration, and the reviewer judges it.
- The `API break reviewed:` line is plain text in the description: the author can write it. Only the label, which needs triage access, is a maintainer's.
- It runs the copy of `scripts/api-breaking.js` and of the workflow that the pull request carries, and reads its `.changeset/pre.json`. A pull request that changes one of them can change what the check does: review those changes as you would a change to the check itself.
- It doesn't review anything. That a person reviews and approves a pull request depends on the branch rules of `v5.x`, not on this check.

## Screenshots

The `Screenshots` job compares the screenshots of a few chosen stories with their references, so that a layout defect shows in the pull request that brings it ([decision 0139](decisions/0139-screenshots-of-chosen-stories-made-by-ci.md)). Like the Storybook jobs, it only runs the stories of the affected packages on pull requests.

- **Which stories.** Those with the tag `visual` (`tags: ['visual']` on the story). Each one is screenshotted once its play function has passed, the whole page, popovers included. For a phone, the story sets a 390 px viewport. To see the list: `grep -rln "'visual'" packages/*/src --include='*.stories.tsx'`.
- **The references** are next to the story file, in `__screenshots__/<story file>/<story>-chromium-linux.png`. They come from CI only: the fonts render differently on macOS, so a reference made on a Mac would never match.
- **When the job fails**, its summary lists the screenshots that changed or are new, and the artifact `screenshots` of the run has, for each, the reference (`-before-`), the new screenshot (`-actual-`) and the difference (`-diff-`, in red). A story tagged without a reference yet fails the same way, with its first screenshot (`-reference-`).
- **To accept a change you want** (or the first screenshot of a new story), take the screenshots of that run, look at them, and commit them with the change:

    ```bash
    node scripts/screenshots.js accept <run id or URL>
    git diff --stat
    ```

    It needs `gh`, signed in. Don't make references on your machine: they would differ from CI's.

- **Locally**, `npm run test:visual` runs the same stories. On macOS, its first run writes references for macOS (ignored by git), and the next runs compare with them: run it before and after a change to see what it does. It isn't in `npm run verify`, which runs what CI runs the same way: here the references depend on the system.
- **Stable on purpose.** The browser has a fixed locale, time zone, color scheme and device scale, with reduced motion. `Date` is frozen on 2026-06-15, animations and transitions take no time, the caret is hidden, the pointer moves to the corner of the page, and the screenshot waits for the fonts, the named icons and the images. Not a single pixel may differ. A story that shows something random (an id, the real time) can't be tagged.
- **A removed or renamed story** leaves its reference: remove the folder of its file in `__screenshots__`, or the one image.
- **A new Playwright or runner image** can change every screenshot (Chromium, the system fonts). Its pull request accepts them all with the command above.

## Merging a pull request

`v5.x` has no merge queue: a pull request merges once its required checks are green. The rulesets of `v5.x` (**Settings → Rules → Rulesets**) require a pull request, forbid force pushes and deletion, and require these checks, by the exact names of the jobs (source: GitHub Actions):

- `Format, lint and changeset`
- `Typecheck`
- `Test`
- `Build, API reports and Storybook build`
- `Package template`
- `Storybook (interactions and accessibility)`
- `Storybook (dark scheme, touch density)`
- `Smoke tests (webpack app, types under NodeNext, icons and size of Vite bundles)`

**Require branches to be up to date before merging** is off. Changing the rulesets is a change to the repository's settings, done by a maintainer.

- **Who merges.** An agent never merges a pull request on its own initiative, even a green one: it stops there and reports. It merges when the maintainer asks, for that pull request or for a sequence presented in advance (order, one-line description of each change, sha), at the commit presented. A session started by another session follows the same rule: the session that coordinates merges.
- Auto-merge isn't allowed on the repository: wait for the checks, then merge with `gh pr merge <number> --squash --delete-branch --match-head-commit <sha>` (or **Squash and merge**), where `<sha>` is the commit whose checks you read. Pull requests land on `v5.x` as one commit, titled after the pull request.
- **Update the branch first when the base has moved.** A pull request is tested on its own base, not on top of what merged since, and without a merge queue nothing runs it again on the new base. Before merging a pull request whose base moved since its last CI run (typically the second of a sequence), update its branch with `v5.x` and wait for the CI of the new commit. Two pull requests that were each under the size budget of the minimal app, and over it together, broke `v5.x` once merged one after the other.
- Pull requests only run the unit tests and stories of the packages they change and of their dependents (`scripts/affected.js`); the push to `v5.x` runs everything. That run tells whether `v5.x` is green: check it after a merge. Whoever merged fixes `v5.x` right away when it fails, before anything else.
- That push also starts a Release run, which opens or updates the "Version packages" pull request.
- The bot's "Version packages" pull request has no CI run until a maintainer approves its workflows ("Approve and run workflows" on the pull request). A maintainer either approves them and merges it once its checks are green, or merges it with the admin bypass: `gh pr merge <number> --merge --admin`. Merging it releases (see "Releases" in [`AGENTS.md`](../AGENTS.md#workflow)).
- `ci.yml` and `api-breaking.yml` still list the `merge_group` event, from when `v5.x` had a merge queue (from 2026-11 to 2026-12): nothing starts it now.

## Profiling Storybook

Run `npm run test:storybook -- --project storybook --reporter=json --outputFile=node_modules/.cache/storybook-profile.json` for timings and accessibility reports. Use `--project storybook-dark-touch` for the second configuration. Compare elapsed time separately from individual durations since files run concurrently.

In standalone runs, axe keeps one example per passing rule. All violations and incomplete findings keep every node. The interactive Storybook panel still receives the full details for every result.

## Durations

Measured on 20 runs on 2026-11-24 (issue [#459](https://github.com/folkloreinc/panneau-js/issues/459)), before the parallel jobs. A run took 3 to 3.5 minutes once it started. When several pull requests were pushed together, the jobs waited up to 7 minutes for a runner, which is most of the "ten minutes" a pull request seemed to take. The longest jobs were the two Storybook jobs and the unit tests (about 2.5 minutes each), then the smoke tests (2.3 minutes). The setup (Node, `npm ci`, Chromium) took about 25 seconds in each of the eight jobs.
