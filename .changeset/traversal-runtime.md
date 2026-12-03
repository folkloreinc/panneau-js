---
'@panneau/protocol': minor
---

`@panneau/protocol/runtime` exports one traversal of nested fields, with the steps and the paths of the server's (decision 0122, #557): `walkValues()` visits each value of each field, a localized field once per locale, then the fields of a group and of each item of a list, with the fields of its block type; `walkFields()` visits the fields without values, with `*` paths (`blocks.*.*.image`); `getFieldSets()`, `getFieldLevels()` and `getLocaleValues()` are its steps, and `getFieldParts()` gives the parts of an `address` and of a `link`. A shared fixture, `schema/traversal.json`, runs against it and against the traversal of laravel-panneau. Nothing uses it yet.
