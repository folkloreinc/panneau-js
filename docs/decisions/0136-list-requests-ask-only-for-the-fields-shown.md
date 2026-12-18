# 0136: List requests ask only for the fields they show

- Status: accepted, extended by [0140](0140-the-subtitle-of-items-wherever-they-are-named.md): lists also ask for the `itemSubtitle` of their resource, but in the calendar
- Date: 2026-12-15
- Extends: [0067](0067-relation-cards.md) (the cards of relation fields, and where their references come from)
- Part of: [#6](https://github.com/folkloreinc/panneau-js/issues/6)
- Changes: every list request of the clients (relation sources, list pages, dashboard widgets), and the caches of `createRelationSource()`

## Context

A relation field, a relation filter or the card of a related item only shows a reference to an item: its title, its subtitle, its image and its status ([0067](0067-relation-cards.md), [0103](0103-the-status-of-an-item.md)). Yet `createRelationSource()` asked for every field of the items it lists, for its picker (`q`) and to resolve ids (`filter[ids]`). On a real site, the form of an item loads the films of its picker with all their fields: 140 KB for 20 films, 1.27 s on the server. The same list with `fields=title` is 16 KB and 0.55 s; with `fields=title,poster`, 0.58 s.

The protocol already has the parameter: `fields=a,b` asks a list for the values of those fields only, and items still have their `id`, `version` and `abilities`, with the values of `itemTitle` and `itemImage` that a backend may add ([protocol](../protocol.md)). Lists use it for the fields they show (`getListFields()`, [0133](0133-items-that-are-not-live-in-lists.md)), and the `usages` panel for the titles of its items.

Other requests list items only to show a few of their values, and ask for all of them: the `list` and `stat` widgets of dashboards (a title and a badge, or only the total). And where lists do ask for some fields, they can miss one that they read: the status of the events of a calendar (`itemStatus`), or the fields that the `visibleWhen` of a column edited in place reads.

The source kept the items it resolved in the item queries of the app's query client, where a form also reads the whole item. An item with some of its fields can't go there: a form that opens it would show its other fields empty, and save them so.

## Decision

- **Every list request asks only for the fields its items show**, with `fields`: what is drawn, and what the code reads to decide how (a status, a condition, a link). It is the rule for every component that lists items, in `@panneau/*` and in projects: a new list, picker or widget computes its fields from the definition, as lists do for their columns. `id`, `version`, `abilities`, `type` and `siteUrl` come with every item, and need not be asked for.
- **It asks for every field when it can't tell** what will be read: a column or a layout that renders items itself, a label function, a resource that isn't in the definition. Too many fields is slower; too few is a bug.
- **Pickers ask for the fields of references.**
  `createRelationSource()` asks for the resource's `itemTitle`, `itemSubtitle`, image (`itemImage`, or `media` in a media library) and `itemStatus`, sorted, both when it searches and when it resolves ids. `abilities`, which `canEdit()` reads, come with every item.
  It asks for every field with a `getLabel` option, which can read any field, for a resource that isn't in the definition, or for a resource without any of those fields, whose references are their ids.
- **Partial items are never whole items.** The item queries (`queryKeys.item()`) hold whole items only, which forms read; a list keeps its partial items in its own query, keyed by its query with its `fields`, where a saved whole item can replace one. The relation source keeps them apart from whole items: in a new `references` cache, next to `items`. Whole items go to `items` as before: those that `create()` and `edit()` save, and those it got with every field. `resolve()`, `peek()`, `canEdit()` and `edited()` read a whole item first, then a partial one.
- **In the app**, partial items are under the item's query key, `queryKeys.itemReference(resource, id)` (`[…item key, 'reference']`), as `itemHeader` and `itemPreview` are: removing the item removes them, and once the item is invalidated (a save, an action) the source no longer reads them and asks again. A form reading `queryKeys.item()` never finds them.
- A backend that ignores `fields` gives whole items, which are only kept as references: nothing breaks, the requests are just as heavy as before.

## Consequences

- `@panneau/fields`: `createRelationSource()` sends `fields` in its list queries, and takes a `references` cache (`RelationItemCache`), which defaults to one of its own.
- `@panneau/data`: `queryKeys.itemReference(resource, id)`.
- `@panneau/app`: the app's relation source keeps partial items under `queryKeys.itemReference()`, never under `queryKeys.item()`.
- The list pages, and the `list` and `stat` widgets of dashboards, follow the rule in a pull request of their own: lists ask for the `itemStatus` of the calendar and the fields that the `visibleWhen` of their inline columns read; a `list` widget asks for the title and its badge, a `stat` for its title only, unless the widget's `query` names `fields`.
- No change to the protocol or to backends. A backend should give the values of the fields asked for, and a project with a `getLabel` that reads other fields keeps getting whole items.
- Not covered: the media picker shows and edits every field of a media in its details, from the items of its list, so it still asks for every field. The global search (`GET /search`) and the choices of a context already answer references, not items.
