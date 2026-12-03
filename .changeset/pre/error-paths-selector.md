---
'@panneau/core': minor
'@panneau/forms': patch
---

`@panneau/core` exports `selectErrorPaths(state, path)`: the paths inside a path that have errors (`title.fr` for `title`), as the same array for the same errors. The binding of `@panneau/forms` uses it, and `getFieldParts()` of the protocol, in place of its own copies (decision 0122, #557).
