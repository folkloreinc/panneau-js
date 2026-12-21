---
'@panneau/core': patch
'@panneau/lists': patch
'@panneau/protocol': patch
---

Lists open with the `default` of their filters applied: in the first request, the filter's control and its chip (decision 0144). A value from the URL or the remembered view wins, and the default isn't written to the URL. Removing the value shows every item, kept in the URL as an empty value (`filter[id]=`) that isn't sent to the backend. `ListDefaults` has `filter`, the default values by filter id, which `createList()` reads from the filters of the resolved list and `List` from its `filters`. "All matching" selections and the calendar carry the defaults too.
