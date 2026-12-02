# 0122: Two levels of public API

- Status: accepted
- Date: 2026-12-02
- Amends: [0013](0013-public-api-and-stability.md) (what the stability rule covers after 5.0.0)

## Context

Decision 0013 makes everything a package exports and documents stable after 5.0.0: semver, and deprecation before removal. After [0121](0121-internal-api-between-packages.md) moved the plumbing to `./internal`, the public entry points still export about 1,830 declarations. Most are components, hooks and helpers that no project uses yet. Promising all of them the same stability makes every rename a major, and makes every review that finds an undocumented or uneven export open an issue.

Projects build on a much smaller contract: the definition and the HTTP API, the way to extend Panneau, the app's entry, the data adapter and the message ids.

## Decision

- **Stable.** Semver, and deprecation before removal, as 0013 says:
    - the protocol: `@panneau/protocol` (the schema of the definition, the HTTP API, the boot config);
    - the extension contract: `definePlugin()`, the kinds of entries of [extending.md](../extending.md) and the props each one gets (`FieldEntryProps`, `DisplayProps`…);
    - the app's entry: `createPanneauApp()`, `<Panneau>`, `PanneauProvider`;
    - the `DataAdapter` interface and `createRestAdapter()`;
    - the message ids and their placeholders (0121).
- **Public.** Everything else the public entry points export (the components of `ui`, `fields`, `forms` and `lists`, hooks, helpers) stays usable by projects, but may change in a 5.x minor. The changeset says what changed and how to adapt, and the CHANGELOG carries it. No deprecation period.
- **Promoted on demand.** An export becomes stable when a real project depends on it and asks for it, not before. The pull request that promotes it adds it to the list of [packages.md](../packages.md#stability-levels).
- **Internal.** `./internal` stays outside semver (0121).

The rest of 0013 is unchanged: the protocol only grows, and extension goes through plugins, contracts and hooks, not internal imports.

## Consequences

- "Projects that only use the public API can update within 5.x without changes" (0013) holds for the stable level. A project that uses other exports reads the CHANGELOG of each minor.
- A gap that forces a project to use a public, non-stable export is not an issue by itself; it becomes one when the project asks for the export to be stable.
- The check of 0121 (`scripts/api-breaking.js`) is unchanged by this record, and off until 5.0.0. Until it only fails for the stable level, a breaking change to a non-stable export goes through with the `api-break-reviewed` label and `API break reviewed: not in the stable level (0122)`.
