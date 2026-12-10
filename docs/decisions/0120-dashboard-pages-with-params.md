# 0120: Dashboard pages with params, and items that open a page

- Status: accepted, extended by [0123](0123-the-show-page-of-an-item.md): the show page of an item, for a page that is the item's own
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
- **`open` of a resource can name a page**: `"open": "page:content-stats"`, a page of `pages` with exactly one param, which gets the item's id. It is a string, as `open` always was: a client older than this decision treats a value it doesn't know as `edit`, so it opens the form, and the admin keeps working whichever package is updated first. The rows of the list, the global search, the recent items, the `list` widgets, the item just created and the links of `relation` fields go to the page, with the `period` of the list only (its filters, sort and paging are the list's). The `show` action still opens the details in the panel, and the edit route the form. Without that page for the user, or with `abilities.view: false`, the item opens as with `edit`: a backend that declares pages per user sends the fallback of the resource instead. Naming the page, rather than writing a path (`"/pages/content-stats/{id}"`), lets `lintDefinition()` and the backend check it, and the app writes the path, once, from its base path, which already holds the values of the context.
- **What reveals what.** A user who can't view the page at all gets a `404` for any params, never a `403`, so that the answer doesn't tell whether an item exists. A backend checks the values before it looks them up: at most 255 characters (`PAGE_PARAM_MAX_LENGTH`) and each param once, else a `422`; a format it declares (an integer, a uuid), else a `404`. Then it finds the item (`404` when there is none) and may refuse that item (`403`).
- **Nothing reaches a widget unresolved by accident.** A backend resolves the params of a page with exactly one resolver: an item of a resource (through its repository, scope, context and `view` policy, the recommended one), a function of its own, or an explicit "unresolved" for values that name nothing to look up. A page with none, with two, opened by two resources without its own, or resolving an item from one of several params without naming it, is a mistake of the backend's configuration that it reports when it builds the definition, never a page that takes raw values.
- **A widget can be refused for one item.** The ability of a widget, like that of its page, gets the resolved params: refused, the widget's data is a `404` for that item, and the app hides the widget.
- **Widgets on a resource** (`settings.resource`, `sources`, `rows`) read the resource as on any page: the params don't filter them. What is about the item comes from widgets with data of their own.
- The widgets of the page are those of the definition, the same for every value: a page whose widgets depend on the item hides those that don't apply (`hideEmpty`, or a `403`).

## Consequences

- Pages without params, and the requests of their widgets, are unchanged. A backend that declares dashboard pages with params implements `GET /dashboard/pages/{page}`. The conformance kit can't know which values name something: it checks that a page with params, and its widgets, asked for without them are a `404`, and that a page without params asked for with some is a `404`.
- Not additive for a project that uses it with an older client: a client older than this decision opens the items with `"open": "page:…"` in their form (harmless), but draws a dashboard page with params without asking for it and asks for its widgets without the params, which the backend answers with a `404`. Update `@panneau/*` before or with the backend that declares such pages.
- A project that used a param of the context for this moves the value to the page: `params: ["content"]` on the page, the widgets read it from the request of their data instead of the context, links go to `{basePath}/pages/content-stats/{id}` (or the resource opens the page), and the param leaves the context.
