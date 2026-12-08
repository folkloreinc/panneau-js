# 0126: A badge for each status of an item

- Status: accepted
- Date: 2026-12-08
- Issue: [#659](https://github.com/folkloreinc/panneau-js/issues/659)
- Changes: the `select` with `multiple` of [0103](0103-the-status-of-an-item.md), which showed its first value

## Context

[0103](0103-the-status-of-an-item.md) shows the `itemStatus` of an item as a badge in relation pickers and cards, and a `select` with `multiple` as its first value. A resource can use such a field to say where its items belong, such as the sites of a page, with one tone per option, so that two items with the same title can be told apart. An item that belongs to two sites then shows the badge of the first one only, and reads as if it belonged to that one alone.

## Decision

- **A `select` with `multiple` shows a badge for each value**, in the order of the value, each in the tone of its option. A single value, or a list of one, shows one badge as before.
- **`RelationReference` keeps `status`**, the first state, and gets an optional **`statuses`**: all of them, only when there are several. Code that reads `status` keeps working and shows the first state, as before.
- **`ComboBox` items take `badges`**, in place of `badge`, for several badges. Assistive technologies read their labels with the description, separated by commas.

## Consequences

- `@panneau/fields`: `createRelationSource()` gives `statuses` for items with several values, and `toReferences()` keeps it. `RelationField` shows one badge per state in its picker and on its cards.
- `@panneau/ui`: `ComboBox` items have `badges`.
- A stored reference with a `status` and without `statuses` isn't completed by `resolve()`: it shows its one state until the source gives the item again.
