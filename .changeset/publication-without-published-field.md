---
'@panneau/core': patch
'@panneau/forms': patch
---

A `publication` panel can leave its `published` (or `status`) field out of its list: the form no longer appends that field to the main column, where it would repeat what the Publish button does. Its value is still submitted, and the button still sets it. A layout without a `publication` panel appends the field as before.
