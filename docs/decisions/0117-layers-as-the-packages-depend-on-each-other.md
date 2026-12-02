# 0117: Layers as the packages depend on each other, checked in CI

- Status: accepted
- Date: 2026-12-02
- Amends: [0003](0003-layers-and-packages.md) (the order of the layers, and where forms, lists and the feature packages sit)
- Issue: [#555](https://github.com/folkloreinc/panneau-js/issues/555)

## Context

[0003](0003-layers-and-packages.md) orders the layers as protocol → UI primitives (with forms and lists) → engine → data → app, each one depending only on the layers below it. [0021](0021-forms-render-core-state.md) and [0022](0022-lists-render-core-state.md) then made forms and lists render the state of `@panneau/core`, so they depend on the engine, which 0003 puts above them. The docs kept both: `AGENTS.md` and the diagram of [architecture.md](../architecture.md) still drew the engine above forms and lists, and [packages.md](../packages.md) called forms and lists UI primitives that may depend on `core`. It also let `data` depend on `core`, which it doesn't.

Nothing checked the rule. A wrong dependency, or an import of a package missing from a `package.json` (which works in the workspace, where npm links every package at the root), was only caught in review.

## Decision

- **The layers, from the bottom:**
    1. **Protocol:** `protocol`.
    2. **UI primitives:** `intl`, `ui`, `fields`, `editor`. They don't depend on the engine.
    3. **Engine:** `core` (and later `collab`). It only depends on `protocol`, and renders no UI.
    4. **Views:** `forms` and `lists`, which render the state of the engine with the fields.
    5. **Data:** `data`. It only depends on `protocol`, and sits above the views so that they never depend on it.
    6. **Features:** `actions`, `media` (and later `auth`), which use the views, the engine and the adapter.
    7. **App:** `app`.

    `codemods` is outside the layers: it imports no other package.

- **The table of target packages in [packages.md](../packages.md) is the only list of allowed dependencies.** Its rows go from the bottom layer to the top. The last column of each row is `none` or package names in backticks, all from rows above it. A row is a permission: a package may use fewer of them.
- **`npm run check:layers`** (`scripts/check-layers.js`) checks it, in the format and lint job of CI and in `npm run verify`. It fails when a package depends on a package its row doesn't list (`dependencies`, `peerDependencies`, `optionalDependencies`), when a file in a package's `src/` imports a `@panneau/*` package that its `package.json` doesn't list, when a package has no row, and when a row can't be read or lists a package below it.
- **`devDependencies` aren't checked against the table**: tests and stories may use a higher package (the stories of `forms` use `data`). A cycle through them still fails, here and in the build order of `scripts/workspaces.js`.

## Consequences

- The three documents (`AGENTS.md`, [architecture.md](../architecture.md), [packages.md](../packages.md)) describe the same layers, and the check keeps the table and the `package.json` files in step.
- A new dependency between packages changes a row of the table in the same pull request, so it is seen and reviewed.
- A product that uses forms or lists gets the engine with them. It still needs no router and no network.
- The table rather than a separate JSON file: one list that people read and the check reads, so they can't disagree. The check fails on a cell it can't read rather than skipping it.
