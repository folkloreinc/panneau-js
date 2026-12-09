# 0129: A filter without a control

- Status: accepted
- Date: 2026-12-09
- Changes: the filters of a list in the protocol

## Context

Some filters of a list are reached by links, not chosen in its toolbar: the articles of an author, from the author's form, or the items that use another one. Each is a `relation` filter on another resource. As controls, they crowd "More filters" with pickers that nobody opens from the list, and a backend can't declare them without showing them.

Every list already has a filter that works this way: `filter[ids]` ([0069](0069-show-the-items-an-action-changed.md)) has no control, is set by a link, and shows as a chip.

## Decision

- **A filter says it has no control:** `"control": false`. It shows neither in the toolbar nor behind "More filters", nor in the sheet of a narrow list. Without it, a filter has its control, as before.
- **Its value works as any other:** from the URL or a link, it filters the list, shows as a chip that removes it, counts in "Filtered" ([0127](0127-a-filtered-list-says-so.md)) and marks the header of its column. A `relation` filter without a control still asks the relation source for the labels of its ids, for its chip.
- **It isn't counted** on "More filters" or "Filters": those count the controls behind them.

## Consequences

- The protocol's `Filter` has `control`, in the JSON Schema and its types. It is additive in protocol version 1: a client that doesn't know it shows the control, as it did.
- `@panneau/lists` draws no control for such a filter, and no toolbar for a list whose only filters have none.
