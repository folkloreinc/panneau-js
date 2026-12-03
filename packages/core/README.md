# @panneau/core

The engine of Panneau: plugin registry, definition to forms and lists, form and list state, with React hooks. It renders no UI, and only relies on [`@panneau/protocol`](../protocol): data comes from the caller, or from [`@panneau/data`](../data).

```tsx
import { getItemValues, resolveForm, useForm, useResource } from '@panneau/core';

function EditPage({ item, onSave }) {
    const { resource } = useResource('pages');
    const { fields, layout } = resolveForm(resource, { mode: 'update' });
    const { form, values, errors, status, conflict } = useForm({
        fields,
        values: getItemValues(
            item,
            fields.map((field) => field.name),
        ),
        version: item.version,
        locales: ['fr', 'en'],
        onSubmit: (values, { version, changes }) => onSave(changes, version),
    });
    // Render `layout` with fields from the plugins; `form.setValue('title.fr', …)` on change.
}
```

| Export          | Content                                                      |
| --------------- | ------------------------------------------------------------ |
| `@panneau/core` | Plugins, definition engine, form and list state, React hooks |

## Plugins

`definePlugin()` declares what a plugin adds, keyed by the names the definition uses: entries of the kinds of `PluginKinds` (`fields`, `displays`, `filters`, `listLayouts`, `actions`, `components`, `panels`, `pages`, `widgets`, `previews`), and `commands`, `locales` and `themes`. Its id is `{vendor}.{name}` (`folklore.pages`). Each package declares the kinds it renders, by augmenting `PluginKinds`, so the entries are typed by their props ([decision 0097](../../docs/decisions/0097-one-way-to-resolve-plugin-entries.md)). [Extending Panneau](../../docs/extending.md) describes every kind.

`resolveEntry(registry, kind, type, { builtIn, overrides })` and `getEntries()`, or `useEntry()` and `useEntries()` in components, read a kind in one order: the built-ins, then the plugins, then the overrides of the component that renders it. A type that nothing gives is `undefined`, with a warning in development. A widget gets `WidgetProps`, a page `PageProps`, a preview `PreviewProps`.

`resolveTheme(definition.theme, registry.themes)` returns the theme of the admin: the themes of plugins that the definition's theme `extends`, by id, then its own tokens, tones and variants. `Theme` is the theme of `@panneau/ui` as plain data, the `Theme` schema of `@panneau/protocol`.

`PanneauProvider` takes plugins, the definition and a router. Nested providers add their plugins to those of their parent, and later plugins override earlier ones, so a project can replace a built-in field. `usePlugins()` returns the merged registry, and `loadMessages(registry, locale)` the merged messages of a locale.

## Definition engine

- **`resolveForm(resource, { mode, type })`**: the fields of the form and its layout. Field nodes that name unknown fields are dropped, and fields that no node references are appended at the end. `notInForm` fields are dropped, even when the layout names them. `create` drops `updateOnly` fields; `update` makes `createOnly` fields read-only. `type` adds the fields of an item type. A field inside layout nodes with `visibleWhen` gets their conditions in its own, so that forms neither show nor validate it in a hidden tab or section ([decision 0098](../../docs/decisions/0098-hidden-layout-nodes-hide-their-fields.md)). `resolveFields(fields, layout, { mode })` does the same from fields and a layout.
- **`resolveList(resource)`**: columns (label, display and sortability from their field), filters, sorts, default sort, layouts, page size, and the actions the user can run, by placement. Without columns, the list shows the item title and the next fields.
- **Abilities:** `can(abilities, 'create')`, `isActionAllowedOn(action, item)`, `partitionByAction(action, items)`. Without abilities, everything is allowed and the backend decides; with abilities, only what is `true`.
- **`useResource(id)`** resolves a resource of the provider's definition.

## Forms

`createForm(options)`, or `useForm(options)` in a component, manages:

- **Values**, nested and localized, set by dot path (`form.setValue('title.fr', 'Accueil')`), and whether they changed (`dirty`).
- **Client validation** with the portable rules (`checkValues()`): errors of a field show once it was blurred (`form.blur(path)`), and every error shows after a submit. `@panneau/core` has no UI text: without `formatError`, an error is the rule's own `message` or its name (`required`). `useFormatRuleFailure()` of `@panneau/fields` translates them, and `Form` of `@panneau/forms` uses it.
- **Server errors**, by dot path, from a `422`. They go away when their value changes. When the items of a list are added, removed or moved, `form.moveErrors(base, mapping)` moves the errors of each item with it (`mapping` gives the new index of each old index, or `null` for an item removed): the form's binding gives repeaters an `onMoveItems` callback that calls it.
- **Visibility:** `selectVisible(state, field)` evaluates `visibleWhen`. Hidden fields are not validated.
- **Submit:** `onSubmit(values, { version, changes, mode })`. When it returns an item, the form continues from it, with its new version. When it throws an error that carries problem details (the errors of `@panneau/data` do), a `412` puts the form in the `conflict` status with the current item. `form.resolveConflict('reload')` takes their version; `'overwrite'` submits the local changes again over it.

Values live in a `FormStore`. The default one is local; a shared store (Yjs) can replace it without changing the fields. `useFormField(form, path)` gives the props of a controlled field.

### Reading the state in components

Components read the state with pure selectors. `useFormSelector(form, select)` subscribes a component to a slice of the state: it renders again when that slice changes, not on every keystroke. What `useForm()` returns, or `useSyncExternalStore(form.subscribe, form.getState)`, is the whole state, which changes on every keystroke. The selectors:

| Selector                                   | Returns                                                                                             |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `selectValue(state, path)`                 | The value at a dot path                                                                             |
| `selectErrors(state, path, { nested })`    | The errors at a path, and with `nested` those of the paths inside it (`title.fr` for `title`)       |
| `selectErrorPaths(state, path)`            | The paths inside a path that have errors (`title.fr` for `title`), for a field that shows them      |
| `selectErrorCount(state, paths)`           | The number of paths with errors within some paths, for counts on tabs and sections                  |
| `selectVisible(state, target, parentPath)` | Whether a field or layout node is visible; conditions of nested fields are relative to `parentPath` |

```tsx
function TitleField({ form }: { form: Form }) {
    const errors = useFormSelector(form, (state) => selectErrors(state, 'title', { nested: true }));
    // …
}
```

A slice must be the same value for the same state: a primitive, or what the selectors return. `selectValue()` returns the value as stored, and `selectErrors()` the same array while the errors stay the same (an empty one is always the same). A new object or array on every call renders the component again and again.

The form's methods that read the state (`form.getValue()`, `form.getErrors()`, `form.countErrors()`, `form.isVisible()`) are **not React APIs**: the React Compiler memoizes calls by their arguments, and these arguments don't change when the state does, so the results go stale (the error of a field doesn't show after a blur). Use them outside of components: in event handlers, effects, tests or plain scripts.

## Lists

`createList(options)`, or `useList(options)`, manages:

- **The query**: page, page size, sort, filters and search, with the list's defaults. Changing filters, search, sort or page size goes back to the first page.
- **The view**: the layout (`setLayout()`), the columns shown, in their order (`setColumns()`, `resetColumns()`), and the month of a calendar (`setMonth()`). It isn't sent to the backend. In the `calendar` layout of a list with a calendar, the query is the month's: its `date-range` filter set to the days around the month (`getCalendarRange()`), without a page ([0044](../../docs/decisions/0044-gallery-and-calendar.md)).
- **The selection**: some ids, kept across pages, or every item matching the query except some (`selectAllMatching()`). `getSelection()` returns the protocol's `Selection` for an action. Changing filters or search clears it.
- **URL sync** through a `Router`: `getSearch()`, `setSearch()` and `subscribe()`. Only values that differ from the defaults are written, next to the other parameters. `createHistoryRouter()` uses `window.history`; `createMemoryRouter()` keeps it in memory. `useList()` uses the provider's router unless given one, or `router: null`. The view is in the URL too (`layout`, `columns`).
- **The remembered view**, with `remember: { key }`: the filters, sort, page size, layout and columns the user last chose, in `localStorage` (`createStorageViewStore()`) or another `ListViewStore`. A list that opens without any of its parameters in the URL shows it, and writes it to the URL; a URL with some opens as it is ([0042](../../docs/decisions/0042-list-view-columns-and-remembered-view.md)).

The package layout, scripts and API reports are explained in [`docs/packages.md`](../../docs/packages.md).
