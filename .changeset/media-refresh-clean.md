---
'@panneau/media': patch
---

A media field no longer makes its form dirty when it reads a processing media again: what it learns (the media ready, its thumbnail) is shown on the card but not written into the value, so Save stays disabled and leaving asks nothing when the user changed nothing.
