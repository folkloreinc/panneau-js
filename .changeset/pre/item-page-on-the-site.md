---
'@panneau/protocol': patch
'@panneau/core': patch
'@panneau/lists': patch
'@panneau/intl': patch
---

An item can give the URL of its page on the site, `siteUrl`, and the app shows a built-in "View on site" action (`visit`) on the items that have one, in their row and in their header, which opens the page in a new tab (decision 0131). The definition declares nothing; a declared action with the id `visit` changes its label, icon or placement. The protocol has `SITE_URL_KEY`, `VISIT_ACTION` and `getSiteUrl()`, `lintDefinition()` reserves the field name `siteUrl`, and the mock backend keeps the `siteUrl` of its items.
