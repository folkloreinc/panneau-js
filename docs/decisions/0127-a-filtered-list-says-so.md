# 0127: A filtered list says so where it is read

- Status: accepted
- Date: 2026-12-08
- Changes: the filters of a list in the protocol, and the table of [0022](0022-lists-render-core-state.md)

## Context

A list remembers its filters: in the tab, to go back to it as it was left ([0102](0102-going-back-to-a-list-shows-it-as-it-was-left.md)), and in the browser, from one visit to the next ([0042](0042-list-view-columns-and-remembered-view.md)). A user who filtered the pages by a site yesterday opens the pages today and sees those of that site only. The filter shows in the toolbar and as a chip under it, but the user reads the rows, not the toolbar, and takes the list for the whole of it.

The sort of a list is said where it is read: the arrow in the header of the sorted column. A filter wasn't.

## Decision

- **A filter says which column it filters:** `"column"`, the id of a column of the list. Without it, the column with the id of the filter. A filter `site_id` on a column `sites` sets `"column": "sites"`; a filter `status` on a column `status` sets nothing.
- **The header of a filtered column has a funnel**, in the table, while the filter has a value. It always shows, as the arrow of the sorted column does, in the tones of what is selected. It is a button named after its filters, as their chips say them ("Filtered by Site: Québec"), with that name as its tooltip. It opens a menu with one item per filter, which clears it. A column that sorts keeps its button: the funnel is next to it.
- **A filtered list says "Filtered" where it has its count:** after the range of the pagination ("1–5 of 5 · Filtered"), with "Clear filters", which clears the filters and leaves the search. A list paged with cursors says it where the range would be; a list without a pagination, and the calendar, on a line under the items. It is there in every layout, and for every filter.
- **The search isn't a filter here:** the user who searches just typed it, in a field that still shows it.

## Why both

The funnel is next to the values the filter explains, but it only exists where there is a column to carry it: not for a filter on something the list doesn't show, not for a column the user hid, not in the cards, the gallery or the calendar. "Filtered" covers those, and says once that the count isn't the whole list.

## Not decided here

- **Opening the control of a filter from the header of its column**, to change its value there: the menu only clears it.
- **Filtering from a column that isn't filtered yet**, as a spreadsheet does.

## Consequences

- The protocol's `Filter` has `column`, in the JSON Schema and its types. It is additive in protocol version 1: a backend that doesn't send it marks the columns that have the id of a filter.
- `ListLayoutProps` of `@panneau/lists` has `getColumnFilters(column)`, the active filters of a column with what clears each. The table reads it; a layout of a plugin can.
- `Pagination` and `CursorPagination` have `note`, shown with the range of items.
- `@panneau/intl` has the messages `columnFiltered`, `filtered` and `clearActiveFilters` of lists.
