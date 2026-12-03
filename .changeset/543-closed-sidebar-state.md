---
'@panneau/forms': patch
'@panneau/ui': patch
---

On a narrow screen, the closed sidebar of a form has more weight (#543): its bar has the shadow of the aside's panels, as well as their surface, and a chevron. With a `publication` panel, the bar shows the state of the item with the panel's badges (Published, Draft, Scheduled, and Unsaved changes), then the titles of the other panels, muted, so the state reads without opening the sidebar. The publication badges are separated by a space for screen readers.
