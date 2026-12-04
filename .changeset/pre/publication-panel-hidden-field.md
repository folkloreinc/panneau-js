---
'@panneau/core': patch
---

A `publication` panel leaves out of the form only the field that its Publish button sets: `published` when the form has it, or else the status when it has the published option. With `published`, the status field is appended again, and a panel without a button no longer hides its `published` or `status` field.
