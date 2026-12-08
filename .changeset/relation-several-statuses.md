---
'@panneau/fields': patch
'@panneau/ui': patch
---

Relation pickers and cards show a badge for each status of an item whose `itemStatus` has several values, each in the tone of its option (#659, decision 0126). They showed the first value only, so an item that belonged to two sites read as if it belonged to the first one alone. `RelationReference` keeps `status`, its first state, and gets `statuses` when there are several. `ComboBox` items take `badges`, for several badges in place of `badge`.
