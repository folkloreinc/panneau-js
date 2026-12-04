# @panneau/protocol

The contract between Panneau frontends and backends: the definition format and the HTTP API, written as schemas, with the tools to check an implementation.

The protocol is explained in [`docs/protocol.md`](../../docs/protocol.md).

```ts
import {
    type Definition,
    checkValues,
    toSearchParams,
    validateDefinition,
} from '@panneau/protocol';
import { runConformance } from '@panneau/protocol/conformance';
import { createMockBackend } from '@panneau/protocol/mock';
import { DefinitionSchema } from '@panneau/protocol/schemas';
import { checkValues, evaluateCondition } from '@panneau/protocol/runtime';
```

**In the browser,** import the helpers from `@panneau/protocol/runtime`, and only types from `@panneau/protocol`. The main entry point loads zod and builds every schema, which bundlers can't drop (about 360 KB of source). `@panneau/core`, `fields`, `forms` and `lists` follow this rule, and ESLint enforces it in them.

| Export                                     | Content                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@panneau/protocol`                        | Types, `validateDefinition()`, `validateBootConfig()`, `lintDefinition()`, `checkValues()` (portable rules), `evaluateCondition()`, list query helpers, OpenAPI and JSON Schema generators                                                                                                                                              |
| `@panneau/protocol/runtime`                | The constants and the helpers that run in the browser, without zod: `checkValues()`, `checkRules()`, `evaluateCondition()`, `lintDefinition()`, `getValue()`, `isFilled()`, `isProblem()`, `toSearchParams()`, `fromSearchParams()`, `isFilterRange()`, `matchesFilterRange()`, `mergeThemes()`. The main entry point also exports them |
| `@panneau/protocol/schemas`                | The Zod schemas, named after their type: `DefinitionSchema`, `ItemSchema`… See [Schemas](#schemas)                                                                                                                                                                                                                                      |
| `@panneau/protocol/mock`                   | `createMockBackend()`: an in-memory backend for tests and development                                                                                                                                                                                                                                                                   |
| `@panneau/protocol/conformance`            | `runConformance()`: checks a live backend against the protocol                                                                                                                                                                                                                                                                          |
| `@panneau/protocol/definition.schema.json` | JSON Schema of the definition                                                                                                                                                                                                                                                                                                           |
| `@panneau/protocol/openapi.json`           | OpenAPI 3.1 document of the API                                                                                                                                                                                                                                                                                                         |
| `@panneau/protocol/boot.schema.json`       | JSON Schema of the boot config, which a server writes in the page of the app                                                                                                                                                                                                                                                            |
| `@panneau/protocol/theme.schema.json`      | JSON Schema of a theme of `@panneau/ui`, for themes written as JSON files                                                                                                                                                                                                                                                               |

## Schemas

The Zod schemas of the protocol are in `@panneau/protocol/schemas`, not in the main entry point. Each one is named after the type it parses, with `Schema` at the end, and typed as a `z.ZodType` of that type:

```ts
import type { Definition } from '@panneau/protocol';
import { DefinitionSchema } from '@panneau/protocol/schemas';

const definition: Definition = DefinitionSchema.parse(body);
```

What a schema accepts and returns follows the protocol version and Panneau's semver. How it is built with Zod doesn't: it is typed as `z.ZodType`, so `.shape`, `.extend()` and the other methods of an object schema aren't part of the API, and a minor version of Zod can't change Panneau's types. To check a definition or a boot config, prefer `validateDefinition()` and `validateBootConfig()`, which also check what the schemas can't.

## Changing the protocol

1. Change the schemas in `src/schemas` (and the rules, mock or conformance checks they affect), with tests.
2. Run `npm run build` in this package. It regenerates `schema/`, and a test fails if the files are out of date.
3. Update `docs/protocol.md`.
4. Within protocol version 1, changes are additive only: new optional properties, new endpoints, new rules (which older clients ignore).
