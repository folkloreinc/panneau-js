---
'@panneau/app': patch
---

The header of a `table` widget of a dashboard stays in view while a long table (`settings.maxRows`, decision 0128) scrolls with the page, at every width and widget span. Once the header goes under the top of the window, a copy of it, hidden from screen readers, sticks under `--panneau-frame-top` (the app's bar on a phone), on the background of the card, and follows the table when it scrolls sideways: on a phone, the six columns of a wide table keep their titles while the page scrolls, without a scroll box of their own. A table at rest is drawn as before. A table wider than its card can be scrolled sideways from the keyboard: its wrapper is then a focusable group named after the widget. Printed, the table is whole, without the copy. The app's bar on a small screen stays over what sticks under it, such as the header of a table or the selection bar of a list. A panel has nothing to set.
