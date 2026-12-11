---
'@panneau/lists': patch
'@panneau/fields': patch
'@panneau/intl': patch
---

A `relation` filter of several items (`multiple`) in the toolbar of a list is one control on one line, as a `select` filter is: its label inside its box (`Editors: Ada Lovelace and Grace Hopper`), as high as the other controls, where it was a fieldset whose legend sat above the picker, two lines high. The picker sums up the chosen items, as a select of several options does, and lists them first among its results, marked "Selected": a press on one removes it. In "More filters" and in forms, nothing changes. `RelationField` takes `inline` for this, with `compact`, and `@panneau/intl` has the new message `panneau.fields.relationSelected`.
