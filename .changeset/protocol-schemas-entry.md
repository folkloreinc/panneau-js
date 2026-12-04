---
'@panneau/protocol': minor
'@panneau/data': patch
---

**Breaking:** the Zod schemas of `@panneau/protocol` move out of its main entry point, to `@panneau/protocol/schemas`, so that Zod's own types are no longer part of Panneau's public API (#554). The main entry point keeps the types (`Definition`, `Field`, `Item`…), `validateDefinition()`, `validateBootConfig()` and the other helpers.

- The schemas keep their names, and `@panneau/protocol/schemas` exports their types too: `import { Definition } from '@panneau/protocol/schemas'`, then `Definition.parse(body)` returns a `Definition`. Each schema is typed as a `z.ZodType` of its type: what it parses follows semver; how it is built with Zod (`.shape`, `.extend()`) doesn't.
- To upgrade, import the schemas you use as values (`Definition.parse()`, `Theme.safeParse()`) from `@panneau/protocol/schemas` instead of `@panneau/protocol`. Type imports don't change.
- `namedSchemas`, `createSchemaRegistry()`, `agentToolSchemas` and `widgetDataSchemas` are no longer exported. `AGENT_TOOLS` and `AGENT_MAX_PER_PAGE` stay in the main entry point.
