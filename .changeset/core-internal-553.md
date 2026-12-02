---
'@panneau/core': major
---

Move the plumbing that other `@panneau/*` packages share to a new `@panneau/core/internal` entry point (decision 0121). It is outside semver: anything it exports may change or go in any release.

Now internal: `resolveResource`, `findResource`, `getVisibleFields`, `getItemActions`, `getOpenMode`, `canViewPage`, `canRunAction`, `getSearchableResources`, `getCommands`, `getShortcuts`, `appliesTo`, `hasSelection`, `createLeaveGuards`, `useLeaveGuards`, `useLeaveGuard`, `createPluginRegistry`, `warnMissingEntry`, `selectItemActions`, `fillActionUrl`, `groupActions`, `currentMonth`, `shiftMonth`, `isMonth`, `DEFAULT_CALENDAR_PER_PAGE`, `getLayoutFieldNames`, `getProblem`, `isEqual`, and the types `ActionItem`, `ItemAction`, `ItemActionsOptions` and `ItemSurface`.

No longer exported: `canUpdateField`, `canViewField`, `getActionPlacements`, `getResourceActions`, `DEFAULT_PER_PAGE`, `DEFAULT_PER_PAGE_OPTIONS`, `getDefaultValues`, `isItem`, `isSearchable`, `createLocalStore` and `setValue`. Instead:

- `resolveForm()` and `resolveList()` apply the abilities of fields, and `resolveList()` gives the page sizes (`perPage`, `perPageOptions`) and the actions of a list, by placement.
- `useResource(id)` gives a resolved resource, `PanneauProvider` builds the plugin registry, and `createForm()` and `useForm()` fill default values and create the local store.
- `isSearchableResource()` of `@panneau/protocol/runtime` replaces `isSearchable()`. A command's `when` reads `page.selection` instead of calling `hasSelection()`.
