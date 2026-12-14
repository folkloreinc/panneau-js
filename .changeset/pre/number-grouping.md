---
'@panneau/protocol': patch
'@panneau/fields': patch
'@panneau/lists': patch
---

A `number` field takes `settings.grouping: false` to write its value without a thousands separator, in the form and in lists: a year reads `2026`, not `2,026`. The protocol describes it in `NumberSettings`, which `validateDefinition()` checks.
