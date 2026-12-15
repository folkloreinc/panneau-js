---
'@panneau/fields': patch
'@panneau/data': patch
'@panneau/app': patch
---

Relation fields, relation filters and the cards of related items ask the server only for the fields they show (decision 0136). `createRelationSource()` sends `fields` in its list queries, for its picker and to resolve ids: the resource's `itemTitle`, `itemSubtitle`, image and `itemStatus`. It asks for every field with a `getLabel` option, or for a resource that isn't in the definition. The items it gets with some of their fields go to a new `references` cache, never to `items`, which keeps whole items: a form that opens one of them doesn't show it partial. The app keeps them under the new `queryKeys.itemReference(resource, id)`, under the item's key, and asks again once the item is invalidated.
