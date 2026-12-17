---
'@panneau/ui': minor
'@panneau/app': patch
---

The `action` of a toast takes a link, `{ label, href }`, next to `{ label, onAction }`: "Reload the page", "Open my connections". It looks like the action button, goes through the app's router, and can be opened in a new tab. It closes the toast when it opens in the same tab; a link opened in a new tab (with a modifier key, or `external: true`, which opens it in a new tab without access to the admin, as `LinkButton` does) leaves the toast to its timer. A toast with a link stays as long as one with a button. The new `ToastAction` type names both. An app whose router is its own wraps `PanneauRoot` in its `RouterProvider`, since the toasts render in the root; the app's shell gives its router to the toasts itself.
