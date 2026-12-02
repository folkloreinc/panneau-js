---
'@panneau/protocol': patch
'@panneau/fields': patch
'@panneau/forms': patch
---

The `required` rule of a localized field can name its locales: `{ "rule": "required", "locales": ["fr"] }`, as laravel-panneau's `requiredLocales()` sends it. The other locales are optional: `checkValues()` doesn't require them, their inputs have no required mark, the language switch doesn't mark them as missing, and an empty one is a translation to add. Without `locales`, every locale is required, as before. New: `getRequiredLocales(rule)` in `@panneau/protocol/runtime`, `isRequired(field, locale)` in `@panneau/fields`, and the `requiredLocales` prop of `LocalizedField`.
