---
'@panneau/protocol': patch
'@panneau/lists': patch
'@panneau/fields': patch
'@panneau/app': patch
---

The results of "Go to…" and the cards of relation fields show the image of items whose `itemImage` names a localized field (an image per locale), as lists already did: the image of the interface's locale in "Go to…", or else of the first locale that has one. The cards of relations, which don't know the locale of the interface, take the first locale that has one.

- `@panneau/protocol`: `getItemImageValue(value, locale?)`, in `@panneau/protocol/runtime`, gives the image of an `itemImage` value to read with `getImageUrl()`: the value itself, or for a localized field the image of the locale, else of the first locale that has one.
- `@panneau/lists`: `ListView` uses it in place of its own helper.
