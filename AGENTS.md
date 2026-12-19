# AGENTS.md

`panneau-js` is the React half of Panneau, Folklore's toolkit for admin panels and content management. Packages are published as `@panneau/*`. The Laravel half is [`laravel-panneau`](https://github.com/folkloreinc/laravel-panneau).

**Language.** This is a public repository. Everything written here is in **English**: code, comments, docs, commit messages, issues and their comments, pull requests and reviews. Never copy private details from the projects that use Panneau (product plans, infrastructure, internal docs, client names). Report security problems privately through a GitHub security advisory.

## Branches

| Branch | What it is                                                                              |
| ------ | --------------------------------------------------------------------------------------- |
| `v5.x` | Panneau 5, in development. Read [`docs/`](docs/README.md) first.                        |
| `v4.0` | Maintenance of 4.x (React 19.2). Fixes only. Used by client projects and `micromag-js`. |
| `v3.0` | Maintenance of 3.x (React 16.8 to 19). Fixes only.                                      |

Other branches (`master`, `v2.0`, `v0.x`, `feature/*`) are not maintained.

## Panneau 5

- **Plan:** [#6](https://github.com/folkloreinc/panneau-js/issues/6). Each item becomes a sub-issue of #6 when work on it starts.
- **Architecture:** [`docs/architecture.md`](docs/architecture.md), [`docs/protocol.md`](docs/protocol.md) and [`docs/decisions/`](docs/decisions/). Follow the decisions; changing one means a new decision record.
- **New packages next to v4** (see [decision 0018](docs/decisions/0018-new-packages-next-to-v4.md)):
    - v5 packages live in `packages/`.
    - The v4 code is in `legacy/`, outside the workspaces. It is not built, linted or tested. Use it as a reference when porting a component, then delete what was ported (steps in [`docs/packages.md`](docs/packages.md#porting-a-component-from-legacy)).
    - Never import from `legacy/`.
- **Packages:** the target list, with the layer and allowed dependencies of each, is in [`docs/packages.md`](docs/packages.md). Create a package with `npm run create-package` when its work starts, not before.

## Rules for v5

1. **The protocol is the contract.** Frontend code only relies on `@panneau/protocol`. Laravel specifics (CSRF, `419`) live in the Laravel preset of the REST adapter.
2. **Layers.** A package only depends on the layers below it: protocol → UI primitives (`intl`, `ui`, `fields`, `editor`) → engine (`core`) → views (`forms`, `lists`) → data → features (`actions`, `media`) → app, with `codemods` outside (see [`docs/architecture.md`](docs/architecture.md)). The UI primitives and the engine don't depend on each other: forms and lists bring both. The table of [`docs/packages.md`](docs/packages.md#target-packages) lists what each package may depend on, and `npm run check:layers` checks it. Fields, forms and lists work without a definition, a router or a network.
3. **Public API.** Only what a package's `exports` map exposes is public. Anything else is internal. No deep imports between packages. Each entry point has an API report in the package's `api/` folder: a change to the public API updates it (`npm run api`) in the same pull request.
4. **No global CSS.** Components use CSS Modules and design tokens (CSS variables).
5. **Controlled components.** Fields never keep their value in their own state.
6. **Skeletons while content loads.** Content that loads shows a skeleton of its shape (`Skeleton` from `@panneau/ui`), never a spinner in its place. Spinners are for operations in progress and lookups inside a control. See [decision 0034](docs/decisions/0034-skeletons-while-content-loads.md).
    - A component that loads content draws its own skeleton from its props (columns, fields, layout), so it works without the app: `items` or `item` left `undefined`, or an `isLoading` prop, as `ListView`, `ItemDetails` and `Form` do.
    - The skeleton goes in a `LoadingRegion` (`aria-busy`, and one status message). Content already shown stays during a refetch.
7. **Codemods are capped.** A codemod of `@panneau/codemods`, or a fix to one, is only added for a pattern found in the code of a real project being migrated, which the issue names. A hypothetical v4 pattern justifies neither an issue nor a fix: don't spend time fixing cases no project has shown. A rare case gets a note in [`docs/migration.md`](docs/migration.md).
8. **Reviews open issues for defects.** A code review opens an issue only for a defect that a user or a project would hit. A departure from an internal rule that breaks nothing is fixed in passing, or left.

## Writing the interface

The look itself is set by the default theme ([decision 0020](docs/decisions/0020-default-theme-and-icons.md)) and the motion tokens ([decision 0081](docs/decisions/0081-motion-tokens-and-leaving-items.md)). On top of them:

- Texts are literal and speak of the person's task, never of the code, the server or the plugins. What a developer needs (a missing type, a failed call) goes to the console.
- No filler sentences, no marketing words. Help doesn't repeat the label of its button.
- A disabled button keeps its label, and the reason is shown next to it.
- A badge marks a state out of the ordinary, never the usual one.
- Animation only for a change of state or work in progress.
- No emoji: icons come from Lucide only.
- Space and type separate content first, before borders and cards.

## Stack

- Node 24 (`.nvmrc`), npm workspaces.
- React 19.2+ as a peer dependency, with the React Compiler in the build. Don't add `useMemo`, `useCallback` or `memo` for performance.
    - The build fails when the compiler skips a component or a hook, with the line it stopped at: rewrite that code (an effect that reads the latest props uses `useEffectEvent`, not an `eslint-disable`). `'use no memo'` is the last resort, with a comment that says why.
    - `@babel/core` stays on Babel 7: React Compiler 1.0 skips every component with a default value in its props on Babel 8.
- TypeScript 6, `strict` with `noUncheckedIndexedAccess` (`tsconfig.base.json`).
- Builds use Vite in library mode: ESM only, one file per module, with `.d.ts` files from `tsc`. Use the shared config in `config/vite.package.ts`.
- Tests use Vitest, plus Testing Library for components (`environment: 'jsdom'`). Test files sit next to the code: `*.test.ts(x)`.
- Every component has stories next to it (`*.stories.tsx`), with play functions for its interactions. A component that loads content also has a loading story, whose play function checks `aria-busy` and the status message. Storybook 10 runs them as tests in Chromium through its Vitest addon, with axe checks, a second time in the dark scheme and the `touch` density: an accessibility violation fails CI. A play function that checks a color reads it from the tokens, not a light-scheme value.
- Components style themselves with CSS Modules that read the `--panneau-*` tokens ([decision 0020](docs/decisions/0020-default-theme-and-icons.md)), and render inside `PanneauRoot`. Icons come from Lucide only.
- Lint with ESLint (flat config, typescript-eslint `strict`, React Hooks). Format with Prettier.

## Commands

```bash
npm install
npm test            # Vitest, every package
npm run lint        # ESLint
npm run check:layers  # the dependencies between packages, against the table of docs/packages.md
npm run typecheck   # tsc in every package, in parallel
npm run build       # build every package, in parallel, in dependency order
npm run api         # update the API reports (packages/*/api/), after a public API change
npm run api:check   # fail if an API report is out of date
npm run format      # Prettier
npm run storybook   # Storybook, on http://localhost:6006
npm run playground  # the playground: the app on the mock backend, with Vite
npm run test:storybook  # every story as a test in Chromium, play functions and axe checks, also in the dark scheme and touch density
npm run test:smoke  # after a build: the packed packages in a webpack app (flklr), rendered in Chromium
npm run test:types  # after a build: the packed packages' types in a NodeNext project, without skipLibCheck
npm run test:icons  # after a build: Lucide icons only in the Vite bundles of apps that use them
npm run test:bundle-size  # after a build: the initial JavaScript of a minimal Vite app, within its budget
npm run verify      # full local verification, two checks at a time
npm run verify:affected # quick checks, types and tests for affected packages
npm run verify:quick  # the quick checks of the first CI job, on the files the branch changes: the pre-push hook runs it
npx changeset       # describe a change for the changelog

npm run create-package -- <name> [--react]   # create packages/<name> from the template
npm run test:create-package                  # check the template: create, lint, typecheck, test, build
```

[`docs/packages.md`](docs/packages.md) explains the package layout, the template and the API reports.

## Workflow

- Branch from `v5.x`: `feature/<issue>-<slug>`, `fix/…`, `docs/…`, `ci/…`, `refactor/…`, `chore/…`.
- **Every change to a package comes with a changeset** (`npx changeset`) that says what changed for users. CI checks it on pull requests. All `@panneau/*` packages share one version.
- **Every change comes with tests.** A bug fix adds a regression test that fails without the fix.
- Run `npm run verify:affected` before pushing. For a follow-up fix on an open PR, rerun the affected checks or the specific failing tests. Use `npm run verify` for full local validation, especially for build, packaging or verification changes. Wait for all required CI checks before merging.
- **The pre-push hook** (`.githooks/pre-push`, turned on by `npm install`) runs `node scripts/verify.js --quick` on every `git push`, in a few seconds, in the main checkout and in worktrees: formatting and lint of the files the branch changes, the decisions, the layers, the dependencies and the changeset. When it stops a push, it prints the command that fixes each failure (`npm run format`, `npx changeset`…): fix, commit, and push again. `git push --no-verify` skips it. It doesn't replace `npm run verify`: types, tests, build and Storybook only run there and in CI.
- Open a pull request to `v5.x` with `Closes #<issue>` or `Part of #<issue>` and the checks you ran. **An agent stops at a green pull request and reports.** It never merges one on its own initiative, even when CI is green: the maintainer decides what lands on `v5.x`. It merges only when the maintainer asks for it, for that pull request or for a sequence presented in advance (the order, a one-line description of each change, the commit sha), and then at the commit presented: `gh pr merge <number> --squash --delete-branch --match-head-commit <sha>`. A session started by another session follows the same rule: the session that coordinates merges.
- **There is no merge queue** (removed on 2026-12-11) and auto-merge is off, so a green CI only holds for the base it ran on. Before merging a pull request whose base has moved since its last CI run (typically the second pull request of a sequence), update its branch with `v5.x` and wait for the CI of the new commit. Two pull requests that were each under the size budget of the minimal app, and over it together, broke `v5.x` this way. Pull requests only run the unit tests and stories of the packages they change (`scripts/affected.js`), while `v5.x` runs everything: after a merge, check the CI run of the push to `v5.x`, and whoever merged fixes it right away when it is red (see [`docs/ci.md`](docs/ci.md#merging-a-pull-request)).
- **CI** (`.github/workflows/ci.yml`, see [`docs/ci.md`](docs/ci.md)) runs in parallel jobs: format, lint and changeset; typecheck; tests; build, API reports and Storybook build; package template; Storybook; Storybook in the dark scheme and the touch density; smoke tests (webpack, the types of the packed packages under NodeNext, Lucide icons in Vite bundles, the size of a minimal app). Pushes to `v5.x` run everything. Pull requests run the unit tests and the stories of the packages they change and of the packages that depend on them (`scripts/affected.js`), or everything when they change a shared file. The shared setup (Node, `node_modules` from a cache or `npm ci`, Chromium) is in `.github/actions/setup`. Keep each job short: the wait is the longest job. A new check gets its own job, or goes in the job it fits, and in `scripts/verify.js`.
- **Releases** are only published by the Release workflow (`.github/workflows/release.yml`), which runs on every push to `v5.x`:
    - while changesets are pending, it opens or updates the "Version packages" pull request, and publishes nothing;
    - **merging that pull request releases**: the next run builds and packs the new versions in a read-only job, then a separate job publishes the tarballs to npm, from the `npm` environment (the only job with `id-token: write`), and tags them.

    `v5.x` is in pre-release mode (`alpha`) until 5.0.0.
    - Never change a package version by hand: it would be published on the next push.
    - A new package needs a first manual publish, then trusted publishing configured on npm for this repository, `release.yml` and the `npm` environment, before the workflow can publish it.
