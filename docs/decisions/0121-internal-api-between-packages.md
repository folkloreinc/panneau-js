# 0121: Internal API between packages, and a check for breaking changes

- Status: accepted
- Date: 2026-12-02
- Changes: the API reports and the stability rule of [0013](0013-public-api-and-stability.md)

A proposal for [#553](https://github.com/folkloreinc/panneau-js/issues/553): two ways to give the API that packages share with each other a home outside semver, what each costs, and how CI catches a breaking change after 5.0.0. The maintainers chose option B, public message ids and one `@panneau/fields/internal`, and settled the rules below. The tooling, the move of each package and the check implement it.

## Context

Decision 0013 says that the public API is what a package exports and documents, and that "a breaking change fails CI on a minor or patch". Today:

- **Every export is public.** Release tags are not used and `ae-missing-release-tag` is off (`api-extractor.json`); `docs/packages.md` says "everything an entry point exports is public". The reports of the 13 packages hold 1,770 exported declarations.
- **Packages share plumbing through their public entry points**, because there is no other way to import across packages: deep imports are forbidden (`docs/packages.md`, 0013). Helpers that only exist so that `lists` can draw a field's value, or so that `app` can build its palette, become semver API at 5.0.0.
- **Some exports aren't shared at all.** `FormBinding` (`@panneau/forms`) and `findRule` (`@panneau/fields`) are exported, but no other package imports them: they only need to leave the entry point.
- **CI only checks that the reports are up to date** (`node scripts/api-report.js --workspaces --check`), not that a release keeps them compatible.

### What is plumbing today

Found by reading the reports: for each name an entry point exports, the packages whose published code (`src/`, without tests and stories) imports it, and whether a README, `docs/*.md` or the playground mention it. 291 exported names are imported by another package and mentioned nowhere; 142 of them are types and helpers of `@panneau/protocol`, which is the contract and stays public. The rest, sorted by what they are:

| Package                             | Plumbing (who imports it)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Why it isn't public API                                                                                                                                     |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@panneau/intl`                     | the message descriptors `uiMessages`, `fieldsMessages`, `formsMessages`, `listsMessages`, `actionsMessages`, `appMessages`, `editorMessages`, `mediaMessages` (ui, fields, forms, lists, actions, app, editor, media), with their `PanneauMessage<Values>` types; `getActionLabel` (actions, app, lists)                                                                                                                                                                                                                                                                            | Projects reword a message by its id (`withPanneauMessages()`), not through the descriptor: ids stay public (below).                                         |
| `@panneau/core`                     | the app's resolvers: `resolveResource`, `findResource`, `getVisibleFields`, `getItemActions`, `getOpenMode`, `canViewPage`, `getSearchableResources`, `getCommands`, `getShortcuts`, `appliesTo`, `createLeaveGuards`, `useLeaveGuards`, `createPluginRegistry` (app); the list engine's helpers: `selectItemActions`, `groupActions`, `canRunAction`, `fillActionUrl`, `formatRuleFailure`, `currentMonth`, `shiftMonth`, `isMonth`, `DEFAULT_CALENDAR_PER_PAGE` (lists); `getLayoutFieldNames`, `isEqual` (forms); `getProblem` (forms, lists); `warnMissingEntry` (forms, lists) | Steps of what `app`, `lists` and `forms` draw. Their public face is `useResource()`, `useEntry()`, `ListView`.                                              |
| `@panneau/fields`                   | `FormBinding`'s counterparts `FieldBindingProps`, `FieldCheckSource`, `RevealContext`, `RevealRegistry`, `createRevealRegistry`, `ContentLocaleContext`, `isWideField` (forms); `summarizeCompound`, `toReferences`, `getFileKind`, `FileKind` (lists); the value helpers of field subpaths that lists use to draw a value: `isAddress`, `getSwatchColor`, `getCountryFlag`, `isCountryCode`, `getBoundDay`, `getDateRangeSettings`, `isDateRangeValue`, `getDurationUnits`, `isLink`, `RegionFlag`, `getRegionCountry`, `getRegionName` (lists); `findRule` (fields only)          | How forms bind fields and how lists draw field values; a project writes a field with `FieldEntryProps` and `getFieldProps()`.                               |
| `@panneau/forms`                    | `FormBinding` (forms only); `useFormatRuleFailure` (app)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | `Form` is the public way to render a form.                                                                                                                  |
| `@panneau/lists`                    | `ActionButton`, `ConfirmDialog`, `ItemDetailsColumn`, `getActionIcon`, `getPagingProps`, `toText`, `useListState` (app)                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Pieces of the item page and the item panel of `app`.                                                                                                        |
| `@panneau/ui`                       | `useCommandShortcut`, `useShortcutHelp`, `usePortalContainer`, `usePreference`, `useFormatShortcut`, `useUndoToast`, `isApplePlatform`, `isReorderDrag`, `useReorderMoves`, `useActionsFit`, `prefersReducedMotion` (app, fields, forms, lists)                                                                                                                                                                                                                                                                                                                                     | Hooks behind components, documented nowhere. The components themselves (`Tile`, `Tabs`, `ReorderList`, `CommandPalette`) are UI primitives and stay public. |
| `@panneau/actions`, `@panneau/data` | `ActionOutcome`, `ActionTarget` (app); none in `data`: its query hooks and errors are public API that `app` happens to be the first user of                                                                                                                                                                                                                                                                                                                                                                                                                                         |                                                                                                                                                             |

Not plumbing, despite the issue: **`getFieldProps`** is documented for projects that write their own field entries (`docs/migration.md`), so it stays public. **`warnMissingEntry`** is named in the README of `@panneau/core`, but only to say that `resolveEntry()` warns: the README would drop the name.

The table is a starting point: the heuristic can't tell a UI primitive that is merely undocumented from plumbing, so each package's owner confirms its row when the move happens.

## Option A: `@internal` TSDoc tags

Tag each plumbing declaration `/** @internal */`, keep it in its entry point, and let API Extractor leave it out of the public report.

- **API Extractor**: `apiReport.reportVariants: ["public", "complete"]` (supported by 7.59) writes `<name>.public.api.md` without internal declarations, and `<name>.api.md` with everything. The breaking-change check reads the public variant.
- **`ae-missing-release-tag` back on** means every exported declaration needs a tag: 1,770 `@public` comments to add, and one for every new export. It can stay off: an untagged declaration is public by default, and only `@internal` ones need a tag. Without it, nothing forces a decision on new exports.
- **`ae-incompatible-release-tags`** fails a public signature that uses an internal type, which keeps internals from leaking through types.
- **What users see**: the same import path as public API. Editors show the tag on hover, but nothing in the code that imports it says "internal". The declarations stay in `dist/*.d.ts` (no `.d.ts` rollup), so projects can still use them, by accident.
- **Cost here**: a comment on about 150 declarations; no import moves; two report files per entry point (57 reports become 114); `scripts/api-report.js` handles the variants.

## Option B: one `./internal` subpath per package

Each package that shares plumbing gets an `./internal` entry point in its `exports` map, documented as outside semver, and the plumbing moves there.

- **The boundary is in the import path**: `import { summarizeCompound } from '@panneau/fields/internal'`. A project that imports it knows what it signed up for, and a grep finds every use.
- **It is safe between packages**: the `@panneau/*` packages are versioned together (`fixed` in `.changeset/config.json`) and depend on each other with an exact version (`"@panneau/core": "5.0.0-alpha.54"`), so `lists` always runs with the `fields/internal` it was built against.
- **Reports**: `api/<name>-internal.api.md` is written as any other report, so internal changes still show in review; the breaking-change check skips `*-internal.api.md`.
- **The forgotten-export check already guards the boundary**: a public signature that uses a type only `./internal` exports is allowed by the sibling rule of `docs/packages.md`. That rule would need one exception: a public entry point may not rely on a type that only `./internal` exports.
- **Lint**: `@typescript-eslint/no-restricted-imports` forbids `@panneau/*/internal` outside `packages/`, so the playground and the smoke apps show what a project can use.
- **Cost here**: seven `./internal` entry points (`intl`, `core`, `fields`, `forms`, `lists`, `ui`, `actions`), each in `vite.config.ts`, `exports` and `api/`; the imports of about 150 names change their specifier (mechanical); the field subpaths' value helpers move into `@panneau/fields/internal`. Bundles don't change: builds are one file per module.

## Decided

- **Option B**: one `./internal` subpath per package that shares plumbing, outside semver.
- **Message ids are public API.** A project rewords a message by its id, so removing an id, or changing the placeholders a message takes, is a breaking change. The descriptors (`uiMessages`…) move to `@panneau/intl/internal`: the ids and their placeholders are the contract, not the objects that carry them.
- **One `@panneau/fields/internal`** for the shared helpers of `@panneau/fields` and of every field subpath, rather than an `/internal` per subpath. Builds keep one file per module and `sideEffects` only lists CSS, so a bundle that imports one helper from it doesn't load the others.
- **The public API stays as small as possible.** Promoting an export later is additive; taking one back is a major. So an export that another package imports stays public only if:
    - a README, `docs/*.md` or the playground documents it for projects today, or
    - it is a UI primitive component.

    Everything else that another package imports moves to `./internal`, including the hooks behind components. `usePreference`, `useFormatShortcut` and `useUndoToast` of `@panneau/ui` are documented nowhere, so they move with the others; one is promoted back if a project asks for it. Exports that no other package imports (`FormBinding`, `findRule`) leave their entry point. The table above applies this rule; the owner of each package confirms its row in the pull request that moves it.

- **The messages report records the shape of each message**: for each id, its placeholders and the ICU type of each one (plain, `number`, `date`, `plural`, `select`), and for `plural` and `select`, the list of branches. A changed type or a removed branch is a breaking change; an added branch is not.
- **The override label is allowed**: `api-break-reviewed`, with the precise reason in the pull request's description and a human review. The script is an alert, not a proof of compatibility: a report it lets through can still break a project, and a flagged change can be safe.
- **No public signature depends on a type that only `./internal` exports**: the forgotten-export check keeps that guard (the exception to the sibling rule, above). A test on the packed packages checks that each `exports` map resolves `./internal`, and that no public `.d.ts` references an `/internal` entry point.

## Why option B

- The boundary is where readers look: in the import, in review, in a project's code. A tag only shows on hover.
- It needs no tag on 1,770 declarations, nor a rule that makes every new export choose one.
- Exact versions between packages make an internal entry point safe without any tooling.
- Its cost is one move, done once before 5.0.0, with `npm run api` showing the result.

## The check for breaking changes

A script, `scripts/api-breaking.js`, run on pull requests to `v5.x` by its own workflow, `.github/workflows/api-breaking.yml`, so that adding the label or editing the description runs it again without running CI. It reads the committed reports, which the `Build, API reports and Storybook build` job checks are up to date:

1. **Diff the reports** of `git diff --name-only origin/v5.x...HEAD -- 'packages/*/api/*.md'`, without `*-internal.api.md`.
2. **Split each report into declarations**: a report lists one declaration per `// @public` block, so each version gives a map from name to text, and for interfaces, from member to its line.
3. **Classify**:
    - a removed declaration, or a removed member: **breaking**;
    - a changed line of an existing declaration or member (its type, its parameters): **breaking**;
    - an added required member of an interface: **breaking** (a project that builds that object no longer type-checks);
    - an added declaration, or an added optional member: not breaking;
    - a removed class name of `*.classes.md` ([0024](0024-theme-model.md)): **breaking**;
    - in `api/intl.messages.md`, a removed message id, a removed or renamed placeholder, a placeholder whose ICU type changed, or a removed `plural` or `select` branch: **breaking**. An added branch, or a changed English text, is not.
4. **Read the pull request's changesets** (`.changeset/*.md` added since `origin/v5.x`). A breaking change needs a `major` bump of the package whose report changed.
5. **An override**: the label `api-break-reviewed` lets a pull request through without a `major` changeset, with the precise reason in its description (a line that starts with `API break reviewed:`) and a human review: the label counts only when someone other than the author of the pull request added it, after its last push, so a pull request, from a fork or not, can't let itself through, and new commits need a new review. The workflow reads the label from the event and the API through `env:`, never interpolated into a script. It is for false positives, such as a type widened in a way that can't break a caller (`string` → `string | undefined` in a return position is breaking, in a parameter it isn't, and the script can't tell).
6. **Off while `v5.x` is in pre-release** (`.changeset/pre.json`): breaking changes are expected until 5.0.0. The script exits early while `pre.json` exists, so it turns itself on with the release that exits pre-release mode.

**The messages get a report** like the class names: `npm run api` writes `packages/intl/api/intl.messages.md`, each id of the `en` catalog with the placeholders of its message, the ICU type of each, and the branches of a `plural` or `select` (`panneau.lists.selectedCount: count (plural: one, other)`), sorted. A pull request that renames an id or a placeholder shows it in review, and the check reads it as above.

The script prints each breaking declaration with its old and new line, so the review reads the same list as CI. It is an alert, not a proof of compatibility: it reads the reports, not the behavior. `npm run verify` runs it too.

Since every `@panneau/*` package shares one version (`fixed`), a `major` changeset on any package makes the next release 6.0.0 for all of them. That is what 0001 decided (aligned versions), and it makes a breaking change expensive on purpose.

## Consequences

With option B:

- `docs/packages.md`: the rule for `./internal` (outside semver, imported only by `@panneau/*` packages, not checked for breaking changes), and the exception to the forgotten-export rule.
- Decision 0013: amended by this record; the stability rule is enforced by `scripts/api-breaking.js` from 5.0.0.
- `@panneau/intl`: the descriptors move to `./internal`; `api/intl.messages.md` lists the public ids, their placeholders with their ICU types, and the branches of `plural` and `select`.
- The tests of the packed packages (`npm run test:types`) check that `./internal` resolves through each `exports` map and that no public `.d.ts` references it.
- One pull request per package moves its plumbing to `./internal` and updates its importers, before 5.0.0; one pull request adds the check.
