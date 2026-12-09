---
'@panneau/app': patch
'@panneau/ui': patch
'@panneau/intl': patch
'@panneau/protocol': patch
---

A built-in `usages` panel for the sidebar of a form (decision 0130): `{ "type": "sidebar", "label": "Used in", "panel": "usages" }` shows where the item is used. Its sources are the `relation` filters of the other resources that the user can list whose `resource` is the item's; `props.sources` keeps some of them, in order (`articles`, or `articles:author_id`), and ignores unknown names. Once the panel shows, it asks each source for five items filtered on the item, with their titles only, and shows the count, links to the items and "See all N" to the filtered list; a failed source says so with Retry while the others show. Collapsed, and in a create form, it asks for nothing. `@panneau/ui` has `useAsidePanelShown()`, which says whether the content of an aside panel shows, and `@panneau/intl` the `usages*` messages in English and French. A client older than this release renders the panel's children.
