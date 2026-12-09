---
'@panneau/app': patch
'@panneau/ui': patch
'@panneau/intl': patch
'@panneau/protocol': patch
'@panneau/media': patch
---

A built-in `usages` panel for the sidebar of a form (decision 0130): `{ "type": "sidebar", "label": "Used in", "panel": "usages" }` shows where the item is used. Its sources are the `relation` filters of the other resources that the user can list whose `resource` is the item's; `props.sources` keeps some of them, in order (`articles`, or `articles:author_id`), and ignores unknown names. Once the panel shows, it asks each source for five items filtered on the item, with their titles only, and shows the count, links to the items and "See all N" to the filtered list; a failed source says so with Retry while the others show. Collapsed, while the sidebar is collapsed before the form on a phone or not placed yet, and in a create form, it asks for nothing. It also shows in the panel over a page where a relation field edits its item, with its links in a new tab. `@panneau/ui` has `useAsidePanelShown()`, which says whether the content of an aside panel shows (`false` until an `AsideLayout` with `narrow="before"` knows where its aside goes), and `@panneau/intl` the `usages*` messages in English and French. A client older than this release renders the panel's children. The media picker leaves out the filters with `"control": false`.
