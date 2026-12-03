---
'@panneau/lists': minor
'@panneau/app': patch
---

The plumbing of `@panneau/lists` moves to a new `@panneau/lists/internal` entry point (decision 0121): `ActionButton` and `ConfirmDialog` (with `ActionButtonProps`, `ConfirmDialogProps` and `ConfirmPreview`), the buttons and the confirmation of the actions in the header of an item of `@panneau/app`, and `getActionIcon()`, `getPagingProps()`, `useListState()` and `toText()`. They are internal now, for the `@panneau/*` packages only, and outside semver.

`groupListActions()`, `isAllowedOn()`, `getActionTone()`, `getListFields()` (and `ListFieldsOptions`), `applyListQuery()` (and `LocalQueryOptions`, `LocalQueryResult`), `countSelected()`, `getPageSelection()`, `isItemSelected()`, `builtInDisplays`, `builtInFilters` and `builtInLayouts`, which no package imported, leave the public API. A project that registered the built-in displays, filters or layouts adds `listsPlugin`; `List` queries items in memory; `ListView` renders the actions and the confirmation of a list.

Earlier pre-releases announced some of these names as public: `getActionIcon()` (5.0.0-alpha.1), `getPagingProps()` (alpha.9), `isAllowedOn()` (alpha.10), `getActionTone()` (alpha.43), `ActionButton` and `getListFields()` (alpha.45).

`ListView`, `List`, `ItemDetails`, `useListFields()`, `listsPlugin`, the displays, layouts, filter controls, `Pagination`, `CursorPagination`, `SearchField` and the types of their props don't change.
