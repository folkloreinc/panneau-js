# 0130: Where an item is used, in a panel of its form

- Status: accepted
- Date: 2026-12-09
- Changes: the built-in panels of a form's sidebar ([0075](0075-panels-of-a-form-sidebar.md))

## Context

Before changing or deleting a person, a client, a category, an editor wants to know where it is used: which articles name the person, which events the category holds. Each site answered it its own way, or not at all.

The definition already says it. A list that can be filtered on the items of another resource has a `relation` filter whose `resource` is that resource, and `GET /resources/{resource}?filter[{id}]={item}` answers the items that use one, with their count.

## Decision

- **A built-in panel, `usages`,** for the sidebar of a form: `{ "type": "sidebar", "label": "Used in", "panel": "usages" }`. It is a name in the layout, not a key of the protocol.
- **Its sources come from the definition:** for every other resource the user can list (`abilities.viewAny`), each of its `relation` filters whose `resource` is the item's. `props.sources` keeps some of them, in its order: `articles`, or `articles:author_id` for one filter. A name that matches none is ignored.
- **It reads the lists the backend already has:** one request per source, `perPage=5`, filtered on the item, with `fields` set to the source's `itemTitle`. Nothing else is asked for.
- **Nothing is asked for until the panel shows:** not while it is collapsed, nor while the sidebar is collapsed before the form on a phone or before the layout has measured where it goes, nor in a create form. `useAsidePanelShown()` of `@panneau/ui` says whether the content of a panel shows. A layout can start it collapsed with `"collapsed": true`, and the browser remembers what the user chose.
- **Each source shows** its label, its count, links to its first five items (where their titles go, their forms by default), and "See all N" to its list filtered on the item when it has more. A source with no item shows nothing; "Not used anywhere" when none has any. A source that fails says so, with Retry, and the others show.
- **A source is usually a filter without a control** ([0129](0129-a-filter-without-a-control.md)): the list it links to says it is filtered, with a chip, without a picker in "More filters".

## Not decided here

- **The other places an item shows:** its panel next to the list, its page, and a warning before it is deleted.
- **Media,** which other items use through their fields rather than through filters.
- **A count in each row of a list,** or an endpoint for usages: both cost every list a query, which the panel only costs a form whose user opens it.

## Consequences

- `@panneau/app` registers the `usages` panel in the form page of a resource, next to `actions`, and in the panel over a page where a relation field edits its item ([0110](0110-related-items-are-created-and-edited-in-a-panel.md)), where its links open in a new tab, as the cards there do.
- `@panneau/ui` has `useAsidePanelShown()`.
- `@panneau/intl` has the `usages*` messages of the app, in English and French.
- A backend that applies its `relation` filters with an index answers one cheap query per source; one that scans a table pays it each time the panel opens.
