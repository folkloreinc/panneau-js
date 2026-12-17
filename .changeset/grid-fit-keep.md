---
'@panneau/ui': patch
---

`Grid` takes a `fit` prop next to `minItemWidth`: `stretch` (the default, as before) grows the cells to fill the row when there are few of them, and `keep` leaves the empty columns, so a cell has the same width whatever the number of cells.
