---
'@panneau/forms': patch
'@panneau/fields': patch
---

A field type given to the `components` of a `FieldsProvider` now renders the same inside and outside forms. Forms used to put the built-in entries over those of a parent `FieldsProvider`, so `<FieldsProvider components={{ text: MyText }}>` changed the `text` fields outside forms only. Field entries now resolve in one order everywhere: the `components` of `Form`, then those of the closest `FieldsProvider` and of its parents, then the plugins, then `builtInFields`. A `FieldsProvider` that is given `builtInFields` now replaces the plugins' entries of the same types in forms: pass only your own entries, since `DefinitionField` falls back to the built-in ones.
