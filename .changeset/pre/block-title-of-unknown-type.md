---
'@panneau/fields': patch
---

The title of a block whose `type` isn't one of the `types` of its repeater is no longer read with the `fields` of the repeater: such a block has no fields, in its title as in its body (decision 0122, #557). It only shows in a repeater that has both `types` and `fields`.
