---
'@panneau/core': minor
'@panneau/fields': minor
'@panneau/forms': minor
'@panneau/lists': minor
'@panneau/protocol': minor
'@panneau/app': patch
---

Failed rules become messages in one place, translated (#558, decision 0118).

- **`ListView` translates the messages of the rules** that a value edited in place fails, without a `formatError`. It uses the fields of its columns.
- **Breaking:** `useFormatRuleFailure()` moved from `@panneau/forms` to `@panneau/fields`. Import it from there.
- **Breaking:** `@panneau/core` has no UI text. `ruleMessages`, `formatRuleFailure()` and `RuleMessageValues` are gone. Without a `formatError`, `createForm()` and `useForm()` show a failure's own `message` or the name of its rule (`required`). Pass `useFormatRuleFailure(fields)` of `@panneau/fields` for translated messages, as `Form` of `@panneau/forms` does.
- `@panneau/protocol/runtime` exports `getPathSteps(fields, path)`: the fields along a dot path, with the locale or the item index of each step.
- The account page of `@panneau/app` shows its errors in the language of the interface.
