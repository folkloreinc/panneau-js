# 0143: Extra fields on list cards

- Status: accepted
- Extends [0042](0042-list-view-columns-and-remembered-view.md) and [0140](0140-the-subtitle-of-items-wherever-they-are-named.md).

## Context

A row of cards takes the height of its longest item. With many columns or a long set of tags,
the next row is far away and comparing items is difficult.

## Decision

Cards keep the first column as the title and the optional subtitle under it. In a grid the title
reserves two lines. The summary has room for two short choices or relations, one boolean and
two labelled values. Empty values take no space. A group that would exceed the limit stays
together in the details. When the resource uses a publication flag and the item is live, the
publication date takes priority and stands in for the redundant positive flag.

A button on each card reveals the remaining fields in column order with their labels. Its name
includes the item and the number of additional fields. It works independently of selection and
navigation. Details mount on demand. Expanding one card leaves the others at their own height.

## Consequences

The list keeps the same selected columns and requests the same fields in both layouts.
The summary follows the column order within each group. No extra configuration is required.
A narrow card stacks labels over values. Its minimum width follows the density.
