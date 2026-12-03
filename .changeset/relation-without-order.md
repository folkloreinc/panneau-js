---
'@panneau/fields': patch
---

A multiple relation whose order doesn't matter can be lighter: with the `sortable: false` setting (`RelationField`'s `sortable={false}`), its items are chips, each with its link, its "Edit" where the source edits items, and its "Remove", without a handle or a menu of moves. The picker, with "Create “…”", stays under them. Without the setting, a multiple relation shows cards that reorder, as before.
