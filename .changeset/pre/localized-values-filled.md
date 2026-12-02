---
'@panneau/lists': patch
---

A localized value in a list counts a locale as filled as `isFilled()` of `@panneau/protocol/runtime` does (#559). A text with only spaces, an empty array or an empty object now falls through to the next locale, where only `null`, `undefined` and `''` did before.
