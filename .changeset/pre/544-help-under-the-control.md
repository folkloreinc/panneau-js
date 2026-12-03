---
'@panneau/ui': patch
'@panneau/fields': patch
'@panneau/media': patch
'@panneau/editor': patch
---

The help of a field that is one control goes under it, as for a simple control, even when it is drawn in a `Fieldset` (#544): localized fields, relations, files, images and media, links, durations, countries, locations, rich text and a select shown as checkboxes. Groups, repeaters, blocks and addresses keep their help under their label. `Fieldset` takes `descriptionPlacement: 'above' | 'below'` (`above` by default).
