---
'@panneau/lists': patch
'@panneau/app': patch
---

Lists and dashboard widgets ask the server only for the fields they show (decision 0136). `getListFields()` and `useListFields()` take `itemStatus`, which the calendar shows on its events, and `inlineEdit`, so that a list asks for the fields that the `visibleWhen` of a column edited in place reads: without them, the calendar showed no status, and a cell whose condition reads a field without a column couldn't be edited. A condition on the whole item asks for every field. The list page passes both. The `list` widgets of dashboards ask for the title of the items and the field of their badge, and the `stat` widgets for the title only, unless the widget's `query` names its own `fields`.
