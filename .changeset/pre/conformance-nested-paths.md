---
'@panneau/protocol': minor
---

`runConformance()` checks the paths of the errors of nested fields, with `writes` (decision 0122, #557): the new check `update.nested` sends a group, a block of each type of a repeater and each item of a localized repeater without a field they require, and expects a `422` with an error at the path of that field (`seo.description`, `blocks.1.body`, `asides.fr.0.text`). A resource without such a field skips it. Until now only the parts of a top-level `address` and `link` were checked.

`checkValues()` takes `blockTypeSets`, the shared block types of the definition, for repeaters whose `typeSet` isn't resolved into `types`. The mock backend passes its own: it now checks the blocks of a repeater that names a set.
