---
'@panneau/app': patch
---

The header of a long `table` widget stays in view while the page scrolls, at every width: a copy of it, hidden from screen readers, sticks under `--panneau-frame-top` and scrolls sideways with the table, both ways. A table at rest looks as before, prints whole, and its wrapper can be scrolled from the keyboard when the table is wider than its card. The header's labels are in the page twice, for find in page and tests that look them up by text. The app's bar on a small screen now stays over what sticks under it (tables, lists, rich text toolbars). A custom shell sets `--panneau-frame-top` and gives its bar a `z-index` of 2 or more, with no `overflow: hidden | auto | scroll` around the dashboard.
