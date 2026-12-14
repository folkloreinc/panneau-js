---
'@panneau/protocol': patch
---

The mock backend applies a `relation` filter to values that are references: `filter[venue]=1` keeps the items whose `venue` is `{ "id": "1", … }`, or a list that holds it, as well as those whose value is `1`. The `usages` panel and the relation filters of a list now count the right items on the mock.
