---
'@panneau/fields': patch
---

A multiple relation whose order doesn't matter can say so: with the `sortable: false` setting (`RelationField`'s `sortable={false}`), its cards have no handle and no menu of moves. They keep their link, their "Edit" and their "Remove", and look like those of an ordered relation. Without the setting, a multiple relation reorders, as before.
