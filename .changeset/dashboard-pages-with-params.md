---
'@panneau/protocol': minor
'@panneau/data': minor
'@panneau/core': minor
'@panneau/app': minor
---

Dashboard pages with params, and items that open a page ([decision 0118](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0118-dashboard-pages-with-params.md)):

- A dashboard page with `params` (`{basePath}/pages/content-stats/{content}`) asks the backend for them first, `GET /dashboard/pages/{page}?params[content]=42`: its title, or the not-found or forbidden page. Its widgets get the same `params[content]=42` with their data, next to the period. `useDashboardPage()` and `getDashboardPage()` of `@panneau/data`, `params` in `WidgetDataRequest`, `readPageParams()`, and `pages` in the mock backend.
- `open` of a resource can be `{ "page": "content-stats" }`, a page with one param that gets the item's id: every link to the item goes there (list rows, the global search, recent items, `list` widgets), with the list's query string; the `show` action still opens its details. `getOpenMode()` of `@panneau/core` returns `page` for it.
