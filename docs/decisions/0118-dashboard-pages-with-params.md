# 0118: Dashboard pages with params, and items that open a page

- Status: proposed
- Date: 2026-12-02
- Issue: [#590](https://github.com/folkloreinc/panneau-js/issues/590)
- Part of: [#6](https://github.com/folkloreinc/panneau-js/issues/6)
- Specifies: [0038](0038-pages-with-params.md), [0082](0082-items-open-in-their-form.md) and [0084](0084-overviews.md)

## Context

A panel of statistics needs a dashboard page about one item of a resource: the numbers of one content, reached from the list of contents. Two things are missing:

- A page can declare `params` in its path ([0038](0038-pages-with-params.md)), but the built-in `dashboard` page drops them: its widgets ask for their data with `page` and the period only, so a backend can't know which item they are about. The workaround, a param of the context ([0045](0045-current-context.md)), puts a value that belongs to one page in every request of the panel, and draws a picker for it in the menu.
- Every link to an item goes to its form or to its details in the panel ([0082](0082-items-open-in-their-form.md)), through `getItemPath()` of the app: the rows of a list, the global search, the recent items, the `list` widgets.

## Decision

- **A dashboard page with `params` resolves them first.** `GET /dashboard/pages/{page}?params[content]=42` answers `{ "title": … }` when the backend finds what they name and lets the user view it, a `404` when the page is not a dashboard with params, the params are not exactly its own, or they name nothing, a `403` when the user can't view it, and a `422` for params that are malformed. The app draws the not-found or the forbidden page for them, and otherwise the page with that title (its `label` without one), in its header and the document title.
- **Its widgets get the params.** `GET /dashboard/widgets/{widget}?page={page}&params[content]=42`, next to the period. The backend resolves and authorizes them as for the page, so a widget answers `404` or `403` as its page does. The cache of a widget is keyed by them. Widgets of a summary have no params.
- **The values stay in the path**, `{basePath}/pages/{page}/{value}`: a reload, a direct URL or a link opens the same page, and query parameters (`?period=30d`) work as on any dashboard page.
- **`open` of a resource can name a page**: `{ "page": "content-stats" }`, a page of `pages` with exactly one param, which gets the item's id. Every link to the item goes there, with the list's query string. The `show` action still opens the details in the panel. Naming the page, rather than writing a path (`{ "url": "/pages/content-stats/{id}" }`), lets `lintDefinition()` and the backend check it, and the app writes the path, once, from its base path, which already holds the values of the context.
- The widgets of the page are those of the definition, the same for every value: a page whose widgets depend on the item hides those that don't apply (`hideEmpty`, or a `403`).

## Consequences

- Additive: pages without params, and the requests of their widgets, are unchanged. A backend that declares dashboard pages with params implements `GET /dashboard/pages/{page}`; the conformance kit skips them, since it can't know what their values name.
- A client older than this decision refuses a definition whose `open` is an object, and drops the params of a dashboard page: a project that uses them updates `@panneau/*` with its backend.
- A project that used a param of the context for this moves the value to the page: `params: ["content"]` on the page, the widgets read it from the request of their data instead of the context, links go to `{basePath}/pages/content-stats/{id}` (or the resource opens the page), and the param leaves the context.
