---
'@panneau/core': patch
---

New server errors no longer compare with a repeater order from an earlier `moveErrors()` that no change followed, which could drop them on the next change.
