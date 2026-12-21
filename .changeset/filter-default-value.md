---
'@panneau/core': minor
'@panneau/lists': minor
'@panneau/protocol': patch
---

Lists open with the `default` of their filters applied: in the first request, the filter's control and its chip (decision 0144). The defaults apply to a query without filters or search: a URL or a remembered view with a filter or a search (a widget's link, "Show" after an action) opens as it says. The defaults alone aren't written to the URL, and filters the user adds keep them. Removing the value shows every item, kept in the URL as an empty value (`filter[id]=`) that isn't sent to the backend. `ListDefaults` has `filter`, the default values by filter id, which `createList()` reads from the filters of the resolved list and `List` from its `filters`. "All matching" selections and the calendar carry the defaults too.
