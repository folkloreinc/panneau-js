---
'@panneau/protocol': patch
---

`checkValues()` walks nested fields with `walkValues()` instead of its own walk (decision 0122, #557). Its signature and its failures don't change.
