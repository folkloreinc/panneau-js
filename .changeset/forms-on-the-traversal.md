---
'@panneau/protocol': minor
'@panneau/forms': patch
'@panneau/fields': patch
---

**Breaking:** `getPathSteps()` of `@panneau/protocol/runtime` is the one of the traversal of nested fields (decision 0122, #557). It takes the traversal's options, and the values when they are known: `getPathSteps(fields, path, { locales }, values?)`. It returns one step per segment of the path instead of one per field (`{ kind: 'field', name, field }`, `{ kind: 'locale', locale }`, `{ kind: 'index', index, type? }`, `{ kind: 'part', key }`), and `null` instead of `[]` for a path that names no field. With the values, a block gives the fields of its type; a path into a part of an `address` or of a `link` has steps; an index is no longer optional after a list.

`@panneau/forms` reads the locales to mark on the language switch and whether a form has a localized field through the traversal, and `describePath()` and `useFormatRuleFailure()` read the new steps: what they return doesn't change.
