---
'@panneau/intl': minor
'@panneau/actions': patch
'@panneau/app': patch
'@panneau/editor': patch
'@panneau/fields': patch
'@panneau/forms': patch
'@panneau/lists': patch
'@panneau/media': patch
'@panneau/ui': patch
---

The plumbing of `@panneau/intl` moves to a new `@panneau/intl/internal` entry point (decision 0121): the message descriptors `uiMessages`, `fieldsMessages`, `formsMessages`, `listsMessages`, `actionsMessages`, `appMessages`, `editorMessages` and `mediaMessages`, their types `PanneauMessage` and `PanneauMessageValues`, and `getActionLabel()`. They are internal now, for the `@panneau/*` packages only, and outside semver. `getDefaultMessages()`, which no package imported, leaves the public API.

Message ids stay public API: a project rewords a Panneau message by its id, by spreading its messages after `loadPanneauMessages()` or with `withPanneauMessages()`, not through a descriptor. `en`, `fr`, `panneauMessages`, `getPanneauMessages()`, `withPanneauMessages()`, `loadPanneauMessages()`, `getLoadedPanneauMessages()` and the `MessageCatalog` type don't change. A project that formatted a descriptor of Panneau declares its own message with the same id.

The other packages import the descriptors from `@panneau/intl/internal`.
