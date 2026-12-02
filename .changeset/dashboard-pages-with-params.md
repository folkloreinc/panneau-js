---
'@panneau/protocol': minor
'@panneau/data': minor
'@panneau/core': minor
'@panneau/app': minor
---

Dashboard pages with params, and items that open a page ([decision 0118](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0118-dashboard-pages-with-params.md)):

- A dashboard page with `params` (`{basePath}/pages/content-stats/{content}`) asks the backend for them first, `GET /dashboard/pages/{page}?params[content]=42`: its title, or the not-found or forbidden page. Its widgets get the same `params[content]=42` with their data, next to the period. `useDashboardPage()` and `getDashboardPage()` of `@panneau/data`, `params` in `WidgetDataRequest`, `readPageParams()` (each param once, at most `PAGE_PARAM_MAX_LENGTH` characters), `pages` in the mock backend, and a conformance check, `dashboard.pages.params`.
- `"open": "page:content-stats"` on a resource: a page with one param that gets the item's id. List rows, the global search, recent items, `list` widgets and the links of `relation` fields go there, with the list's period; the `show` action still opens the details. Without the page for the user, or with `abilities.view: false`, the item opens as with `edit`. Older clients read the value as `edit`. `getOpenPage()`, and `getOpenMode()` of `@panneau/core` returns `page`.
