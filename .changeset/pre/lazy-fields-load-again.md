---
'@panneau/fields': patch
'@panneau/forms': patch
'@panneau/intl': patch
---

A field whose code loads on first use (address, phone, map, link…) can load it again after a failed load. `lazyFieldEntry` kept the failure for good, so the "Try again" of a form could never bring the field back; a failed load is now replaced the next time the field mounts, and throws a `FieldLoadError`. For it, a form says that the field couldn't be loaded, not that it can't be displayed, and offers to reload the page next to "Try again": a page opened before the files of the admin were replaced on the server can only get them by reloading.
