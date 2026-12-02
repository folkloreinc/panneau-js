---
'@panneau/media': patch
---

The media picker no longer stays loading when it opens again, with a `stateKey`, after closing before a page arrived: the first page is asked for again, and "Load more" works again when the next page was pending.
