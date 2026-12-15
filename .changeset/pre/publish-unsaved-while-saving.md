---
'@panneau/forms': patch
---

A form doesn't say "Unsaved changes" while it saves. Publish and Unpublish set the publication values just before the submit they start, so the form had changes during the request: the publication panel and the form's status said "Unsaved changes" until the response came back. The status of the form and the publication badge no longer count the values a submit is sending; what is typed meanwhile is unsaved once the submit ends.
