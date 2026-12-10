---
'@panneau/app': patch
'@panneau/lists': patch
---

The header of a `table` widget of a dashboard stays in view in a long table (`settings.maxRows`, decision 0128). It sticks under the top of the window (`--panneau-frame-top`, the app's bar on a phone) while the table scrolls with the page, on the background of the card, as the header of a list does. A table wider than its card, such as six columns on a phone, scrolls in its own box, as high as the window at most, where its header sticks while the rows scroll; the box still scrolls sideways. A table that fits on the screen looks as before, and a panel has nothing to set.
