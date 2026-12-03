# 0122: One traversal of nested fields

- Status: accepted (implemented by #617 to #623, released in 5.0.0-alpha.59)
- Date: 2026-12-02
- Issue: [#557](https://github.com/folkloreinc/panneau-js/issues/557), [folkloreinc/laravel-panneau#341](https://github.com/folkloreinc/laravel-panneau/issues/341)

The client half of decision 0034 of laravel-panneau, "One traversal of nested fields, on the server and on the client". That record holds the reasons and the server's contracts; this one says what the walk is in `@panneau/protocol` and what each package does with it.

## Context

A value that holds fields is walked in three steps: a localized field has one value per locale; a `group` or a compound field (decision [0065](0065-compound-field-types.md)) has `fields`; a `repeater` has items, each with the `fields` of the repeater or of the block type of the item. Each purpose writes that walk again, and the copies differ. Read on `v5.x` at `8db56e15`:

| Walk                                                                                                | What it does                                             | Where it differs                                                                                                            |
| --------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `protocol/src/rules.ts`: `checkFieldValue()`, `checkNested()`, `checkFields()`                      | The portable rules of each value                         | Checks the locales that are keys of the value, where the server checks the configured ones                                  |
| `protocol/src/paths.ts`: `getPathSteps()`                                                           | The fields along an error path, for labels and messages  | No values: a block is searched in every type. No steps for a path into a part (`venue.postalCode`)                          |
| `forms/src/localeMarks.ts`                                                                          | The locales with errors or a missing required value      | Reads `fields` before `types`; goes into a group that has no value                                                          |
| `forms/src/contentLocale.ts`                                                                        | Whether a form has a localized field                     |                                                                                                                             |
| `forms/src/FormView.tsx`: `orderErrors()`                                                           | The order of the error summary                           | Reads the locale as the second segment of a path, which only holds at the top                                               |
| `forms/src/FormBinding.tsx`: `NESTED_TYPES`, `selectInvalidPaths()`                                 | The paths in error inside a field that shows them itself | Its own list of the types with parts, and its own `startsWith`                                                              |
| `fields`: `RepeaterField`, `compound.tsx`                                                           | The block type of an item                                | The title of a block of an unknown type falls back to `fields`; its body has none                                           |
| `core/src/definition/form.ts`: `resolveFieldRules()`; `protocol`: `blockTypeSets.ts`, `validate.ts` | Rebuild or check a definition                            | They walk the definition (`fields`, `types`, `typeSet`), not values, and report paths into it (`fields.2.types.0.fields.1`) |

The mock backend never resolves `typeSet`, so it doesn't check the blocks of a repeater that names a set, and the conformance suite checks no error path below the top level.

## Decision

One walk, in `@panneau/protocol/runtime`, with the steps and the paths of the server's `Traversal`. The names match the PHP ones on purpose.

### The path grammar

The dot paths of validation errors, written in [`docs/protocol.md`](../protocol.md#paths): field, then its locale when it is localized, then the index when its value is a list, then the child field. A _part_ is a key of a value that isn't a field (the `city` of an address, the `label` of a link): it belongs to the leaf, and the walk stops there.

### The functions

```ts
interface TraversalOptions {
    /** The locales of the panel. */
    locales: readonly string[];
    /** The shared block types, for a definition whose `typeSet` isn't resolved into `types`. */
    blockTypeSets?: Readonly<Record<string, readonly BlockType[]>>;
}

/** Visits each value of each field, depth first. */
function walkValues(
    fields: readonly Field[],
    values: Record<string, unknown>,
    visitor: ValuesVisitor,
    options: TraversalOptions,
    prefix?: string,
): void;

/** Visits every field of the tree without values, with `*` paths. */
function walkFields(
    fields: readonly Field[],
    visit: (field: Field, path: string) => void,
    options: TraversalOptions,
    prefix?: string,
): void;

/** The steps from the fields to a path, one per segment. Null when the path names no field. */
function getPathSteps(
    fields: readonly Field[],
    path: string,
    options: TraversalOptions,
    values?: Record<string, unknown>,
): PathStep[] | null;

/** The parts of a leaf value that have their own paths: those of `address` and `link`. Null: none. */
function getFieldParts(field: Field): readonly string[] | null;
```

- **A module without zod**, as the runtime entry point requires.
- **Its steps stay inside the module**: `getFieldSets()` (every set of fields a field can hold: the `fields` of a group, of a list, or of each block type), `getFieldLevels()` (the levels of one value, with the fields of the type of each block) and `getLocaleValues()` (the locale rule). They are the server's `fieldSets()`, `levels()` and `localeValues()`, which a container field of a plugin implements there. On the client a container is described by its definition (`fields`, `multiple`, `types`), so nothing outside the walk calls them, and they aren't exported.
- **`types` win over `fields`**, and **a block whose `type` isn't one of the types has no fields**, as `Repeater` answers on the server.
- **The locale rule** is the server's. Writing: the configured locales, each visited whether the value has it or not; without configured locales, the keys of the value. Reading: every key of an object that is empty or has a configured locale among its keys; any other value once, without a locale.
- **A visitor** has `enter(node)`, which returns `false` not to go in, `fieldsOf(level, parent)` to choose the fields of a level (visible, editable), and `localized(node)`, called once before the locales of a localized field, as `Visitor::localized()` on the server. `writes` picks the locale rule, and `absent` visits a group that has no value, as a level without values. It has no `leave()` and a node has no `depth`: nothing on the client rebuilds a value.
- **A shared fixture**, `traversal.json`, written with the server's traversal: fields, values, the visits expected in both modes, the paths of `walkFields()` and path lookups. The tests of `@panneau/protocol` and the PHP tests of laravel-panneau run the same file.

### What each walk becomes

| Walk                                   | Becomes                                                                                                             |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `rules.ts`                             | A visitor of `walkValues()`; `checkFields()`' filter is its `fieldsOf()`. `checkValues()` keeps its signature       |
| `paths.ts`                             | Removed: the walk's `getPathSteps()` takes its name in the runtime, with one step per segment                       |
| `localeMarks.ts`                       | A visitor of `walkValues()` that stops at localized fields                                                          |
| `contentLocale.ts`                     | `walkFields()`                                                                                                      |
| `NESTED_TYPES`, `selectInvalidPaths()` | `getFieldParts(field) !== null`, and `selectErrorPaths(state, path)` in `@panneau/core`, on `isPathWithin()`        |
| Conformance                            | Checks the error paths of a group, of a block of each type and of a localized repeater; the mock resolves `typeSet` |

Left alone:

- **The definition walks** (`resolveFieldRules()`, `resolveBlockTypeSets()`, `checkFieldSettings()`): they rebuild a definition or report paths into it, which a walk of values doesn't have. They are the client's walk 8 of decision 0034.
- **`RepeaterField` and `compound.tsx`**: they look up the block type of an item for its label, its icon and its `itemTitle`, which a level doesn't carry, and `RepeaterField` takes `fields` and `types` as props, without a definition (rule 2 of `AGENTS.md`). `compound.tsx` passes `field.fields` on: it doesn't walk.
- **`useRenderValue`, `ItemPanel`, `ItemDetails`**: they summarize a value or lay out the fields of a group, by design (decision 0065).
- **`InlineCell`, `conformance/writes.ts`**: one comparison of two paths.
- **`getDefaultValues()`**: the defaults of the fields of a group are a visible change, with its own pull request.

### What a user sees

Moving a walk onto the traversal changes nothing by itself. Five fixes come with it, where the copies disagreed. Each is named in the changelog and in the pull request that makes it:

- **`checkValues()` checks the configured locales**, as the server does, when it is given `locales`. A locale that a value still has and the panel no longer does (`title.de`) was checked by the client and dropped by the server: its failure could not be fixed in the form.
- **A field that two block types share is the one of its block.** The error summary and the messages of the rules read the steps of a path with the values of the form: `formatError` gets them as a third argument. Without values, the first type that has the field is kept.
- **A part has a label.** An error at `venue.postalCode` is named `Venue › Postal code` in the summary, from the labels of the inputs of the address and of the link.
- **`orderErrors()` reads the locale where it is**, at any depth: `blocks.0.caption.fr` comes before `blocks.0.caption.en` when French is the first locale.
- **The title of a block of an unknown type** is no longer read with the `fields` of the repeater, in `RepeaterFieldEntry`: such a block has no fields, in its title as in its body.

Two places where the old walks and the traversal only disagree on a malformed definition or value keep the traversal's answer: a repeater with both `fields` and `types` (the marks of the language switch read `fields` first), and an item of a list that isn't an object.

## Consequences

- A new purpose (a diff of values, a search in a form) is a visitor, not a seventh walk.
- A compound field of a plugin is walked like a group or a repeater everywhere, from its `fields` and `multiple`.
- `getPathSteps()` changes its shape in `@panneau/protocol/runtime`: one step per segment (`field`, `locale`, `index`, `part`) instead of one per field, and `null` instead of `[]` for an unknown path.
- The same fixture runs on both sides: a path that one side produces and the other doesn't read fails a test.

## Alternatives rejected

- **Folding the definition walks into `walkFields()`.** It gives the paths of values (`blocks.*.caption`); a validation issue needs the place in the definition (`resources.0.fields.2.types.1.fields.0`).
- **A visitor with `leave()` and rebuilt values**, as on the server. Nothing on the client rebuilds a value from its levels today.
- **Generating one side from the other.** The walk is about a hundred lines; a shared fixture costs less and tests what matters, the paths.
