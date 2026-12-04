# 0123: The show page of an item, with widgets: `"open": "show"`

- Status: proposed
- Date: 2026-12-04
- Issue: [#638](https://github.com/folkloreinc/panneau-js/issues/638)
- Part of: [#6](https://github.com/folkloreinc/panneau-js/issues/6)
- Specifies: [0019](0019-app-entry.md), [0082](0082-items-open-in-their-form.md) and [0120](0120-dashboard-pages-with-params.md)

## Context

A resource whose items are read rather than edited (the contents of a panel of statistics, orders, submissions) has no page of its own for one item. It has two partial answers:

- **The panel** (`"open": "panel"`, [0082](0082-items-open-in-their-form.md)): the item's fields next to its list, without widgets or a period.
- **A dashboard page with one param** (`"open": "page:content-stats"`, [0120](0120-dashboard-pages-with-params.md)): widgets about the item, but declared away from the resource, as a page of the app.

With 0120, one item has two places: the page (its title, the search, the recent items) and the panel (the `show` action). The route `{basePath}/resources/{resource}/{id}`, reserved for the show page since [0019](0019-app-entry.md), shows the panel while the real page of the item is at `{basePath}/pages/{page}/{id}`. And the backend declares, away from the resource, a page whose only job is to be that resource's item page: its param, its resolver, its parent, its fallback. [0038](0038-pages-with-params.md) and [0082](0082-items-open-in-their-form.md) both left "a show page of its own" undecided.

## Decision

### `"open": "show"`, and `show` on a resource

- **A third value of `open`, `"show"`**: the items of the resource open their own page, at the show route.
- **`show` on the resource says what that page draws:**

    ```json
    {
        "id": "contents",
        "open": "show",
        "show": {
            "widgets": [
                { "id": "views", "type": "stat", "label": "Views" },
                { "id": "sources", "type": "breakdown", "label": "Sources" }
            ],
            "period": { "options": ["7d", "30d", "90d", "year"], "default": "30d" },
            "fields": false
        }
    }
    ```

    - `widgets`: the widgets of the page, in order, as on a dashboard ([0064](0064-dashboard-widgets.md), [0084](0084-overviews.md)). The same for every item: a widget that doesn't apply to an item is hidden for it (`hideEmpty`, or refused, below).
    - `period`: the period of the page, its options and its default, as on a dashboard page ([0084](0084-overviews.md)). Without it, no period.
    - `fields`: `false` leaves out the item's fields. Without it, they are shown, under the widgets.
    - Every property is optional, and so is `show`: `"open": "show"` alone is the read-only page of an item that 0082 left undecided, its fields.

- **`show` is read only with `"open": "show"`.** A backend can send it to a user whose items open otherwise (see below): clients ignore it then. `lintDefinition()` doesn't report it as unused, and checks its widgets and its period wherever it is, as those of a dashboard page.

### The page

- **It is the show route**, `{basePath}/resources/{resource}/{id}`, full width, in place of the list: not next to it. It never redirects: an item the user can update opens there too, and "Edit" is in its header.
- **Its header**: the item's title (also the document title), the way back to the list, the item's actions and the period.
    - The way back is the list as the user left it ([0102](0102-going-back-to-a-list-shows-it-as-it-was-left.md)), as for the edit form ([0093](0093-breadcrumbs-in-the-page-header.md)): the show route of such a resource has the list as its parent. It is there when the user can list the resource (`abilities.viewAny`).
    - The actions are those of the item's panel and form (`getItemActions(…, 'panel')`, [0040](0040-row-links-and-open-mode.md)): built-in and declared, placed in `form`, without `show`, which is this page. An action that removes the item goes back to the list.
- **Its body**: the grid of a dashboard with the widgets of `show`, then the item's fields as the panel shows them (`ItemDetails`), unless `fields` is `false`. The preview of the panel ([0028](0028-item-panel.md)) is not on the page.
- **States:**
    - While the item loads, the header draws the skeleton of its title, and the body the skeletons of the widgets and of the fields ([0034](0034-skeletons-while-content-loads.md)): no blank page.
    - An item that doesn't exist is the not-found page, one the user can't view the forbidden page, and a failure of the backend the error page with "Try again", as for the edit form.
    - A widget refused for this item (a `403` or a `404` of its data) is hidden.
    - A source that fails (a `503` of a widget's data) doesn't draw its widget: the page says, once, above the grid, that the numbers are unavailable for now, with "Try again", which asks again for the widgets of the period shown. The client doesn't retry a `503` by itself: a source that is down would be asked four times per widget, and the page would show skeletons for seconds before saying so. Other errors retry as the host's query client says.
    - A client whose data adapter can't ask for the data of the widgets of an item (`getItemWidgetData()`, optional) leaves out the widgets with data of their own. Widgets on a resource are still drawn.
- **The page doesn't need the list.** The show route of such a resource renders the page without `abilities.viewAny`: the item's own `view` decides, through its request. The form of an item the user can't update sends them to its page the same way.
- **It is a page of its own for focus and scroll** ([0102](0102-going-back-to-a-list-shows-it-as-it-was-left.md)): from the list to an item, and from an item to another, focus goes to its title and the page starts at the top; going back to the list gets its scroll back, and the focus goes to the item's link in the list, as when its panel closes, or to its title when the list doesn't show the item any more. The show route of a resource whose items open in the panel stays the list.

### The header of an item, without its fields

- **With `"fields": false`, the page reads the header of the item, not the item**: `GET /resources/{resource}/{id}/header`. An item whose page is its statistics can be costly to read whole (relations, long text, values computed from other stores), and the page draws none of it.
- **The header is the item with only what the header of its page needs**: `id`, `version`, `abilities`, its type (`type`, with `types`), the field of `itemTitle`, and the fields that the `url` of the resource's `link` actions name (`{slug}`), so that its title, its actions and their links are those of the whole item. `getItemHeaderKeys()` of `@panneau/protocol/runtime` lists them. It is a valid `Item`, so the client reads it as one: its title, the recent items, the palette and the actions take it as they are.
- **Found and authorized as the item**: the same `404` and `403` as `GET /resources/{resource}/{id}`, and a `404` for any id to a user who can't view the resource.
- **Under the item's key** in the client: invalidating the item refreshes it, as it refreshes the widgets, and so does a save of the item, which caches the item itself: its header and its widgets are read again.
- **The title of a row prefetches it**, rather than the item, when it is hovered or focused: the page reads nothing else.
- **Optional for clients**: a data adapter without `getItemHeader()` reads the whole item. A backend that declares `"fields": false` answers the route; the conformance kit checks it (`item.header`).
- **Why not the resolution of 0120** (`{ "title" }`): the header needs more than the title, its abilities and the values of its actions' links, and a second shape would need its own code in every place that reads an item. **Why not a sparse read of the item route** (`?fields=…`): the client caches the item by its key and uses it in its form; a partial item under that key would be read as the whole one.

### Every link to the item goes there

- `getItemPath()` of the app: the rows of its list, the global search, the recent items, the `list` widgets, the item just created and the links of `relation` fields go to the show route.
- **An item the user can't view** (`abilities.view: false`) opens in its form when they can update it, and otherwise still goes to its page, with the period of the list only, which is the forbidden page for them: such a resource has no panel to open.
- **The period of the list follows.** A link from the list keeps its `period` (not its filters, sort or paging), as with 0120, and the page opens on it when it offers it, else on its default. The way back to the list keeps the period of the page when the summary of the list offers it ([0084](0084-overviews.md)), so the list and its item stay on the same days.
- **The built-in `show` action goes there too**, from the form of the item. Rows don't show it: their title already goes there. So the row has no "View", and the main action of rows is none ([0060](0060-row-actions-colored-icons.md)).
- **The panel is not used** by such a resource: no link opens it. The edit route still opens the form.

### The widget data of an item

- **`GET /resources/{resource}/{id}/widgets/{widget}`**, with the period of the page as on a dashboard page: `period[option]`, `period[from]` and `period[to]` ([0084](0084-overviews.md)). Its `?period=30d` is the URL of the app, not of the API. Nothing else: no `page`, `resource`, `params`, filters or search.
- **The backend finds and authorizes the item as for `GET /resources/{resource}/{id}`** (repository, scope, context, `view` policy), then the widget:
    - `200` with the data of the widget, in the shape of its type;
    - `404` when the item doesn't exist, when the widget isn't in the `show` of that resource for the user, or when the widget is refused for that item (its ability gets the item);
    - `403` when the user can view the resource but not this item;
    - **a user who can't view the resource at all gets a `404`, never a `403`**, for any id: as with 0120, the answer doesn't tell whether an item exists;
    - `422` for a period that is wrong, as on a dashboard;
    - **`503` when a source fails** (an analytics store that doesn't answer): the item exists, the numbers are unavailable for now. Not a `404`, which would hide the widget, nor a `500`.
- **The cache of a widget is keyed by the item and the period**, in the backend and in the client. In the client, it is under the item's key: invalidating the item (a save, an action) refreshes its widgets.
- **Widgets on a resource** (`settings.resource`, `sources`, `rows`) read the resource as on any page, as with 0120: the item doesn't filter them. What is about the item comes from widgets with data of their own.

### `show` or a page with params

- **Pick `show` when the page _is_ the item's page**: the one its title, its search result and its recent entry should open.
- **Pick a page with params ([0120](0120-dashboard-pages-with-params.md))** for anything else: a page about something that isn't an item of a resource, or a second page about an item. `"open": "page:…"` stays valid, and its show route stays the panel.

### Clients older than this decision

[0082](0082-items-open-in-their-form.md) has clients read an `open` they don't know as `edit`, so an older client opens the items of such a resource in their form, or in the panel for an item the user can't update, and ignores `show`. It never asks for the widget route. Whichever of the backend and the client is updated first, the admin keeps working: the items lose their page until the client is updated, nothing breaks.

## Why

- **One place per item.** With 0120, the item had a page and a panel, reached from different links. With `show`, everything that links to the item goes to the same page, at the route the protocol reserved for it.
- **Declared where it belongs.** What the page of an item draws is about the resource, so the resource declares it, as it declares its list and its summary. The backend no longer needs a page with a param, a resolver, a parent and a fallback to say "the page of this resource's items".
- **Under the item, not under the dashboard.** `GET /resources/{resource}/{id}/widgets/{widget}` names the item in the path, so a backend finds and authorizes it with the code of `GET /resources/{resource}/{id}`, rather than resolving params. The client keys it under the item.
- **A `503` of its own.** A widget of a page about one item often reads a store outside the database. When that store fails, the item still exists: a `404` would hide the widget as if it didn't apply, and a `500` would draw an error on every widget. A `503` lets the page say once that the numbers are unavailable.
- **No "View" in rows.** The title of a row already opens the page: a second link to the same place, labelled differently, is noise ([0040](0040-row-links-and-open-mode.md) leaves `show` out with `"open": "edit"` for the same reason). In the form, "View" is the way to the page.
- **No list for the page.** The page reads one item: requiring the user to list the resource would refuse an item they can view, reached from a search or a `list` widget.

## Not decided here

- The preview of the panel ([0028](0028-item-panel.md)) on the page: a resource with a preview and a show page keeps the preview out until a project needs it.
- Choosing which fields the page shows (a list of names rather than `true` or `false`), or a layout for them.
- Widgets next to the form of an item, which stay in the roadmap's sidebars ([0084](0084-overviews.md)).

## Consequences

- **Protocol:** `"show"` is a value of `open`, and `Resource` has an optional `show` (`ResourceShow`: `widgets`, `period`, `fields`). The API has `GET /resources/{resource}/{id}/widgets/{widget}` and `GET /resources/{resource}/{id}/header` (`getItemHeaderKeys()`). `lintDefinition()` checks the widgets and the period of `show` as those of a dashboard page. The mock backend answers the widget route for the items of its example resource with a show page, and its header. The conformance kit checks that the widget route is a `404` for an item that doesn't exist and a widget that isn't declared, and warns when no widget of up to five items answers anything but a `404` (a backend without the route); it checks that the header has the keys the page needs (`item.header`). Its checks have `warnings`, which don't fail them. The JSON Schema and the OpenAPI document follow.
- **`@panneau/core`:** `getOpenMode()` returns `show`; `resolveList()` leaves `show` out of the actions of rows for such a resource.
- **`@panneau/data`:** `getItemWidgetData()` and `getItemHeader()` on the adapter (optional; the REST adapter has them), `useItemWidgetData()` and `useItemHeader()`, keyed under the item.
- **`@panneau/app`:** the show page, `getItemPath()`, the parents of the show route, the redirect of the form and the focus of a new route know `show`.
- **`laravel-panneau`** ([folkloreinc/laravel-panneau#406](https://github.com/folkloreinc/laravel-panneau/issues/406)): `Resource::show()`, `'show'` in the values of `open()`, the widget route under an item with its answers, the header route, and a way to find the item for them that is lighter than the full record.
- **Projects that use 0120 for an item's page** move its widgets and period to the `show` of the resource, set `"open": "show"`, and drop the page, its param and its resolver. Links to `{basePath}/pages/{page}/{id}` stop working with the page: redirect them, or keep the page until no link to it is left.
