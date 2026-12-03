---
'@panneau/protocol': minor
'@panneau/forms': patch
'@panneau/fields': patch
'@panneau/core': patch
---

**Breaking:** `getPathSteps()` of `@panneau/protocol/runtime` is the one of the traversal of nested fields (decision 0122, #557). It takes the traversal's options, and the values when they are known: `getPathSteps(fields, path, { locales }, values?)`. It returns one step per segment of the path instead of one per field (`{ kind: 'field', name, field }`, `{ kind: 'locale', locale }`, `{ kind: 'index', index, type? }`, `{ kind: 'part', key }`), and `null` instead of `[]` for a path that names no field. With the values, a block gives the fields of its type; a path into a part of an `address` or of a `link` has steps; an index is no longer optional after a list.

`@panneau/forms` reads the locales to mark on the language switch and whether a form has a localized field through the traversal. Three fixes come with it, in the error summary of a form and in the messages of the rules:

- a field that two block types share is named, and its `min` and `max` worded, by the type of its block, not by the first type that has it. `formatError` of `createForm()` gets the values of the form as a third argument, and the function of `useFormatRuleFailure()` takes them;
- an error at a part of an `address` or of a `link` is named by its labels (`Venue › Postal code`) instead of its path (`venue.postalCode`);
- errors are listed in the order of the locales at any depth (`blocks.0.caption.fr` before `blocks.0.caption.en`), not only for a top-level field.
