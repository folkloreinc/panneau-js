# Packages

How the v5 packages are laid out, created, checked and filled from `legacy/`. The layers are explained in [architecture.md](architecture.md) and [decisions/0003](decisions/0003-layers-and-packages.md).

## Target packages

Packages are created when their work starts, not as empty shells ([decisions/0018](decisions/0018-new-packages-next-to-v4.md)). Layers go from the protocol (bottom) to the app (top), in the order of the table ([decisions/0117](decisions/0117-layers-as-the-packages-depend-on-each-other.md)). A package only depends on the packages listed in its last column, which are all in rows above it, so there are no cycles. `npm run check:layers` checks it (see [Checking the layers](#checking-the-layers)).

| Package             | Layer         | Content                                                                                                                                                              | May depend on                                                                   |
| ------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `@panneau/protocol` | Protocol      | Definition schema, API spec, mock backend, conformance kit                                                                                                           | none                                                                            |
| `@panneau/intl`     | UI primitives | UI messages (French, English), locale loading helpers                                                                                                                | `protocol`                                                                      |
| `@panneau/ui`       | UI primitives | Design tokens, themes, accessible primitives (React Aria)                                                                                                            | `intl`                                                                          |
| `@panneau/fields`   | UI primitives | Controlled field components, one subpath per field (`@panneau/fields/text`), the upload core and the file field, Uppy only in `./uppy`                               | `protocol`, `intl`, `ui`                                                        |
| `@panneau/editor`   | UI primitives | Rich text field (TipTap 3)                                                                                                                                           | `protocol`, `intl`, `ui`, `fields`                                              |
| `@panneau/core`     | Engine        | Plugin registry, definition to forms and lists, form and list state. No UI                                                                                           | `protocol`                                                                      |
| `@panneau/collab`   | Engine        | (5.x, not created yet) Presence and realtime collaboration through Yjs, as a store for `core`                                                                        | `protocol`, `core`                                                              |
| `@panneau/forms`    | Views         | Forms: fields in a layout tree, rendering the form state of `core`, no saving ([0021](decisions/0021-forms-render-core-state.md))                                    | `protocol`, `intl`, `ui`, `fields`, `core`                                      |
| `@panneau/lists`    | Views         | Lists: columns, layouts, selection, sorting and filter controls, rendering the list state of `core`, no fetching ([0022](decisions/0022-lists-render-core-state.md)) | `protocol`, `intl`, `ui`, `fields`, `core`                                      |
| `@panneau/data`     | Data          | `DataAdapter` interface, REST adapter and its Laravel preset, query hooks                                                                                            | `protocol`                                                                      |
| `@panneau/actions`  | Features      | Runs actions: parameters in a dialog, the request through the adapter, results, queued runs ([0023](decisions/0023-action-runner.md))                                | `protocol`, `intl`, `ui`, `core`, `forms`, `data`                               |
| `@panneau/media`    | Features      | The media field, the media picker (`./picker`) and the image editor (`./editor`), which load neither `data` nor `core`, the media library                            | `protocol`, `intl`, `ui`, `fields`, `core`, `data`                              |
| `@panneau/auth`     | Features      | (Not created yet) Auth forms and flows: login, OAuth, password reset, 2FA, passkeys, verification                                                                    | `protocol`, `intl`, `ui`, `fields`, `core`, `forms`, `data`                     |
| `@panneau/app`      | App           | The app entry (`createPanneauApp`) and the admin panel: routes, layout, pages                                                                                        | `protocol`, `intl`, `ui`, `fields`, `core`, `forms`, `lists`, `data`, `actions` |
| `@panneau/codemods` | Tooling       | Codemods from Panneau 4 (`npx @panneau/codemods v4-to-v5`), for Node: the app entry, imports and custom fields, with a report                                        | none                                                                            |

Notes:

- **Two columns meet in the views.** The UI primitives and the engine don't know each other: fields work without `core`, and `core` renders no UI and never imports the UI packages. Forms and lists render the form and list state of `core` with the fields ([decisions/0021](decisions/0021-forms-render-core-state.md), [decisions/0022](decisions/0022-lists-render-core-state.md)).
- **Fields, forms and lists** work without a definition, a router or a network. They never depend on `data`. `core`, which forms and lists bring with them, needs neither.
- **Messages** of the UI packages live in `intl`: their descriptors, with the English text, and their translations. The packages format them, and an app gets all of them with one call (`loadPanneauMessages()`, which loads only the language shown). Plugins don't register them: `PanneauRoot` and the app load them. `core` has no UI text: `useFormatRuleFailure()` of `fields` turns failed rules into messages ([decisions/0118](decisions/0118-rule-failures-become-messages-in-fields.md)). A new UI package adds its messages there, with their French text.
- **Uploads** are UI primitives: `fields` has the upload core (`UploadSource`, `useUploads()`, `UploadList`, `FilePicker`) and the `file` field, and gets its upload source from its context, like its relation source. The source on Uppy 6 is in `@panneau/fields/uppy`, the only entry point that imports Uppy (an optional peer dependency); it takes the signing routes structurally (`PresignedUploadsLike`), so `fields` doesn't depend on `data`. `media` adds the `media` field, which makes media through the adapter ([decisions/0025](decisions/0025-presigned-uploads.md)).
- **`data`** only depends on `protocol`: a product can use the adapter without the engine, and the engine without the adapter. It sits above the views so that forms and lists never depend on it.
- **`actions`** runs the actions that lists and forms hand over. It sits above `forms` (parameters) and `data` (the adapter's types), and doesn't need TanStack Query ([decisions/0023](decisions/0023-action-runner.md)).
- **`app`** is the entry contract of [decisions/0019](decisions/0019-app-entry.md) (the boot config, `createPanneauApp()` and the client routes) and the shell: the sidebar or the dock ([decisions/0076](decisions/0076-a-dock-in-place-of-the-sidebar.md)), menus, the current context ([decisions/0045](decisions/0045-current-context.md)), the user's menu, the "Go to…" palette, the resource, dashboard and error pages, and the item panel. The login, password reset, two-factor, passkey and account pages are in `app` too, until `@panneau/auth` starts ([decisions/0037](decisions/0037-login-page-token-and-logout.md)).
- **`codemods`** is a command for Node, outside the layers: it rewrites the code of v4 projects, and imports no other package. It only knows the v5 packages by name.
- **Feature packages** (`editor`, `media`, `auth`, `intl`, `collab`) sit at the layer of what they need, so a project only loads the features it uses. `app` adds them through plugins.
- Internal dependencies are `dependencies` with the shared version. React and other libraries the host app shares (TanStack Query, React Aria) are `peerDependencies`.
- A package declares every package its published code imports, types included, in `dependencies` or `peerDependencies`: a hoisted package resolves in this repository but not with a strict package manager, and the build bundles a copy of what isn't declared. `node scripts/check-dependencies.js` checks it, in the lint job of CI and in `npm run verify`. Tests and stories may also use `devDependencies`.

Only what a package's `exports` map exposes is public ([decisions/0013](decisions/0013-public-api-and-stability.md)), at one of two levels (see [Stability levels](#stability-levels)). Packages import each other through their public entry points, never through `src/` or `dist/` paths.

## Creating a package

```bash
npm run create-package -- <name> [--react] [--description "<one sentence>"]
npm install
```

The script writes `packages/<name>`:

| File                  | Content                                                                                                                                                                                                                                                                                 |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `package.json`        | `@panneau/<name>` at the shared version, ESM, an `exports` map with `@panneau/source`, `types` and `default`, `sideEffects` (`false`, or CSS files for React packages), `files`, public access, React 19.2 as a peer for React packages, and the `build`, `typecheck` and `api` scripts |
| `tsconfig.json`       | Typecheck of `src` and `vite.config.ts`, extending `tsconfig.base.json`, with the `@panneau/source` condition                                                                                                                                                                           |
| `tsconfig.build.json` | Type declarations in `dist/`, without the tests                                                                                                                                                                                                                                         |
| `vite.config.ts`      | `definePackageConfig()` from `config/vite.package.ts`: library build and Vitest project (`jsdom` and the React Compiler with `--react`)                                                                                                                                                 |
| `src/`                | A placeholder module (or component) with its test, to replace with the first real one                                                                                                                                                                                                   |
| `README.md`           | Title, description, an import example and the table of entry points to fill in                                                                                                                                                                                                          |

Then:

1. Replace the placeholder in `src/` with the first real module, with tests.
2. Add an entry point for each subpath, as `@panneau/protocol` does for `./mock`: `'text/index': 'src/text/index.ts'` in `entries` in `vite.config.ts` builds `dist/text/index.js`, and `./text` in `exports` points `@panneau/source` to `./src/text/index.ts`, and `types` and `default` to `./dist/text/index.d.ts` and `./dist/text/index.js`. No patterns (`./*`) in `exports`: each subpath is listed, so that each one has an API report.
3. Run `npm run api -w @panneau/<name>` and commit `api/`.
4. Add its row to the [table of target packages](#target-packages), or fill in its last column if it has one: `npm run check:layers` fails on a package without a row.
5. Add a changeset: `Add @panneau/<name>.`

`npm run test:create-package` (run in CI) creates a package and a React package in `.tmp/`, and checks that they pass lint, formatting, typecheck, tests, build and API reports. Run it after changing `scripts/create-package.js` or the shared configs.

## Dependencies between packages

A package depends on another one with the shared version in `dependencies` (`"@panneau/protocol": "5.0.0-alpha.0"`), and imports it through its public entry points only.

- **Tests and typechecks use the sources.** Each entry of `exports` has a `@panneau/source` condition that points to its source file. The package's `tsconfig.json` (`customConditions`) and the shared Vite config (`resolve.conditions`) use it, so `npm test` and `npm run typecheck` work without building the other packages first. Published consumers don't use this condition: they get `types` and `default`.
- **Builds use the declarations.** `tsconfig.build.json` doesn't use the condition, so a package's declarations and API report need the declarations of its dependencies. `npm run build` and `npm run api` run through `scripts/workspaces.js --parallel`, which runs the packages at the same time, each one once the packages it depends on are done. `npm run typecheck` uses `--any-order`: it reads sources, so it doesn't wait.

## Checking the layers

`npm run check:layers` (`scripts/check-layers.js`) reads the [table of target packages](#target-packages) and every `packages/*/package.json`. It runs in CI, in the format and lint job, and in `npm run verify`. It fails when:

- a package depends on a package its row doesn't list, in `dependencies`, `peerDependencies` or `optionalDependencies`;
- a package of `packages/` has no row;
- a row lists a package that isn't in a row above it, or has a last column that isn't `none` or names in backticks.

An import that a `package.json` doesn't declare is checked by `scripts/check-dependencies.js` (see above).

`devDependencies` aren't checked against the table: tests and stories may use a package of a higher layer (the stories of `forms` use `data`). They still can't make a cycle: `scripts/workspaces.js`, which orders the builds, fails on one, and so does the check.

The table is the only list of allowed dependencies. A new dependency between packages changes its row in the same pull request, so that the change is reviewed.

## Styles in builds

Components use CSS Modules (`Button.module.css`) that read the design tokens. The shared build (`config/vite.package.ts`):

- scopes their class names (`panneau-button-x7Yz3a`);
- writes the CSS of each module next to it as a plain `.css` file (`dist/button/Button.css`), since its classes are already scoped;
- imports that file from the built module (`import './Button.css'`).

So any bundler, Vite or webpack, only includes the CSS of the components a project imports, and needs no CSS Modules support. `sideEffects: ["*.css"]` keeps these imports from being tree-shaken. A package that ships CSS adds `*.module.css` declarations to `src/env.d.ts`, as `@panneau/ui` does.

## The React Compiler in builds

The shared build of React packages runs the React Compiler (`config/react-compiler.ts`), and fails when it skips a component or a hook, with each function it skipped and the reasons under it. A function opts out with a `'use no memo'` directive at the start of its body, or a file at its top, with a comment that says why; the same words anywhere else, such as in a comment, don't count.

`@babel/core` stays on Babel 7 (`^7.29.7`): React Compiler 1.0 relies on Babel 7's `LVal` alias, which Babel 8 no longer gives to default values, so on Babel 8 it skips every component with a default value in its props.

## API reports

Each package keeps a report of its public API in `api/`, generated with [API Extractor](https://api-extractor.com/) from its type declarations. A change to the public API changes a report, so it shows up in review.

```bash
npm run api                  # update the reports of every package
npm run api -w @panneau/ui   # update one package
npm run api:check            # fail if a report is out of date
node scripts/api-report.js --workspaces --check   # the same, with the declarations of a build (CI)
```

- The shared config is [`api-extractor.json`](../api-extractor.json) at the root. Each package runs it through `scripts/api-report.js` in its `api` script, after emitting its declarations with `scripts/declarations.js` (`tsc -p tsconfig.build.json`, then explicit relative specifiers, so that the declarations work under `NodeNext`).
- **One report per entry point.** API Extractor reads one entry point at a time, so the script runs it for every subpath of `exports` that has `types`, with one TypeScript program for all of them: `.` writes `api/<name>.api.md` and `./mock` writes `api/<name>-mock.api.md` (`./text` in `@panneau/fields` would write `api/fields-text.api.md`). Reports of removed entry points are deleted by `npm run api`, and fail `npm run api:check`.
- **The messages of `@panneau/intl`** get a report too, `api/intl.messages.md`: each id of the English catalog with its placeholders, the ICU type of each one and the branches of `plural` and `select`, without the English text. Message ids are public API ([decision 0121](decisions/0121-internal-api-between-packages.md)). `scripts/messages-report.js` reads the catalog from the sources, bundled in memory by Vite, so it needs no build.
- Other exports (JSON files, `./package.json`) have no report. `@panneau/protocol` checks its generated JSON files with its own tests.
- Compiler errors in the declarations fail the run. Other API Extractor and TSDoc messages are written into the report, as `// Warning:` comments, so that they are reviewed with the API, except forgotten exports (below).
- Release tags (`@public`, `@beta`…) are not used: everything a public entry point exports is public, and the reports don't say which level it is at ([Stability levels](#stability-levels)). The internal entry point has its report too (`api/<name>-internal.api.md`), so that changes to it show in review, but it is outside semver (below).

**Forgotten exports.** A public signature that uses a type its entry point doesn't export is an `ae-forgotten-export`: users can't name that type. It is not written into the report: it is printed as a warning, and fails `npm run api:check`. Export the type from the entry point, or stop using it in the public API.

- **A type that another entry point of the same package exports is allowed.** `FieldProps` of `@panneau/fields` shows up in the signatures of every field subpath (`@panneau/fields/text`…): users import it from `@panneau/fields`, and re-exporting it from each subpath would repeat it in every report. `scripts/api-report.js` reads the names that each entry point exports, and ignores a forgotten export whose name another entry point of the package exports.
- **Except `./internal`.** A type that only the internal entry point exports is still a forgotten export in a public entry point: users couldn't name it without importing an entry point outside semver. `./internal` itself may use the types of the public entry points. A public report that imports from another package's `./internal` (`import { … } from '@panneau/core/internal'`) fails the run too.
- The match is by name: give the types of a package distinct names. A type that no entry point of the package exports fails the check.

**TypeScript version.** API Extractor bundles its own TypeScript (5.9 with API Extractor 7.59), while the repository uses TypeScript 6. It only reads the `.d.ts` files that `tsc` 6 emits, which TypeScript 5.9 parses without errors for `@panneau/protocol` and the template, and it prints a notice that the project uses a newer TypeScript. The analysis uses its own compiler options (`compiler.overrideTsconfig` in the shared config), not the package's `tsconfig.json`, so TypeScript 6 options don't get in the way. If a declaration uses syntax that the bundled TypeScript doesn't know, the run fails with a compiler error: update `@microsoft/api-extractor`, or wait for a release that bundles a newer TypeScript.

## Stability levels

After 5.0.0, the public API has two levels ([decision 0122](decisions/0122-two-levels-of-public-api.md)):

- **Stable**, with semver and deprecation before removal:
    - `@panneau/protocol`: the schema of the definition, the HTTP API, the boot config;
    - `definePlugin()` of `@panneau/core`, the kinds of entries of [extending.md](extending.md#kinds) and the props each one gets (`FieldEntryProps`, `DisplayProps`, `FilterControlProps`, `ListLayoutProps`, `ClientActionProps`, `LayoutComponentProps`, `FormPanelProps`, `PageProps`, `WidgetProps`, `PreviewProps`);
    - `createPanneauApp()` and `<Panneau>` of `@panneau/app`, `PanneauProvider` of `@panneau/core`;
    - the `DataAdapter` interface and `createRestAdapter()` of `@panneau/data`;
    - the message ids of `@panneau/intl` and their placeholders (`api/intl.messages.md`).
- **Public**: everything else a public entry point exports. Projects can use it, but it may change in a 5.x minor: the changeset says what changed and how to adapt.

An export joins the stable level when a real project depends on it and asks for it, not before: the pull request that promotes it adds it to this list.

## Internal entry points

A package that shares plumbing with other `@panneau/*` packages exports it from `./internal`, never from its main entry point ([decision 0121](decisions/0121-internal-api-between-packages.md)): resolvers, helpers, the hooks behind components, the message descriptors.

- **Outside semver.** Anything `./internal` exports may change or go in any release. The packages depend on each other at exact versions, so a package always gets the `./internal` it was built with.
- **For `@panneau/*` packages only.** ESLint forbids `@panneau/*/internal` outside `packages/`: the playground and the smoke apps use what a project can use.
- **What stays public.** An export that another package imports stays in a public entry point only if a README, `docs/*.md` or the playground documents it for projects, or if it is a UI primitive component. Everything else goes to `./internal`, and an export that no other package imports leaves the entry points. Taking a stable export back is a breaking change; any other public export can go in a minor, with a changeset that says how to adapt.
- **No public signature relies on it.** A public entry point may not use a type that only `./internal` exports (the exception to the sibling rule, above), nor a type of another package's `./internal`. `npm run test:types` checks the packed packages: each `./internal` resolves through its `exports` map, and the declarations of the public entry points never reference one.
- **Adding it.** `./internal` is a subpath like the others (see "Creating a package"): `'internal': 'src/internal.ts'` in `entries` in `vite.config.ts`, and `./internal` in `exports`. Its report is `api/<name>-internal.api.md`.
- One `@panneau/fields/internal` serves `@panneau/fields` and every field subpath.

## Breaking changes

From 5.0.0, a pull request that breaks the public API needs a `major` changeset ([decision 0121](decisions/0121-internal-api-between-packages.md)), or, for an export outside the stable level, the `api-break-reviewed` label with `API break reviewed: not in the stable level (0122)` ([decision 0122](decisions/0122-two-levels-of-public-api.md)): the script doesn't know the levels. [`scripts/api-breaking.js`](../scripts/api-breaking.js) compares the reports of the pull request with those of `v5.x`, and lists each breaking change with its old and new line:

- in `*.api.md`, without `*-internal.api.md`: a removed or changed declaration or member, or a required member added to an interface. An added declaration or optional member is not breaking;
- in `*.classes.md`: a removed class name;
- in `intl.messages.md`: a removed id or placeholder, a placeholder whose ICU type changed, or a removed branch. An added branch or placeholder, or a new English text, is not.

```bash
node scripts/api-breaking.js --base origin/v5.x
```

- The check is off while `.changeset/pre.json` exists: until 5.0.0, breaking changes are expected.
- It runs in its own workflow, [`api-breaking.yml`](../.github/workflows/api-breaking.yml), on pull requests, again when a label or the description changes.
- **It is an alert, not a proof of compatibility.** It reads the reports, not the behavior: a change it lets through can still break a project, and a change it flags can be safe (a type widened in a parameter). For such a false positive, a maintainer adds the `api-break-reviewed` label after reviewing the change, and the description says why, on a line that starts with `API break reviewed:`. The label counts only when someone other than the author of the pull request added it, after the last push: new commits need a new review, and the label removed and added again.
- A moved or renamed report counts as removed: its declarations are compared with nothing.

## Porting a component from `legacy/`

`legacy/` holds the v4 code as a reference ([decisions/0018](decisions/0018-new-packages-next-to-v4.md)). It is not built, linted or tested, and nothing imports from it.

### What each folder of `legacy/` became

The folders marked **ported** or **left out** are deleted ([#355](https://github.com/folkloreinc/panneau-js/issues/355)). Those **not ported yet** stay until they are, or until a decision leaves them out. `legacy/scripts/` and the config files at the root of `legacy/` go with the last folder.

| `legacy/`                                                                                                                                                              | v5                                                                                                                                                                                         | State                                                                                 |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| `actions/actions`                                                                                                                                                      | `RowActions` and the item actions of `@panneau/lists` and `@panneau/app`                                                                                                                   | ported                                                                                |
| `actions/delete`, `duplicate`, `edit`, `restore`, `show`                                                                                                               | the built-in actions of every resource ([0040](decisions/0040-row-links-and-open-mode.md)), run by `@panneau/actions`                                                                      | ported                                                                                |
| `actions/import`                                                                                                                                                       | the `import` server action of a resource ([protocol.md](protocol.md#actions-1)), with a `file` parameter                                                                                   | ported                                                                                |
| `actions/upload`                                                                                                                                                       | the upload panel of `MediaLibrary` and `MediaPicker` (`@panneau/media/picker`)                                                                                                             | ported                                                                                |
| `displays/*`                                                                                                                                                           | the displays of `@panneau/lists`, one per field type; row actions in `RowActions`; the description under the title in `ItemTitle`                                                          | ported                                                                                |
| `displays/unit`                                                                                                                                                        | `number` with its `formatOptions`; the size and dimensions of media in `MediaDetails`                                                                                                      | ported                                                                                |
| `elements/accordion`, `alert`, `avatar`, `breadcrumbs`, `button`, `buttons`, `card`, `dropdown`, `empty`, `grid`, `icon`, `menu`, `modal`, `radios`, `range`, `select` | `Disclosure`, `Alert`, `Avatar`, `Breadcrumbs`, `Button`, `ButtonGroup`, `Card`, `Menu`, `EmptyState`, `Grid`, `Icon`, `Menu`, `Dialog`, `RadioGroup`, `Slider`, `Select` of `@panneau/ui` | ported                                                                                |
| `elements/form`, `form-group`, `form-status`, `label`                                                                                                                  | `Form` of `@panneau/forms`, the label and errors of each field, the status in the footer of forms                                                                                          | ported                                                                                |
| `elements/link`, `navbar`, `pagination`, `table`                                                                                                                       | the links of the shell, `Sidebar` and `DockLayout` of `@panneau/app`, `Pagination` and `TableLayout` of `@panneau/lists`                                                                   | ported                                                                                |
| `elements/loading`, `progress`                                                                                                                                         | `Skeleton`, `Spinner` and `Meter` of `@panneau/ui`                                                                                                                                         | ported                                                                                |
| `elements/media-card`, `resource-card`                                                                                                                                 | the media grid of `@panneau/media/picker`, `ImageItem`, and the cards of relation fields ([0067](decisions/0067-relation-cards.md))                                                        | ported                                                                                |
| `elements/portal`                                                                                                                                                      | the overlays of React Aria                                                                                                                                                                 | left out                                                                              |
| `elements/media-player`                                                                                                                                                | none: an audio and video player, with YouTube and Vimeo                                                                                                                                    | **not ported yet**                                                                    |
| `fields/text`, `toggles`, `embed`, `resource-item`, `media`, `upload`                                                                                                  | `@panneau/fields/*` (`text`, `tel`, `select`, `embed`, `relation`) and `MediaField` and `ImageField` of `@panneau/media`                                                                   | ported, except the password and font fields (left out)                                |
| `fields/autocomplete`, `display`, `html`, `import`, `input-group`                                                                                                      | `select` or `relation`, `readOnly` fields, `richtext` of `@panneau/editor`, the `import` action, `prefix` and `suffix`                                                                     | left out (`FIELDS_WITHOUT_TARGET` of the codemods)                                    |
| `filters/*`                                                                                                                                                            | `Filters` and the filter controls of `@panneau/lists`, and its `SearchField`                                                                                                               | ported                                                                                |
| `forms/form`, `normal`, `horizontal`, `inline`, `two-pane`, `resource`                                                                                                 | `Form` and the layouts of `@panneau/forms`, its asides ([0074](decisions/0074-asides-next-to-lists-and-forms.md)), `ResourceFormPage` of `@panneau/app`                                    | ported                                                                                |
| `forms/auth`                                                                                                                                                           | the auth pages of `@panneau/app` (login, password reset, two-factor, confirmation, account)                                                                                                | **not ported yet**: registration                                                      |
| `lists/*`                                                                                                                                                              | `ListView` and the `table`, `cards`, `gallery` and `calendar` layouts of `@panneau/lists`                                                                                                  | ported                                                                                |
| `modals/confirm`, `dialog`, `form`, `medias-picker`, `upload`                                                                                                          | `Dialog` of `@panneau/ui`, the confirmations and parameters of `@panneau/actions`, `MediaPicker` and its upload panel                                                                      | ported                                                                                |
| `modals/resource-form`                                                                                                                                                 | none: the form of a new item in a dialog, from a relation field (`onCreate` only creates from the typed text)                                                                              | **not ported yet**                                                                    |
| `modals/resource-items`                                                                                                                                                | none: picking items in a list, in a dialog                                                                                                                                                 | **not ported yet**                                                                    |
| `packages/actions`, `displays`, `fields`, `filters`, `forms`, `lists`, `modals`                                                                                        | the plugin registry of `@panneau/core` (`PanneauPlugin`)                                                                                                                                   | ported                                                                                |
| `packages/app`, `panneau`                                                                                                                                              | `@panneau/app`                                                                                                                                                                             | ported                                                                                |
| `packages/ckeditor`                                                                                                                                                    | `@panneau/editor` (TipTap, [0007](decisions/0007-rich-text.md))                                                                                                                            | ported                                                                                |
| `packages/core`                                                                                                                                                        | `@panneau/core` and `@panneau/protocol`; the contexts of Google Maps, fonts and tracking are left out                                                                                      | ported                                                                                |
| `packages/data`                                                                                                                                                        | `@panneau/data`                                                                                                                                                                            | ported                                                                                |
| `packages/intl`                                                                                                                                                        | `@panneau/intl`                                                                                                                                                                            | ported                                                                                |
| `packages/themes`                                                                                                                                                      | the themes and tokens of `@panneau/ui` ([0024](decisions/0024-theme-model.md))                                                                                                             | ported                                                                                |
| `packages/auth`                                                                                                                                                        | the auth pages of `@panneau/app`                                                                                                                                                           | **not ported yet**: registration                                                      |
| `packages/medias`                                                                                                                                                      | `@panneau/media`                                                                                                                                                                           | **not ported yet**: replacing the file of a media, the recent searches of the browser |
| `packages/uppy`                                                                                                                                                        | `@panneau/fields/uppy`, with direct uploads to storage ([0025](decisions/0025-presigned-uploads.md))                                                                                       | **not ported yet**: Transloadit                                                       |

### Steps

1. **Find the target.** Pick the v5 package and subpath from the table above, and the v5 types from [protocol.md](protocol.md). Create the package if it doesn't exist yet.
2. **Rewrite it to the v5 rules**, using the v4 code as a reference for behavior, not as code to move:
    - TypeScript `strict`, with exported prop types;
    - controlled: fields take `value` and `onChange`, and keep no value in their own state;
    - no definition, router or network below the engine layer: what v4 read from contexts comes from props;
    - styles in CSS Modules with design tokens, no Bootstrap and no global CSS ([decisions/0005](decisions/0005-styling-and-theming.md));
    - accessible primitives from `@panneau/ui`, messages from `@panneau/intl`;
    - a skeleton of its shape while its content loads, where v4 showed a spinner ([decisions/0034](decisions/0034-skeletons-while-content-loads.md)), with a loading story;
    - no `useMemo`, `useCallback` or `memo` for performance: the React Compiler handles it, and the build fails if it skips the component.
3. **Test it** next to the code (`*.test.tsx`), with Testing Library. Cover what the v4 component did that the v5 one keeps, and the bugs it had.
4. **Expose it** through the package's `exports` map (and `entries` in `vite.config.ts` for a new subpath), then run `npm run api` and check the report.
5. **Delete the ported code from `legacy/`** in the same pull request: the component, its styles, its stories and its tests. Delete a v4 package folder once nothing in it is left to port.
6. Add a changeset, and note what changed for v4 users in the pull request (renamed props, removed options), for the migration guide ([migration.md](migration.md)).
