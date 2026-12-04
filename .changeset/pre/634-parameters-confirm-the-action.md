---
'@panneau/core': patch
'@panneau/lists': patch
'@panneau/actions': patch
---

An action with both `confirm` and parameters asks for its parameters first (#634). Lists and the header of an item no longer confirm a `server` action that has `fields` (`asksConfirmation()` gives `false`): the dialog of its parameters is its confirmation, headed by the `title` and `message` of its `confirm` (ICU messages with `{count}` and `{action}`), with its `confirmLabel` and `cancelLabel` on its buttons. A selection with items that don't allow the action still says so first.
