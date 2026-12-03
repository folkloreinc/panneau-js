---
'@panneau/core': patch
'@panneau/fields': patch
---

In development, the console says when two copies of `@panneau/core` or of `@panneau/fields` are loaded, with their versions: each copy has its own React context, so fields of one copy looked as if their plugin was missing (#629).
