---
'@panneau/protocol': minor
'@panneau/data': patch
---

**Breaking:** the Zod schemas of `@panneau/protocol` move out of its main entry point, to `@panneau/protocol/schemas`, so that Zod's own types are no longer part of Panneau's public API (#554). The main entry point keeps the types (`Definition`, `Field`, `Item`…), `validateDefinition()`, `validateBootConfig()` and the other helpers.

- Each schema is named after its type, with `Schema` at the end, and typed as a `z.ZodType` of that type: `import { DefinitionSchema } from '@panneau/protocol/schemas'`, then `DefinitionSchema.parse(body)` returns a `Definition`. What a schema parses follows semver; how it is built with Zod (`.shape`, `.extend()`) doesn't.
- To upgrade, replace a value import of a schema from `@panneau/protocol`, as `import { Definition } from '@panneau/protocol'` used in `Definition.parse()`, with its `…Schema` from `@panneau/protocol/schemas`. Type imports don't change.
- `namedSchemas`, `createSchemaRegistry()`, `agentToolSchemas` and `widgetDataSchemas` are no longer exported. `AGENT_TOOLS` and `AGENT_MAX_PER_PAGE` stay in the main entry point.
