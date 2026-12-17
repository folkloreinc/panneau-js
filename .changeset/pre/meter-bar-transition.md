---
'@panneau/ui': patch
---

The bar of a `Meter` moves to its new value with a short transition on its width, instead of jumping. Nothing moves on the first render, and `prefers-reduced-motion: reduce` turns the transition off.
