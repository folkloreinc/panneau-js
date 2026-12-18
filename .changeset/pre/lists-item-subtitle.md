---
'@panneau/lists': minor
'@panneau/app': minor
'@panneau/fields': minor
'@panneau/ui': minor
'@panneau/protocol': minor
---

Lists show the `itemSubtitle` of items under their title (decision 0140): in the table, the cards and the gallery, on one line, smaller and muted. A long subtitle widens the column of titles up to 24rem, then is cut with an ellipsis, its whole text in its tooltip: it never pushes the other columns out of the list. An empty value shows nothing. `ListView` takes `itemSubtitle`, and gives layouts `getItemSubtitle(item)`; `getListFields()` and `useListFields()` take `itemSubtitle`, so that lists ask for its field (not in the calendar). The list of a resource in the app passes its `itemSubtitle`, and a `list` widget on a resource shows it as the description of each item. The cards of related items, the results of "Go to…" and the descriptions that `list` widgets cut on one line give their whole text as a tooltip. A resource whose title is a number or a code (an order, an invoice) should declare a subtitle that says who or what the item is for.
