---
'@panneau/data': patch
'@panneau/app': patch
'@panneau/codemods': patch
---

`useDefinition()` shares the app's query of the definition: in the app, it reads the inlined or loaded definition without a request of its own. `queryKeys.definition()` and `definitionQueryOptions()` take the current context as an optional argument, and `DataAdapterProvider` takes a `context` prop, which keys the definition. The codemods send `usePanneauResources` to `usePanneau().definition` of `@panneau/core` in the app.
