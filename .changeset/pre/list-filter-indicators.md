---
'@panneau/protocol': patch
'@panneau/intl': patch
'@panneau/lists': patch
---

A filtered list says so where it is read (decision 0127). In the table, the header of the column a filter filters has a funnel while the filter has a value, named after it ("Filtered by Site: Québec"), which opens a menu that clears it: the column with the id of the filter, or the one named by the new `"column"` of a filter. Next to the range of the pagination, or under the items of a list without one, the list says "Filtered", with "Clear filters", which leaves the search. `ListLayoutProps` has `getColumnFilters`, and `Pagination` and `CursorPagination` have `note`.
