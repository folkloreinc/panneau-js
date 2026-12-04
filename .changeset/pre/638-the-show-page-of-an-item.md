---
'@panneau/protocol': minor
'@panneau/core': minor
'@panneau/data': minor
'@panneau/intl': minor
'@panneau/app': minor
---

An item can have a page of its own, with widgets (#638, decision 0123). A resource with `"open": "show"` opens its items at their show route, a full-width page: the item's title, the way back to its list, its actions and a period in the header, then the widgets of its `show` in the grid of a dashboard, then its fields (unless `show.fields` is `false`). Without widgets, it is a read-only page of the item's fields. Every link to an item goes there (rows, search, recent items, list widgets, relations, the item just created), with the period of the list; rows have no "View".

- `@panneau/protocol`: `open: "show"` and `ResourceShow` (`widgets`, `period`, `fields`); the routes `GET /resources/{resource}/{id}/widgets/{widget}`, with the period of decision 0084, and `GET /resources/{resource}/{id}/header`, the light read of a page without fields (`getItemHeaderKeys()`), in the OpenAPI document, the mock backend (`MockWidgetContext.item`) and the conformance kit (`item.widgets`, `item.header`); conformance checks have `warnings`, which don't fail them, and the kit warns when no widget of the page of an item ever answers; `lintDefinition()` checks the widgets and the period of `show`; `readItemWidgetDataQuery()`.
- `@panneau/core`: `getOpenMode()` gives `'show'`; the rows of such a resource have no `show` action.
- `@panneau/data`: `DataAdapter.getItemWidgetData()` and `DataAdapter.getItemHeader()` (the REST adapter has them), `useItemWidgetData()`, `useItemHeader()` (the whole item without `getItemHeader()`), their query options, and `queryKeys.itemWidget()` and `queryKeys.itemHeader()`, under the key of the item; a save of an item refreshes its header and its widgets; `usePrefetchItem()` takes `{ header: true }`.
- `@panneau/app`: the page, its loading, not-found and forbidden states; a widget refused for the item is hidden, and when a source fails (`503`), the page says at once, without retrying, that the numbers are unavailable; other errors retry as the host's query client says. Without `getItemWidgetData()` in the adapter, widgets with data of their own are left out. Going from the list to an item, or from an item to another, moves the focus to its title and starts at the top, and the list gets its scroll back, with the focus on the item's link. The title of a row prefetches the header of the item when its page has no fields.

An older client reads `"show"` as `"edit"`.
