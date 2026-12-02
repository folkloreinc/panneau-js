---
'@panneau/core': patch
'@panneau/fields': patch
'@panneau/forms': patch
---

The server errors of a repeater's items now follow them when items are added, removed, moved or put back: they no longer stay on an index, on another item or on an item that was removed. The form has a new `moveErrors(base, mapping)` method, and the form's binding gives list fields an optional `onMoveItems` callback that `RepeaterField` calls.
