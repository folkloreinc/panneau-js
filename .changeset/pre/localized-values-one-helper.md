---
'@panneau/protocol': minor
'@panneau/intl': minor
'@panneau/fields': minor
'@panneau/lists': minor
'@panneau/core': patch
'@panneau/app': patch
'@panneau/ui': patch
'@panneau/forms': patch
---

Resolve localized values one way, and load Panneau's messages one way (#559).

- `@panneau/protocol/runtime` exports `getLanguage(locale)` (`fr` for `fr-CA`) and `getLocalizedValue(value, locale, filled?)`: the value in the locale, its language, then the first filled one. Lists, the repeater's item headers, link labels and credits use it. **Credits now fall back to the language of a regional locale:** in `fr-CA`, a role `{ en, fr }` shows its `fr` text, not whichever comes first.
- **Breaking:** `getLocalizedValue` is no longer exported by `@panneau/lists`: import it from `@panneau/protocol/runtime`.
- **Breaking:** `fieldsPlugin` and `listsPlugin` no longer have `locales`, so `loadMessages(registry, locale)` of `@panneau/core` no longer returns Panneau's catalog as plugin messages. `PanneauRoot` and `createPanneauApp()` already load Panneau's messages. An app with its own `IntlProvider` adds them to its messages with `loadPanneauMessages(locale)` of `@panneau/intl`, which loads only the language shown.
- `@panneau/intl` now depends on `@panneau/protocol`. The docs recommend `loadPanneauMessages()` for an app with its own `IntlProvider`, and say that `withPanneauMessages()`, `en`, `fr` and `panneauMessages` put every language in the app's bundle.
