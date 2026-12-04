---
'@panneau/protocol': minor
'@panneau/core': minor
'@panneau/data': minor
'@panneau/intl': minor
'@panneau/app': minor
---

An item can have a page of its own, with widgets (#638, decision 0123). A resource with `"open": "show"` opens its items at their show route, a full-width page: the item's title, the way back to its list, its actions and a period in the header, then the widgets of its `show` in the grid of a dashboard, then its fields (unless `show.fields` is `false`). Without widgets, it is a read-only page of the item's fields. Every link to an item goes there (rows, search, recent items, list widgets, relations, the item just created), with the period of the list; rows have no "View".

- `@panneau/protocol`: `open: "show"` and `ResourceShow` (`widgets`, `period`, `fields`); the route `GET /resources/{resource}/{id}/widgets/{widget}`, with the period of decision 0084, in the OpenAPI document, the mock backend (`MockWidgetContext.item`) and the conformance kit (`item.widgets`); `lintDefinition()` checks the widgets and the period of `show`; `readItemWidgetDataQuery()`.
- `@panneau/core`: `getOpenMode()` gives `'show'`; the rows of such a resource have no `show` action.
- `@panneau/data`: `DataAdapter.getItemWidgetData()` (the REST adapter has it), `useItemWidgetData()`, `itemWidgetDataQueryOptions()` and `queryKeys.itemWidget()`, under the key of the item.
- `@panneau/app`: the page, its loading, not-found and forbidden states; a widget refused for the item is hidden, and when a source fails (`503`), the page says once that the numbers are unavailable.

An older client reads `"show"` as `"edit"`.
