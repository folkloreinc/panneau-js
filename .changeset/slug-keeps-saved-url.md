---
'@panneau/fields': patch
---

The slug of a saved item no longer follows its source: changing the title of a page kept regenerating its slug, and so its URL. A slug follows its source only when it was empty as the field showed (a new item); the button of the field still generates it on demand (#630).
