# CI and merging

CI is [`.github/workflows/ci.yml`](../.github/workflows/ci.yml). Its jobs run in parallel, so the wait is the longest job, not the sum of them. `npm run verify` runs the same checks locally, one after the other.

## What runs when

| Event                                        | What runs                                                                                |
| -------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Push to `v5.x`                               | Everything                                                                               |
| Pull request that changes something shared   | Everything                                                                               |
| Pull request that only changes some packages | Every job, but the unit tests and the stories only for the affected packages (see below) |
| Pull request that changes no package (docs…) | Every job, but the unit-test and Storybook jobs stop after the checkout, and succeed     |

**Affected packages.** [`scripts/affected.js`](../scripts/affected.js) reads the files that a pull request changes (`git diff` with its base). It selects the packages that the pull request changes, and every package that depends on them through its `@panneau/*` dependencies, `dependencies`, `peerDependencies` or `devDependencies`. The `Test`, `Storybook (interactions and accessibility)` and `Storybook (dark scheme, touch density)` jobs pass the folders of those packages to Vitest as filters. To see what it selects for your branch:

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

- Auto-merge isn't allowed on the repository: wait for the checks, then merge with `gh pr merge <number> --squash --delete-branch` (or **Squash and merge**). Pull requests land on `v5.x` as one commit, titled after the pull request.
- A pull request is tested on its own base, not on top of what merged since. The run of the push to `v5.x` after each merge runs everything, and is the one that tells whether `v5.x` is green: check it after a merge, and fix `v5.x` first when it fails.
- That push also starts a Release run, which opens or updates the "Version packages" pull request.
- The bot's "Version packages" pull request has no CI run until a maintainer approves its workflows ("Approve and run workflows" on the pull request). A maintainer either approves them and merges it once its checks are green, or merges it with the admin bypass: `gh pr merge <number> --merge --admin`. Merging it releases (see "Releases" in [`AGENTS.md`](../AGENTS.md#workflow)).
- `ci.yml` and `api-breaking.yml` still list the `merge_group` event, from when `v5.x` had a merge queue (from 2026-11 to 2026-12): nothing starts it now.

## Durations

Measured on 20 runs on 2026-11-24 (issue [#459](https://github.com/folkloreinc/panneau-js/issues/459)), before the parallel jobs. A run took 3 to 3.5 minutes once it started. When several pull requests were pushed together, the jobs waited up to 7 minutes for a runner, which is most of the "ten minutes" a pull request seemed to take. The longest jobs were the two Storybook jobs and the unit tests (about 2.5 minutes each), then the smoke tests (2.3 minutes). The setup (Node, `npm ci`, Chromium) took about 25 seconds in each of the eight jobs.
