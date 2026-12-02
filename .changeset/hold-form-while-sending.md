---
'@panneau/core': patch
'@panneau/fields': patch
'@panneau/forms': patch
'@panneau/intl': patch
'@panneau/media': patch
---

A form no longer loses a media still being created, or a file still being uploaded. `form.hold(key)` tells the form that work is pending, and returns the function that releases it: a submit waits for the release, then sends the values as they are; a `reset()` before the release cancels it, and it gives `{ status: 'cancelled' }`. Fields get it as their `hold` prop from the form's binding (`useHold()` holds while a condition is true). `MediaField` holds while it creates a media and `FileField` while it uploads (a paused file counts: `useUploads()` returns `sending` until each file is sent or failed); meanwhile the footer says "Sending a file…" and leaving the page asks for confirmation.
