---
'@panneau/app': patch
---

A `table` widget draws the help of a number after it, on its line, in an element of its own (`panneau-dashboard-cell-help`): smaller (`--panneau-font-size-xs`), in the tone of the number when it has one, as in the alert column of a combined table, and muted (`--panneau-color-text-muted`) without one. The number keeps its size and its tone. A screen reader still reads the number, a space, then its help. The order "number, then help" no longer comes from the message `panneau.app.widgetAlert` in a table; `SeriesWidget` still uses it.
