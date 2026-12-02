# 0118: Rule failures become messages in one place, in `fields`

- Status: accepted
- Date: 2026-12-02
- Issue: [#558](https://github.com/folkloreinc/panneau-js/issues/558)
- Part of: [#6](https://github.com/folkloreinc/panneau-js/issues/6)

## Context

Failed portable rules became messages twice. `@panneau/core` had English texts (`ruleMessages`) and `formatRuleFailure()`, the default `formatError` of `createForm()`. `useFormatRuleFailure()` of `@panneau/forms` mapped failures to message keys again, with react-intl. A test kept the English texts of both in sync, but the two mappings already differed: only `forms` said "characters" or "items" from the field, and formatted amounts of money.

`ListView` can't use `forms`, so for values edited in place it used core's English messages by default. A project that rendered `ListView` on its own showed English errors in French.

## Decision

- **`@panneau/core` has no UI text.** Without a `formatError`, a failure shows its own `message` or the name of its rule (`required`). `ruleMessages`, `formatRuleFailure()` and `RuleMessageValues` are gone.
- **`useFormatRuleFailure(fields)` of `@panneau/fields` is the one mapping** from a failure to a message of `@panneau/intl` (`panneau.forms.rule.*`), with the field at the path ("characters", "items", amounts in the field's currency). It moved there from `@panneau/forms`, because `fields` sits below both `forms` and `lists`.
- **`Form` and `ListView` use it by default.** `ListView` uses the fields of its columns, so its inline errors show in the language of the interface without a `formatError`.
- **`getPathSteps()`**, which finds the fields along a path, moved from `forms` to `@panneau/protocol/runtime`, where `fields` and `forms` can both use it.

## Consequences

- A headless form made with `createForm()` or `useForm()` shows rule names until it gets a `formatError`. The app passes `useFormatRuleFailure()` to its account form.
- A new rule adds its message to `formsMessages.rule` of `@panneau/intl` and its case to `useFormatRuleFailure()`, nowhere else.
