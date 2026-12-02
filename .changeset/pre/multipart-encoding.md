---
'@panneau/data': patch
---

Multipart requests keep the structure of their values: arrays use indexed keys (`blocks[0][type]`), so an array of objects (blocks, multiple relations, localized values inside blocks) no longer splits into one item per key, and an empty array or object is sent as `''` instead of being dropped. Numbers still arrive as strings and booleans as `1` and `0`.
