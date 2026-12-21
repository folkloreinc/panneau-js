# @panneau/data

## 5.0.0-alpha.88

### Patch Changes

- Updated dependencies [cc1a224]
- Updated dependencies [61f306a]
  - @panneau/protocol@5.0.0-alpha.88

## 5.0.0-alpha.87

### Patch Changes

- @panneau/protocol@5.0.0-alpha.87

## 5.0.0-alpha.86

### Patch Changes

- Updated dependencies [fe5da0d]
  - @panneau/protocol@5.0.0-alpha.86

## 5.0.0-alpha.85

### Patch Changes

- @panneau/protocol@5.0.0-alpha.85

## 5.0.0-alpha.84

### Patch Changes

- @panneau/protocol@5.0.0-alpha.84

## 5.0.0-alpha.83

### Patch Changes

- @panneau/protocol@5.0.0-alpha.83

## 5.0.0-alpha.82

### Patch Changes

- @panneau/protocol@5.0.0-alpha.82

## 5.0.0-alpha.81

### Patch Changes

- @panneau/protocol@5.0.0-alpha.81

## 5.0.0-alpha.80

### Patch Changes

- @panneau/protocol@5.0.0-alpha.80

## 5.0.0-alpha.79

### Patch Changes

- Updated dependencies [09b3809]
  - @panneau/protocol@5.0.0-alpha.79

## 5.0.0-alpha.78

### Patch Changes

- 70fa710: Relation fields, relation filters and the cards of related items ask the server only for the fields they show (decision 0136). `createRelationSource()` sends `fields` in its list queries, for its picker and to resolve ids: the resource's `itemTitle`, `itemSubtitle`, image and `itemStatus`. It asks for every field with a `getLabel` option, or for a resource that isn't in the definition. The items it gets with some of their fields go to a new `references` cache, never to `items`, which keeps whole items: a form that opens one of them doesn't show it partial. The app keeps them under the new `queryKeys.itemReference(resource, id)`, under the item's key, and asks again once the item is invalidated.
- @panneau/protocol@5.0.0-alpha.78

## 5.0.0-alpha.77

### Patch Changes

- @panneau/protocol@5.0.0-alpha.77

## 5.0.0-alpha.76

### Patch Changes

- b496ed3: Guided flows in the app (decision 0132). The route `{basePath}/flows/{flow}` starts a flow, or offers to continue the user's open run of it, and `{basePath}/flows/{flow}/{run}/{step}` shows a step of a run: its progress, the form of the step, Back, Skip and Continue, with "Finish later" and Cancel in its header. Cancel asks before ending a run that saved items, "Keep them" having the focus, and offers "Delete them" when the run can delete them. A finished run shows what it saved as cards, its message and its links, and "Done" goes back where the flow was started; a list started from its create button highlights the item the flow created. A flow starts from the `flow` widget, now a built-in widget type of `@panneau/protocol`, the `flow` menu entry, the "Flows" group of the palette, with "Continue" for an open run, the menu of the create button of a list with `createFlows`, after its types in a resource with types, and the `flow` actions of a list, which `ActionRunnerProvider` runs through its new `onStartFlow`. `@panneau/data` has `storeFlowRun()`, which keeps a run and refreshes what it changed, the `flow` widgets included.
- 29cb80f: The parts of guided flows below the app (decision 0132). `@panneau/ui` has `Steps`, the progress of a task in several steps: every step in order, the current one marked (`aria-current="step"`), those done checked and those skipped marked, and a button on the steps the user can go back to; below 40rem of its container, one line, "Step 2 of 3 · Selection", over a bar. `@panneau/core` has `getFlowState()`, which reads a run of a flow for the UI: the status of each step, the step shown, the step Back goes to, and whether the shown step can be skipped or finishes the run; and the `flowSteps` kind of plugins. `@panneau/forms` has `Flow`, which draws a run: its progress, and the form of the step shown, with Back, Skip and Continue (or the step's `submitLabel`, "Finish" on the last), through a `FlowSource` that the caller implements; a step with a `component` draws a component of the plugins. `@panneau/data` has `startFlow()`, `getFlowRun()`, `getOpenFlowRuns()`, `submitFlowStep()` and `cancelFlowRun()` on the adapter (optional, in the REST adapter), with `useFlowRun()`, `useOpenFlowRuns()`, `useStartFlow()`, `useSubmitFlowStep()` and `useCancelFlowRun()`. `@panneau/intl` has their messages, in English and French.
- Updated dependencies [b496ed3]
- Updated dependencies [3684ae9]
- Updated dependencies [a8e185e]
- Updated dependencies [32fbd48]
  - @panneau/protocol@5.0.0-alpha.76

## 5.0.0-alpha.75

### Patch Changes

- Updated dependencies [cd22d60]
- Updated dependencies [b6a59fa]
- Updated dependencies [cc59636]
- Updated dependencies [aaf09bd]
  - @panneau/protocol@5.0.0-alpha.75

## 5.0.0-alpha.74

### Patch Changes

- @panneau/protocol@5.0.0-alpha.74

## 5.0.0-alpha.73

### Patch Changes

- @panneau/protocol@5.0.0-alpha.73

## 5.0.0-alpha.72

### Patch Changes

- Updated dependencies [106f962]
- Updated dependencies [80fdb11]
  - @panneau/protocol@5.0.0-alpha.72

## 5.0.0-alpha.71

### Patch Changes

- Updated dependencies [957772b]
  - @panneau/protocol@5.0.0-alpha.71

## 5.0.0-alpha.70

### Patch Changes

- Updated dependencies [2fbb13f]
  - @panneau/protocol@5.0.0-alpha.70

## 5.0.0-alpha.69

### Patch Changes

- @panneau/protocol@5.0.0-alpha.69

## 5.0.0-alpha.68

### Patch Changes

- Updated dependencies [22f72fa]
  - @panneau/protocol@5.0.0-alpha.68

## 5.0.0-alpha.67

### Patch Changes

- @panneau/protocol@5.0.0-alpha.67

## 5.0.0-alpha.66

### Patch Changes

- @panneau/protocol@5.0.0-alpha.66

## 5.0.0-alpha.65

### Patch Changes

- Updated dependencies [5ebc0ae]
  - @panneau/protocol@5.0.0-alpha.65

## 5.0.0-alpha.64

### Patch Changes

- 52a341a: Invitations (#647, decision 0124): with `auth.invitations`, a user that the backend invited without a usable password opens the link of their email on a page of the app, `{basePath}/auth/invitation?token=…&email=…` (`AUTH_PAGE_PATHS.invitation`). The page shows the email, read only, asks for a password twice, and sends `{ "token", "email", "password" }` to `POST /auth/invitation`: the backend answers `204` and logs the user in, and the app opens its home page. A link that expired or was already used (a `422` with `errors.email` or `errors.token`, as the token of a password reset) says so, with a way to the login page.
  
  - `@panneau/protocol`: `auth.invitations` in the definition and the boot config, `AUTH_PAGE_PATHS.invitation`, the `acceptInvitation` operation in `openapi.json`, the `auth.invitation` conformance check, and invited users in the mock backend (`invited: true`, a `MockMail` of kind `invitation`).
  - `@panneau/data`: `DataAdapter.acceptInvitation()`, optional, implemented by the REST adapter, and its `InvitationAcceptance` type.
- Updated dependencies [52a341a]
  - @panneau/protocol@5.0.0-alpha.64

## 5.0.0-alpha.63

### Patch Changes

- @panneau/protocol@5.0.0-alpha.63

## 5.0.0-alpha.62

### Minor Changes

- 2a4eb8a: An item can have a page of its own, with widgets (#638, decision 0123). A resource with `"open": "show"` opens its items at their show route, a full-width page: the item's title, the way back to its list, its actions and a period in the header, then the widgets of its `show` in the grid of a dashboard, then its fields (unless `show.fields` is `false`). Without widgets, it is a read-only page of the item's fields. Every link to an item goes there (rows, search, recent items, list widgets, relations, the item just created), with the period of the list; rows have no "View".
  
  - `@panneau/protocol`: `open: "show"` and `ResourceShow` (`widgets`, `period`, `fields`); the routes `GET /resources/{resource}/{id}/widgets/{widget}`, with the period of decision 0084, and `GET /resources/{resource}/{id}/header`, the light read of a page without fields (`getItemHeaderKeys()`), in the OpenAPI document, the mock backend (`MockWidgetContext.item`) and the conformance kit (`item.widgets`, `item.header`); conformance checks have `warnings`, which don't fail them, and the kit warns when no widget of the page of an item ever answers; `lintDefinition()` checks the widgets and the period of `show`; `readItemWidgetDataQuery()`.
  - `@panneau/core`: `getOpenMode()` gives `'show'`; the rows of such a resource have no `show` action.
  - `@panneau/data`: `DataAdapter.getItemWidgetData()` and `DataAdapter.getItemHeader()` (the REST adapter has them), `useItemWidgetData()`, `useItemHeader()` (the whole item without `getItemHeader()`), their query options, and `queryKeys.itemWidget()` and `queryKeys.itemHeader()`, under the key of the item; a save of an item refreshes its header and its widgets; `usePrefetchItem()` takes `{ header: true }`.
  - `@panneau/app`: the page, its loading, not-found and forbidden states; a widget refused for the item is hidden, and when a source fails (`503`), the page says at once, without retrying, that the numbers are unavailable; other errors retry as the host's query client says. Without `getItemWidgetData()` in the adapter, widgets with data of their own are left out. Going from the list to an item, or from an item to another, moves the focus to its title and starts at the top, and the list gets its scroll back, with the focus on the item's link. The title of a row prefetches the header of the item when its page has no fields.
  
  An older client reads `"show"` as `"edit"`.

### Patch Changes

- Updated dependencies [2a4eb8a]
  - @panneau/protocol@5.0.0-alpha.62

## 5.0.0-alpha.61

### Patch Changes

- 091b2fb: **Breaking:** the Zod schemas of `@panneau/protocol` move out of its main entry point, to `@panneau/protocol/schemas`, so that Zod's own types are no longer part of Panneau's public API (#554). The main entry point keeps the types (`Definition`, `Field`, `Item`…), `validateDefinition()`, `validateBootConfig()` and the other helpers.
  
  - The schemas keep their names, and `@panneau/protocol/schemas` exports their types too: `import { Definition } from '@panneau/protocol/schemas'`, then `Definition.parse(body)` returns a `Definition`. Each schema is typed as a `z.ZodType` of its type: what it parses follows semver; how it is built with Zod (`.shape`, `.extend()`) doesn't.
  - To upgrade, import the schemas you use as values (`Definition.parse()`, `Theme.safeParse()`) from `@panneau/protocol/schemas` instead of `@panneau/protocol`. Type imports don't change.
  - `namedSchemas`, `createSchemaRegistry()`, `agentToolSchemas` and `widgetDataSchemas` are no longer exported. `AGENT_TOOLS` and `AGENT_MAX_PER_PAGE` stay in the main entry point.
- Updated dependencies [091b2fb]
  - @panneau/protocol@5.0.0-alpha.61

## 5.0.0-alpha.60

### Patch Changes

- @panneau/protocol@5.0.0-alpha.60

## 5.0.0-alpha.59

### Patch Changes

- Updated dependencies [7c8b6c0]
- Updated dependencies [d11e48f]
- Updated dependencies [e47b9ec]
- Updated dependencies [a543922]
  - @panneau/protocol@5.0.0-alpha.59

## 5.0.0-alpha.58

### Patch Changes

- @panneau/protocol@5.0.0-alpha.58

## 5.0.0-alpha.57

### Patch Changes

- @panneau/protocol@5.0.0-alpha.57

## 5.0.0-alpha.56

### Patch Changes

- @panneau/protocol@5.0.0-alpha.56

## 5.0.0-alpha.55

### Minor Changes

- 701b67c: Dashboard pages with params, and items that open a page ([decision 0120](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0120-dashboard-pages-with-params.md)):
  
  - A dashboard page with `params` (`{basePath}/pages/content-stats/{content}`) asks the backend for them first, `GET /dashboard/pages/{page}?params[content]=42`: its title, or the not-found or forbidden page. Its widgets get the same `params[content]=42` with their data, next to the period. `useDashboardPage()` and `getDashboardPage()` of `@panneau/data`, `params` in `WidgetDataRequest`, `readPageParams()` (each param once, at most `PAGE_PARAM_MAX_LENGTH` characters), `pages` in the mock backend, and a conformance check, `dashboard.pages.params`.
  - `"open": "page:content-stats"` on a resource: a page with one param that gets the item's id. List rows, the global search, recent items, `list` widgets and the links of `relation` fields go there, with the list's period; the `show` action still opens the details. Without the page for the user, or with `abilities.view: false`, the item opens as with `edit`. Older clients read the value as `edit`. `getOpenPage()`, and `getOpenMode()` of `@panneau/core` returns `page`.

### Patch Changes

- a9e834f: A `Date` in a multipart request is sent in ISO 8601, as in a JSON body, instead of an empty string.
- ba1e852: Multipart requests keep the structure of their values: arrays use indexed keys (`blocks[0][type]`), so an array of objects (blocks, multiple relations, localized values inside blocks) no longer splits into one item per key, and an empty array or object is sent as `''` instead of being dropped. Numbers still arrive as strings and booleans as `1` and `0`.
- 4bf11f6: `useDefinition()` shares the app's query of the definition: in the app, it reads the inlined or loaded definition without a request of its own. `queryKeys.definition()` and `definitionQueryOptions()` take the current context as an optional argument, and `DataAdapterProvider` takes a `context` prop, which keys the definition. The codemods send `usePanneauResources` to `usePanneau().definition` of `@panneau/core` in the app.
- Updated dependencies [701b67c]
- Updated dependencies [8fb43dd]
- Updated dependencies [665b5b6]
- Updated dependencies [05550b5]
- Updated dependencies [94d89c7]
- Updated dependencies [b16ac84]
- Updated dependencies [56fd301]
- Updated dependencies [cb39961]
  - @panneau/protocol@5.0.0-alpha.55

## 5.0.0-alpha.54

### Patch Changes

- Updated dependencies [50f8638]
- Updated dependencies [e65232f]
  - @panneau/protocol@5.0.0-alpha.54

## 5.0.0-alpha.53

### Patch Changes

- @panneau/protocol@5.0.0-alpha.53

## 5.0.0-alpha.52

### Patch Changes

- @panneau/protocol@5.0.0-alpha.52

## 5.0.0-alpha.51

### Patch Changes

- 441351f: The connections of the account (#507, decision 0113). The data adapter has `listConnections()`, `createConnectionToken()` and `revokeConnection()` (`GET /account/connections`, `POST /account/connections/tokens`, `DELETE /account/connections/{connection}`), and `queryKeys.connections()`. With `agents.mcp` in the definition, the account page has a "Connections" section: the address of the MCP server to copy, the personal tokens and the apps that let agents in as the user (read, or read and change; made, last used, expires), revoking one after a confirmation that names it, and, when `agents.mcp.tokens` is true, a dialog that makes a personal token, shown once with a button that copies it and forgotten when the dialog closes. Creating and revoking ask for the password when the backend needs a recent one (`423`), as passkeys do.
- @panneau/protocol@5.0.0-alpha.51

## 5.0.0-alpha.50

### Patch Changes

- 31ce5c6: Replacing a file without direct uploads works on PHP 8.3 and Symfony below 7.4 (#167). `createRestAdapter()` takes `multipartMethodOverride`, the name of a form field: a `multipart/form-data` request whose method is not `POST` is then sent as `POST`, with its method in that field, and keeps its headers (`If-Match` included). Off by default. `createLaravelAdapter()` turns it on with `_method`, which Laravel's method spoofing routes to the `PATCH` route; pass `false` to send the method as is. JSON bodies keep their method.
- Updated dependencies [24c9683]
- Updated dependencies [627a778]
  - @panneau/protocol@5.0.0-alpha.50

## 5.0.0-alpha.49

### Patch Changes

- Updated dependencies [da59be7]
  - @panneau/protocol@5.0.0-alpha.49

## 5.0.0-alpha.48

### Patch Changes

- Updated dependencies [9298806]
  - @panneau/protocol@5.0.0-alpha.48

## 5.0.0-alpha.47

### Patch Changes

- 1c63342: Items open from the cache when their link in a list was hovered or focused: the form or the panel shows without its skeleton. Resting the pointer on the link of an item for 100 ms, or focusing it, prefetches the item, unless it is still fresh; a pointer crossing rows and the hover of touch fetch nothing. New: `usePrefetchItem()` in `@panneau/data/query`, and the `onItemIntent` prop of `ListView` and of list layouts in `@panneau/lists`, which lists without a data layer can leave out.
- 9a26df5: Edits in place show at once (decision 0105). A cell of a list shows the value it saves right away and stays usable: a value picked while it saves is saved after it, with the version the first save got, and a failed save puts the value back and says why. `useUpdateItem(resource, { optimistic: true })` writes the values at once in the cached item and in every cached list that holds it, sends the edits of an item one after the other without a stale `If-Match`, and puts back only the edit that failed. The list of a resource in the app uses it; the form's save is unchanged.
- Updated dependencies [35b9955]
- Updated dependencies [a55f51b]
- Updated dependencies [060c1e9]
- Updated dependencies [7e99405]
- Updated dependencies [8ad5274]
- Updated dependencies [55eced0]
- Updated dependencies [d256517]
- Updated dependencies [4686a26]
  - @panneau/protocol@5.0.0-alpha.47

## 5.0.0-alpha.46

### Patch Changes

- @panneau/protocol@5.0.0-alpha.46

## 5.0.0-alpha.45

### Minor Changes

- 9dc08d7: Lists ask for the fields they show, and relation fields resolve their ids in one request. `@panneau/lists`: `useListFields()` gives the fields that a `ListView` shows of its items (its columns shown, the title and the image of items, the field of the calendar), and `getListFields()` computes them, for the `fields` of the list query; `undefined` with a column that has `render` or a layout that isn't built in. `@panneau/app`: the list of a resource sends them. `@panneau/fields`: `createRelationSource().resolve()` asks for the ids of every field of a form in one list query on `filter[ids]` (by groups of 100), instead of a `get()` per id, keeps the items in its new `items` option (the item queries of the query client, in the app), and has a new `peek()`, the reference of an item it already has; `useRelationReferences()` no longer keeps a cache of its own, and `RelationListAdapter` no longer has `get()`. `@panneau/data`: lists and items stay fresh for 30 seconds, until a mutation invalidates them. `@panneau/protocol`: `MAX_PER_PAGE` (100), the most items a page has: `perPage`, `perPageOptions` and `calendar.perPage` of a list are at most 100, the mock backend caps `perPage` there and gives the fields of `fields` only, and the conformance checks both (`list.per-page`, `list.fields`, where a backend can also give the values of `itemTitle` and `itemImage`).

### Patch Changes

- 62d73ad: The boot config is validated after the first paint (decision 0096, #346): Zod and the schemas of the protocol load with `import()`, out of the JavaScript a page loads up front. A minimal app goes from 1514 KB to 1328 KB minified (486 KB to 427 KB gzip). `@panneau/app`: `createPanneauApp()` still throws when the page has no boot config, or when it isn't JSON; it shows the skeleton of the shell while it validates the boot config, and an error page when it is invalid, with the invalid paths in the console. **`PanneauApp.config` is now a promise** of the validated config, which rejects when it is invalid: `await app.config`. `readBootConfig()` doesn't change. `@panneau/data`: the REST adapter loads the schemas while it fetches the definition, and with the response of an action.
- Updated dependencies [0bbbeea]
- Updated dependencies [b4d79ec]
- Updated dependencies [9dc08d7]
- Updated dependencies [0f82abf]
  - @panneau/protocol@5.0.0-alpha.45

## 5.0.0-alpha.44

### Minor Changes

- 07c2ed8: Shared block types (decision 0094): the definition can share lists of block types in `blockTypeSets`, and a `repeater` can name one with `typeSet` rather than repeat its `types`. `validateDefinition()`, `validateBootConfig()` and the REST adapter's `getDefinition()` resolve them into `types`, the same array for every repeater that names a set, and `resolveBlockTypeSets()` does it for a definition validated otherwise. A missing set, a field with both `types` and `typeSet`, and a set that holds itself are issues of the definition.

### Patch Changes

- Updated dependencies [07c2ed8]
  - @panneau/protocol@5.0.0-alpha.44

## 5.0.0-alpha.43

### Patch Changes

- Updated dependencies [2136caf]
  - @panneau/protocol@5.0.0-alpha.43

## 5.0.0-alpha.42

### Patch Changes

- @panneau/protocol@5.0.0-alpha.42

## 5.0.0-alpha.41

### Patch Changes

- @panneau/protocol@5.0.0-alpha.41

## 5.0.0-alpha.40

### Minor Changes

- 0511341: Combined widgets (decision 0089), so that one card answers several questions instead of repeating the same total in three.
  
  - A `metric` widget: its number, its change from the previous period ("↑ 12% from the previous 30 days"), its trend as a small line, and its 5 largest parts as bars. On a resource, with `settings.points` and `settings.by`, the client reads the value, the trend, the parts, and the value over the previous range when the widget follows a period.
  - A `series` with several lines: `series` in its data, drawn as one chart with a legend of their totals and help, or stacked with `settings.stacked`. On resources, `settings.split` draws a line per value of a field, and `settings.sources` a line per source, with an `alert` ("4 failed").
  - A `table` widget: rows of numbers, one per subject, with a trend column. On resources, `settings.rows` gives each row its value, its change, its alert and its trend.
  - `settings.format` (options of `Intl.NumberFormat`, also in the data) for every built-in type, so money and sizes read as money and sizes; `settings.goodWhen` colors a change as good or bad news; `settings.hideEmpty` hides a widget with nothing to show.
  - `@panneau/protocol`: `MetricWidgetData`, `TableWidgetData`, `SeriesWidgetSeries`, `WidgetNumberFormat` and the settings in the schemas and the OpenAPI document; `readWidgetFormat()`, `isWidgetDataEmpty()`, `getWidgetChange()`, `getChangeTone()`, `getPreviousRange()`, `getWidgetSources()`, `getWidgetAggregates()`, `isCombinedWidget()`, `readsResources()` and the caps in `@panneau/protocol/runtime`; lint of the new settings, the mock backend, and conformance of these widgets.
  - `@panneau/ui`: `Sparkline`, `ChartLegend`, `LineChart` with `series` and `stacked`, and the `change` of `Stat`.
  - `@panneau/data`: `useResourceAggregates()`, several aggregates in parallel.
  - `@panneau/intl`: the messages of the change, the alert, the columns of a table and the trend, in English and French.

### Patch Changes

- Updated dependencies [0511341]
  - @panneau/protocol@5.0.0-alpha.40

## 5.0.0-alpha.39

### Patch Changes

- @panneau/protocol@5.0.0-alpha.39

## 5.0.0-alpha.38

### Patch Changes

- Updated dependencies [6c3dd8d]
  - @panneau/protocol@5.0.0-alpha.38

## 5.0.0-alpha.37

### Minor Changes

- 0d49d7d: Dashboards as pages (decision 0084). A page whose component is the built-in `dashboard` carries its own `widgets`, and the app draws them under the page's label, or says it has none. The home page is the dashboard of `pages.home`: its widgets are `pages.home.widgets`, or `dashboard.widgets`, which stays as the shorthand, so existing definitions don't change.
  
  - `@panneau/protocol`: `widgets` on a `Page`, `getDashboardWidgets(definition, page)`, `getDashboardPages(definition)`, `HOME_PAGE` and `DASHBOARD_COMPONENT` in `@panneau/protocol/runtime`. `validateDefinition()` checks the widgets of every dashboard page, and refuses `widgets` on another page. `GET /dashboard/widgets/{widget}` takes `page` (`home` without it) in the OpenAPI document, the mock backend answers the widgets of every dashboard page (its widget functions get the `page`), and conformance checks each dashboard page, and that a widget is a `404` on a page it isn't on.
  - `@panneau/data`: `getWidgetData(widget, { page })`, `widgetDataQueryOptions(adapter, widget, { page })` and `useWidgetData(widget, { page })`. The key of a widget, `queryKeys.widget(widget, { page })`, now ends with its page, still under `['panneau', 'dashboard']`.
  - `@panneau/app`: the built-in `dashboard` page draws the widgets of its own page, and a menu links to it as to any page. `@panneau/intl`: the message of a dashboard page without widgets.
- ddb93fe: One period for a dashboard page or a summary (decision 0084). A dashboard page (`pages.<id>.period`, or `dashboard.period` for the home page) or a summary (`summary.period`) declares `period: { options, default }`, among `7d`, `30d`, `90d`, `month` and `year`. A segmented control in its header chooses it, and the URL keeps it (`?period=90d`). Widgets on a resource get its days in the `date-range` filter that `settings.period` names, widgets with data of their own get `period[option]`, `period[from]` and `period[to]` unless `settings.period` is `false`, and on a summary the period is the list's own `date-range` filter, so it filters the rows too.
  
  - `@panneau/protocol`: `OverviewPeriod` and `SummaryPeriod`, on `Page`, `dashboard` and `ResourceSummary`, and `settings.period` of widgets, checked by `validateDefinition()`. The `period` parameter of `GET /dashboard/widgets/{widget}` in OpenAPI. `OVERVIEW_PERIODS`, `getPeriodRange()`, `getDefaultPeriod()`, `readPeriodOption()`, `findPeriodOption()`, `localDay()`, `isDay()`, `getDashboardPeriod()`, `getSummaryPeriodFilter()` and `followsPeriod()` in `@panneau/protocol/runtime`; `toWidgetDataParams()` and `readWidgetDataQuery()` write and read the period. The mock backend gives widget functions the `period`, and refuses a wrong one with a `422`; conformance checks the widgets that follow a period.
  - `@panneau/data`: `getWidgetData()`, `widgetDataQueryOptions()` and `useWidgetData()` take a `period`, which keys the data.
  - `@panneau/app`: the period control of dashboard pages and summaries. `@panneau/intl`: the names of the periods.
- 7d7408d: Widgets can count and sum a resource (decision 0084). A list declares its `aggregates` (`sum`, `groupBy`, `dates`), and `GET /resources/{resource}/aggregate` answers their count or sum, by period or by field, in the shape of a widget, with its schemas, checks, OpenAPI path, mock backend and conformance checks. `breakdown` is a new built-in widget type, drawn by the new `BarChart` of `@panneau/ui`, and a `stat` can have a `target`, drawn by the new `Meter`. On the dashboard, a `series`, a `breakdown` and a `stat` that sums read the aggregates of a resource, through `getResourceAggregate()` and `useResourceAggregate()` of `@panneau/data`.
- a339007: A summary above the list of a resource (decision 0084). A resource declares `summary: { widgets, list? }`: widgets drawn between the header of its list page and the list, in the grid of a dashboard, which the user can hide (the browser remembers it per resource). The widgets on the resource and those with data of their own follow the list's current filters and search, unless `settings.followsList` is `false`. With `list: "collapsed"`, the resource opens on its summary, its list folded under it behind "Show the N items".
  
  - `@panneau/protocol`: `Resource.summary` (`ResourceSummary`) and `settings.followsList`, checked by `validateDefinition()` at `resources.<i>.summary.widgets.<j>`. `GET /dashboard/widgets/{widget}` takes `resource`, with the list's `filter[…]` and `q`, for the widgets of a summary; `page` and `resource` together are a `422`. `getSummaryWidgets()`, `getSummaryResources()`, `followsList()`, `toWidgetDataParams()` and `readWidgetDataQuery()` in `@panneau/protocol/runtime`. The mock backend answers the widgets of summaries, whose functions get the `resource` and the `query` of the list (their `page` is `null` there), and conformance checks them.
  - `@panneau/data`: `getWidgetData()`, `widgetDataQueryOptions()` and `useWidgetData()` take `resource` and `query`, keyed apart from the widgets of pages. Changes to the items of a resource refetch the widgets of its summary.
  - `@panneau/app`: the summary on the list page. `@panneau/intl`: "Summary", "Show the list" and "Show the N items".

### Patch Changes

- Updated dependencies [0d49d7d]
- Updated dependencies [ddb93fe]
- Updated dependencies [7d7408d]
- Updated dependencies [a339007]
  - @panneau/protocol@5.0.0-alpha.37

## 5.0.0-alpha.36

### Patch Changes

- Updated dependencies [c2b7df7]
- Updated dependencies [6441b21]
  - @panneau/protocol@5.0.0-alpha.36

## 5.0.0-alpha.35

### Patch Changes

- @panneau/protocol@5.0.0-alpha.35

## 5.0.0-alpha.34

### Patch Changes

- @panneau/protocol@5.0.0-alpha.34

## 5.0.0-alpha.33

### Patch Changes

- Updated dependencies [16fd93b]
  - @panneau/protocol@5.0.0-alpha.33

## 5.0.0-alpha.32

### Patch Changes

- Updated dependencies [5de54d2]
  - @panneau/protocol@5.0.0-alpha.32

## 5.0.0-alpha.31

### Patch Changes

- @panneau/protocol@5.0.0-alpha.31

## 5.0.0-alpha.30

### Patch Changes

- @panneau/protocol@5.0.0-alpha.30

## 5.0.0-alpha.29

### Patch Changes

- Updated dependencies [b9c9189]
- Updated dependencies [d417492]
- Updated dependencies [51599d6]
- Updated dependencies [ef36326]
  - @panneau/protocol@5.0.0-alpha.29

## 5.0.0-alpha.28

### Patch Changes

- Updated dependencies [041732f]
  - @panneau/protocol@5.0.0-alpha.28

## 5.0.0-alpha.27

### Patch Changes

- Updated dependencies [cac1376]
  - @panneau/protocol@5.0.0-alpha.27

## 5.0.0-alpha.26

### Patch Changes

- Updated dependencies [e322361]
  - @panneau/protocol@5.0.0-alpha.26

## 5.0.0-alpha.25

### Patch Changes

- Updated dependencies [f316d86]
  - @panneau/protocol@5.0.0-alpha.25

## 5.0.0-alpha.24

### Patch Changes

- @panneau/protocol@5.0.0-alpha.24

## 5.0.0-alpha.23

### Patch Changes

- @panneau/protocol@5.0.0-alpha.23

## 5.0.0-alpha.22

### Patch Changes

- Updated dependencies [d8a77d0]
- Updated dependencies [d8a77d0]
  - @panneau/protocol@5.0.0-alpha.22

## 5.0.0-alpha.21

### Patch Changes

- @panneau/protocol@5.0.0-alpha.21

## 5.0.0-alpha.20

### Patch Changes

- @panneau/protocol@5.0.0-alpha.20

## 5.0.0-alpha.19

### Patch Changes

- Updated dependencies [b547a0a]
- Updated dependencies [f07ce4c]
  - @panneau/protocol@5.0.0-alpha.19

## 5.0.0-alpha.18

### Minor Changes

- b200640: The widgets of the dashboard (decision 0064):
  
  - `@panneau/protocol`: the built-in widget types are `stat`, `series` and `list`, and `StatWidgetData`, `SeriesWidgetData` and `ListWidgetData` are the shapes of their data at `GET /dashboard/widgets/{widget}`, in the schemas and the OpenAPI document (with a `500` for data in the wrong shape). A `stat` or a `list` with `settings.resource` and `settings.query` reads the list of a resource instead. `validateDefinition()` checks the widgets: unique ids, a resource that exists, filters of its list, no `stat` on a list paged with cursors. `checkWidgetData()`, `getWidgetResource()` and the widget constants are in `@panneau/protocol/runtime`. The mock backend answers the widgets with its `widgets` option, and the conformance kit checks the endpoint (`dashboard.widgets`, `dashboard.widgets.resource`, `dashboard.widgets.unknown`).
  - `@panneau/ui`: `Stat`, a number in large type with its label, its help, a tone and a link, and `LineChart`, a line on the chart colors of the theme with its values in a table for assistive technologies. Both draw a skeleton while they load.
  - `@panneau/data`: `useWidgetData()`, `widgetDataQueryOptions()` and `queryKeys.widget()`.
  - `@panneau/core`: `WidgetProps`, the props of the widgets of plugins.
  - `@panneau/intl`: the messages of the widgets, in English and French.
  - `@panneau/app`: the built-in `dashboard` page draws the widgets of `definition.dashboard` in a grid of 12 columns, one column on a phone. Each widget draws a skeleton of its type while it loads, its error with "Try again" when it fails, and nothing on a `403` or on a resource the user can't list, without touching the others. Without widgets, the home page still shows the cards of the resources.

### Patch Changes

- Updated dependencies [b200640]
- Updated dependencies [19d0892]
- Updated dependencies [aae4bf7]
- Updated dependencies [d46a16d]
  - @panneau/protocol@5.0.0-alpha.18

## 5.0.0-alpha.17

### Patch Changes

- @panneau/protocol@5.0.0-alpha.17

## 5.0.0-alpha.16

### Patch Changes

- Updated dependencies [f41f26f]
- Updated dependencies [9278b2c]
- Updated dependencies [8281dc0]
- Updated dependencies [cd47332]
- Updated dependencies [3522797]
  - @panneau/protocol@5.0.0-alpha.16

## 5.0.0-alpha.15

### Patch Changes

- 658b3d3: The account page (decision 0050).
  
  - `@panneau/protocol`: `auth.account`, `PATCH /account` with the name and the email, `PUT /account/password` with the current password; the account of the mock backend (a new email is verified again with `auth.emailVerification`), and the `account` conformance check.
  - `@panneau/data`: optional `getAccount()`, `updateAccount()` and `updatePassword()`, and the `account` and `twoFactor` query keys.
  - `@panneau/app`: with `auth.account`, the user's name in the sidebar links to `{basePath}/account`, a page with their name and email, their password, and their two-factor authentication (set up, new recovery codes, turned off unless it is required).
  - `@panneau/intl`: its messages, in English and French.
- d85d11a: Passkeys (decision 0051).
  
  - `@panneau/protocol`: the login options and the login (`/auth/passkeys/options`, `/auth/passkeys/login`), the passkeys of the account (`/account/passkeys`, its options, adding and removing one), the `WebAuthnOptions` and `Passkey` schemas, and `auth.passkeys`. The mock backend registers and logs in with the browser's passkeys, without checking signatures. The `auth.passkeys` and `account.passkeys` conformance checks change nothing.
  - `@panneau/data`: optional `passkeyLoginOptions()`, `passkeyLogin()`, `listPasskeys()`, `passkeyRegistrationOptions()`, `addPasskey()` and `deletePasskey()`, and the `passkeys` query key.
  - `@panneau/app`: a "Log in with a passkey" button on the login page, and the passkeys on the account page. The WebAuthn ceremonies use the browser's JSON conversions, with a fallback of their own.
  - `@panneau/intl`: their messages, in English and French.
- b05ef33: Password reset and email verification in the `panneau` auth mode (decision 0048).
  
  - `@panneau/protocol`: `POST /auth/email/verification` and `POST /auth/email/verify` in `openapi.json`, `429` answers of the password reset, the `EMAIL_UNVERIFIED_PROBLEM_TYPE` and `AUTH_PAGE_PATHS` constants, the `auth` option of the mock backend (users, a session and the emails it "sends"), and conformance checks of the reset and of the verification when the definition enables them.
  - `@panneau/data`: the optional `forgotPassword()`, `resetPassword()`, `sendEmailVerification()` and `verifyEmail()` of `DataAdapter`, implemented by `createRestAdapter()`.
  - `@panneau/app`: with `auth.passwordReset`, a "Forgot your password?" link on the login page and the page that the reset link opens (`{basePath}/auth/reset-password`); with `auth.emailVerification`, a page that sends a new link when the API refuses an unverified address, and the page that the link opens (`{basePath}/auth/verify-email`).
  - `@panneau/intl`: their messages, in English and French.
- acdc6e2: Two-factor authentication in the `panneau` auth mode (decision 0049).
  
  - `@panneau/protocol`: `POST /auth/two-factor/challenge` with a code or a recovery code, `POST /auth/password/confirm`, the `/account/two-factor` endpoints (status, setup, confirmation, recovery codes, off), the `TwoFactorChallenge`, `TwoFactorStatus`, `TwoFactorSetup` and `RecoveryCodes` schemas, `423` answers, `TWO_FACTOR_REQUIRED_PROBLEM_TYPE` and `PASSWORD_CONFIRMATION_PROBLEM_TYPE`; two-factor users, a fixed code and required two-factor in the mock backend; conformance checks of the status and of a challenge without a pending login.
  - `@panneau/data`: `login()` resolves with `{ twoFactor: true }` when the login waits for a second factor (`LoginResult`: a breaking change of the type for custom adapters); optional `twoFactorChallenge()`, `confirmPassword()`, `getTwoFactor()`, `enableTwoFactor()`, `confirmTwoFactor()`, `disableTwoFactor()` and `regenerateRecoveryCodes()`; `PasswordConfirmationError` for `423`.
  - `@panneau/app`: the login page asks for the second factor; a user who must have two-factor authentication gets a page that sets it up (QR code, key, confirmation, recovery codes); operations that need the password ask for it in a dialog.
  - `@panneau/intl`: their messages, in English and French.
- Updated dependencies [658b3d3]
- Updated dependencies [97456b6]
- Updated dependencies [d85d11a]
- Updated dependencies [b05ef33]
- Updated dependencies [acdc6e2]
  - @panneau/protocol@5.0.0-alpha.15

## 5.0.0-alpha.14

### Patch Changes

- @panneau/protocol@5.0.0-alpha.14

## 5.0.0-alpha.13

### Patch Changes

- 7a5a38e: A current context, picked in the app and sent with every request (#182, [decision 0045](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0045-current-context.md)).
  
  - `@panneau/protocol`: the definition's `context.params` (`ContextParam`, `ContextOption`, `DefinitionContext`): a name, a label, `required`, `fixed` (a value the backend sets from the request, such as the client of its domain), `allLabel`, inline `options`, and the `value` and `valueLabel` it was built for. The `Panneau-Context` header (`CONTEXT_HEADER`, `formatContextHeader()`, `parseContextHeader()`, `contextBefore()`), the `403` problem of type `urn:panneau:problem:context` with its `param` (`CONTEXT_PROBLEM_TYPE`), `GET /context/{param}/options` (`ContextOptionsResponse`) and `RESERVED_ROUTE_SEGMENTS`, in the schemas and the OpenAPI document, where every operation takes the header and can answer the `403`. The mock backend takes `context` (the choices of each param, and the items of each resource in the context), and the conformance kit checks a backend with a context, with `context` to send values with every request.
  - `@panneau/data`: `DataAdapter.withContext(values)`, an adapter that sends `Panneau-Context`, and `getContextOptions(name, { q })`, both optional. The REST and Laravel adapters have them.
  - `@panneau/app`: the values of the context are a prefix of the routes (`{basePath}/client/4/contest/12/…`) and every request sends them. The sidebar has a field per param (a button with a popover in the rail of icons), with its choices inline or searched; picking other values loads the app for them. While a required param has no value, every route asks for it. A fixed param shows its value without a field, and stays out of the path and of the header. Values the backend chose go to the path, and a value the user can't use takes the app to the path without it. New classes: `panneau-context-picker-*` and `panneau-context-page-*`.
  - `@panneau/intl`: the messages of the picker and of the page that asks for a value, in English and in French.
- 24c4fa6: Lists edit fields in place, one field at a time ([decision 0043](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0043-inline-editing.md)).
  
  - `@panneau/protocol`: a partial update reads the conditions (`visibleWhen`) and the rules that name other fields with the item's values for the fields it doesn't send: `checkValues()` takes `item`, and the mock backend passes it. A field shown when `status` is `published`, sent alone, is checked on a published item. The conformance kit checks, with `writes`, that a `PATCH` with a single field and `If-Match` changes that field alone (`update.single-field`).
  - `@panneau/lists`: a column whose field is in `inlineEdit` edits it in place in the table, for `text`, `number`, `select`, `boolean` and `date` fields, on items whose abilities allow `update`. A boolean is a checkbox; the others show a button that turns the cell into the field's control: Enter or leaving the cell saves, Escape cancels, a select or a date saves when picked. The value is checked by the field's portable rules, then saved through `onInlineEdit` (`ListInlineEditHandler`, `ListInlineEditEvent`), which resolves with the updated item. A `422` shows its messages on the cell, and a `412` shows the value someone else saved, with "Keep theirs" and "Save mine". `formatError` gives the messages of the rules. `ListLayoutProps` has `renderCell(item, column, content)`, which the table uses for its cells.
  - `@panneau/data`: `useUpdateItem()` puts the updated item in the cached lists of its resource that show it, before refetching them.
  - `@panneau/intl`: messages of inline editing, in English and French.
  - `@panneau/app`: the list of a resource edits its `inlineEdit` fields in place, and saves them with the item's version.
- bdd0a17: The shell has error pages for forbidden content, server errors and an unreachable server (#181).
  
  - `@panneau/data`: a request that gets no answer (offline, or the server can't be reached) rejects with a `NetworkError`, whose `cause` is the error of `fetch`. An aborted request still rejects with its `AbortError`.
  - `@panneau/app`: `ErrorPage` (exported, with `getErrorPageKind()` and the `ErrorPageKind` type) shows, in the look of the not found page, what went wrong and what to do: `not-found`, `forbidden`, `server-error`, `offline` (offline, or the server unreachable: it tries again once the browser is back online) and `error`. The shell uses it:
      - a resource the user can't list shows "Access denied" instead of "Page not found";
      - an item or a list that fails to load shows the page of its error (`403`, `404`, `5xx`, no answer) with a retry, in place of an alert;
      - a page that throws while it renders shows an error page with the sidebar still there, and renders again with "Try again" or on another path;
      - at boot, a definition that fails to load shows the error page on a panel in the frame of the shell: "Access denied" when the user isn't allowed in.
  
      New classes: `panneau-error-page-*`, and `panneau-panneau-frame` and `panneau-panneau-panel` for the frame at boot.
  - `@panneau/intl`: the messages of these pages, in English and in French.
- Updated dependencies [f3036ed]
- Updated dependencies [b07c7ab]
- Updated dependencies [7a5a38e]
- Updated dependencies [1e19478]
- Updated dependencies [24c4fa6]
- Updated dependencies [47b7556]
  - @panneau/protocol@5.0.0-alpha.13

## 5.0.0-alpha.12

### Patch Changes

- @panneau/protocol@5.0.0-alpha.12

## 5.0.0-alpha.11

### Patch Changes

- @panneau/protocol@5.0.0-alpha.11

## 5.0.0-alpha.10

### Minor Changes

- 68f5322: Lists have the `show`, `edit` and `delete` buttons of v4 again, and `duplicate`: every resource has these four item actions without declaring them, shown on the items whose abilities allow them. A resource can also open its items in their form instead of the panel (decision 0040).
  
  - `@panneau/protocol`:
      - The built-in item actions `show`, `edit`, `duplicate` and `delete` need their ability on an item: `view`, `update`, `duplicate`, `delete`. A missing or false ability hides them. A resource picks some of them, in its order, with `itemActions` (`["edit", "delete"]`, `[]` for none). A declared action with one of these ids replaces the built-in one, takes its `placement`, `confirm`, `destructive` and `dryRun` when it doesn't set them, and its `label` is optional. The id set to `false` hides the action too (`"edit": false`). An item without abilities shows none of the four.
      - The ids `show` and `edit` are reserved for `link` actions; every other action needs a `label`. The generated JSON Schema and OpenAPI document check both with `if`/`then`, and also that a `link` has a `url` or a `route` and a `client` action a `component`, as the Zod schemas do.
      - `POST /resources/{resource}/{id}/duplicate` copies an item, and answers `201` with the copy, or a `409` problem when the copy conflicts with another item (a unique value).
      - A resource takes `open`: `panel` (the default) or `edit`, where an item's title goes.
      - `BUILT_IN_ITEM_ACTIONS`, `ITEM_ACTION_ABILITIES`, `isBuiltInItemAction()`, `BUILT_IN_LINK_ACTIONS` and `isBuiltInLink()` are in the runtime entry point.
      - The mock backend allows the four on its items, duplicates items, and answers dry runs of the built-in `delete`. It reads abilities as clients do: a missing ability doesn't allow an action, in dry runs, in `delete` (skipped items are reported, and the only item of an item action is a `403`) and in `duplicate` (`403`). Its example definition shows `itemActions` and `open`.
      - The conformance kit checks that the built-in `delete` answers a dry run without being declared (`action.delete`) and, with `writes`, the duplication of an item that allows it, with the `ETag` of the copy (`duplicate`).
  - `@panneau/core`: `getItemActions(resource, item, surface)` decides the actions of an item on each surface, `row`, `menu`, `panel` and `form`, each with its link or to run: the built-in item actions (from `itemActions`, replaced by declared ones with their ids), then the declared actions, by their placement and the item's abilities, without the one that leads to the surface (no `show` in the panel, no `edit` in the form). `form` is the header of the item, in its panel and its form, so an item shows the same actions in its row, its panel and its form. `selectItemActions()` does the same with actions already placed, and `fillActionUrl()` fills a URL template. `getResourceActions()` gives the actions of a resource with its built-in item actions (and without `show` when items open in their form): `show` and `edit` in rows and headers, `duplicate` and `delete` in the menu of rows and headers, `delete` on selections too, so lists are selectable. `isActionAllowedOn()` checks the abilities of the built-in item actions, also on an item without abilities, which shows none of them: a declared `show` or `edit` is now hidden on an item without `view: true` or `update: true`. `getOpenMode()` reads `open`.
  - `@panneau/intl`: `getActionLabel()` labels an action, and the built-in item actions in the locale: "View", "Edit", "Duplicate", "Delete" ("Voir", "Modifier", "Dupliquer", "Supprimer").
  - `@panneau/lists`: rows and their menu show the actions of `selectItemActions()`. `ListView` takes `getLinkHref`, which resolves the built-in links and the links with a `route`, and leaves out the built-in links it can't resolve. `isAllowedOn()` follows the abilities of the built-in item actions.
  - `@panneau/data`: `duplicate()` on the data adapter (optional), in the REST adapter, and `useDuplicateItem()`.
  - `@panneau/actions`: results and runs label actions with `getActionLabel()`.
  - `@panneau/app`: rows, their menu, the panel and the edit form show the actions of `getItemActions()`, and the panel and the form with the same component: "Edit", "Duplicate", "Delete" and the declared links in the panel, "View", "Duplicate", "Delete" and the declared links in the form. The panel now shows only the actions placed in `form`, as the form does; links with a `route` are links in rows too, and links outside the admin open in a new tab. `duplicate` asks first when a form has unsaved changes, then copies the item and opens the copy in its form; it is left out with an adapter that can't duplicate. Deleting from the panel closes it. The links of the panel's header have the class of the edit page's (`.panneau-pages-action-link`): `.panneau-item-panel-action` is gone. With `"open": "edit"`, titles open the form, and the show route redirects there with its hash, after the `viewAny` check of the list; an item that can't be updated still opens in the panel. While the item loads, the show route shows nothing rather than the list for an instant.

### Patch Changes

- Updated dependencies [810fc90]
- Updated dependencies [2fcd438]
- Updated dependencies [68f5322]
  - @panneau/protocol@5.0.0-alpha.10

## 5.0.0-alpha.9

### Patch Changes

- Updated dependencies [30f227f]
- Updated dependencies [2a6cf2a]
- Updated dependencies [ca1aa46]
  - @panneau/protocol@5.0.0-alpha.9

## 5.0.0-alpha.8

### Minor Changes

- 477d974: The app has a login page in `panneau` auth mode, a login with a token, and a logout (decision 0037).
  
  - `@panneau/app`: in `panneau` mode, the app shows its login page when the API answers `401`, at the URL the user was on, then that page once logged in. It offers an email and a password, a token when the auth settings have `token`, and a link for each OAuth provider. The sidebar has a "Log out" button: in `panneau` mode it calls `adapter.logout()`, forgets what it loaded for the user and shows the login page; in `external` mode it goes to `auth.logoutUrl`, and isn't there without it.
  - `@panneau/protocol`: `auth.token` (`{ label?, help? }`), a login with a single secret sent as `{ "token" }` to `POST /auth/login`, whose body in `openapi.json` is now one of the two shapes. `auth.logoutUrl`, the site's logout in `external` mode. The boot config takes `auth`, for the login page before the definition is loaded.
  - `@panneau/data`: `LoginCredentials` is `PasswordCredentials | TokenCredentials`. Adapters that implement `login()` take either one: an adapter that read `credentials.email` checks which it got first.
  - `@panneau/intl`: the messages of the login page and of the logout, in English and French.

### Patch Changes

- 83c82d4: The declaration files work in TypeScript projects on `"module": "NodeNext"`. Their relative specifiers now name their file (`./schemas/index.js`, `./rest.js`), so the types that an entry point re-exports, such as `Definition` of `@panneau/protocol`, are no longer missing under Node's resolution, and the CSS Modules that some declarations imported are declared in place. Nothing changes for projects on the `Bundler` resolution.
- Updated dependencies [83c82d4]
- Updated dependencies [477d974]
  - @panneau/protocol@5.0.0-alpha.8

## 5.0.0-alpha.7

### Patch Changes

- 9c6c087: Built with Babel 7 again, on which React Compiler 1.0 memoizes the components and hooks that it skipped on Babel 8. The source of this package didn't change, but its build output did. (Added after the release, #133: the changeset of #132 left this package out.)
- Updated dependencies [060e0de]
  - @panneau/protocol@5.0.0-alpha.7

## 5.0.0-alpha.6

### Minor Changes

- 75a6496: Two more field types ([decision 0033](../docs/decisions/0033-more-field-types.md)):
  
  - **`embed`:** the URL of a video, a sound or a post. The backend resolves it with the provider's oEmbed (`GET /embeds?url=`), and the field shows its title and thumbnail. Without the endpoint, the value is `{ url }`.
  - **`location`:** a point and its address, `{ lat, lng, address }`, placed on a Leaflet map loaded on demand, typed, or found by address through a pluggable geocoding source.
  
  And:
  
  - **`@panneau/protocol`:** `EmbedValue`, `EmbedResponse` and `LocationValue`, `GET /embeds` in the OpenAPI document, the two types in `BUILT_IN_FIELD_TYPES`, and `/embeds` in the mock backend.
  - **`@panneau/data`:** `resolveEmbed()`, optional in `DataAdapter`, implemented by the REST adapter.
  - **`@panneau/fields`:** `EmbedField` and `LocationField` at `@panneau/fields/embed` and `/location`; `createEmbedSource()`; the `embedSource` and `maps` of `FieldsProvider`; `GeocodingSource` and `createNominatimSource()`.
  - **`@panneau/lists`:** `EmbedDisplay` and `LocationDisplay`.
  - **`@panneau/app`:** the `maps` option, and the embed source of the adapter.
  - **`@panneau/intl`:** the messages of the new fields, in English and French.

### Patch Changes

- Updated dependencies [75a6496]
- Updated dependencies [48676ff]
- Updated dependencies [75a6496]
  - @panneau/protocol@5.0.0-alpha.6

## 5.0.0-alpha.5

### Minor Changes

- 88a3d09: Fields check their value with the backend, and the slug field does what sites' `PageSlug` did (decision 0032). A field with `check: true` sends `POST /resources/{resource}/fields/{field}/check` as it is typed (`FieldCheckRequest`), and the backend answers whether the value is available, a free suggestion, the URL's `prefix` and `url`, and `disabled` for an item the field doesn't apply to (`FieldCheckResponse`). The mock backend answers it, and the conformance kit checks it (`fields.check`). `DataAdapter.checkField?()` sends it; `createFieldCheckSource(adapter, resource, id)` gives the fields context its `checkSource`, which `FormView` takes too. The `slug` field follows its source in its own locale, or in the default one, shows the backend's URL, and offers the suggestion when the slug is taken. Field entries get the `locale` of the value they edit.
- b86f35e: A "Go to…" command palette ([decision 0029](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0029-go-to-palette.md)), which products can also use without the app:
  
  - `@panneau/ui`:
      - `CommandPalette`: a search field over groups of items to go to or run, in a dialog near the top of the screen (the whole screen on a phone).
      - It matches items without case or accents, needs every word to match, and ranks the best matches first (`matchCommands()`, `normalizeSearch()`). Groups that are already `matched`, such as results of a server, are shown as they are, after the others.
      - `useCommandShortcut()` opens it with ⌘K or Ctrl+K, unless something already handled the key.
      - Tokens: `--panneau-command-palette-*`.
  - `@panneau/core`: plugins add `commands` (`Command`, `getCommands()`). `isSearchable()` and `getSearchableResources()` tell which resources the global search covers: `features.search`, which defaults to `list.search`.
  - `@panneau/data`: `useSearch()`, `searchQueryOptions()` and `queryKeys.search()`.
  - `@panneau/protocol`:
      - resources get `itemSubtitle` and `itemImage`, next to `itemTitle`;
      - `features.search` defaults to `list.search`;
      - the mock backend answers `GET /search`: 5 items per resource, 20 in all, from 2 characters.
  - `@panneau/app`: "Go to…" in the sidebar (an icon when collapsed), in the phone's top bar, and on ⌘K or Ctrl+K.
      - It lists recent items, kept in the browser, then the navigation, "New {resource}", the commands of plugins and the app's actions.
      - The server's search results follow, grouped by resource, with their subtitle and image.
      - An item opens its edit form.
  - `@panneau/intl`: the messages of the palette, in English and French.
- 6d1f1d8: Previews of items, in the panel of the show route ([decisions 0009 and 0028](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0028-item-panel.md)):
  
  - `@panneau/core`: plugins register preview components by name in `previews`, for resources whose `features.preview` is `{ "mode": "component", "component": "<name>" }`. They get `PreviewProps`: the item, its resource and the locale, to render the page as the site shows it, blocks, partials or charts.
  - `@panneau/data`: `previewItem()`, optional on adapters and implemented by the REST adapter, posts values to `POST /resources/{resource}/{id}/preview` and returns the short-lived URL of the item's page. `useItemPreview()`, `itemPreviewQueryOptions()` and `queryKeys.itemPreview()` fetch it.
  - `@panneau/protocol`: the mock backend answers the preview route, with a `data:` page of the item's values, or the URL of its `previewUrl` option.
  - `@panneau/app`: the panel of an item opens on a Preview tab, before its Details, when its resource has a preview, and remembers the tab. A button widens the panel, for previews (`--panneau-item-panel-width-wide`, half of the page by default).
  - `@panneau/intl`: the messages of previews, in English and French.
- 5779047: The global search reads `limit` and `resources`, and can be narrowed to one resource ([decision 0030](../docs/decisions/0030-search-parameters-and-scope.md)):
  
  - **`@panneau/protocol`:**
      - `GET /search` takes `limit` (1 to 20, 5 by default) and `resources` (comma-separated searchable resources). An invalid parameter is a `422` problem keyed by parameter, and a backend may answer `429` with `Retry-After`.
      - `readSearchQuery()`, `toSearchQueryParams()`, `isSearchableResource()` and the `SEARCH_*` limits are in `@panneau/protocol/runtime`. The mock backend uses them, and `openapi.json` documents them.
      - `runConformance()` checks the search: `search`, `search.scope` and `search.invalid`.
  - **`@panneau/data`:** `adapter.search(q, { limit, resources })`, `useSearch(q, { limit, resources })` and `searchQueryOptions(adapter, q, { limit, resources })`. Search keys are now `['panneau', 'search', q, options]`. A `429` is a `RateLimitedError`, with `retryAfter` from `Retry-After` (`readRetryAfter()`).
  - **`@panneau/ui`:** `CommandPalette` takes a `scope`, shown as a chip before the field, and `onScopeRemove`, called by Backspace in the empty field or the chip's button. Items with `keepsOpen` don't close it. Without results, its list shows its `status`.
  - **`@panneau/core`:** `isSearchable()` uses the protocol's `isSearchableResource()`.
  - **`@panneau/app`:** "Search in" narrows "Go to…" to one resource, with 20 results. "See all N results" opens the list of a resource, searched, when it has more results than shown. Too many searches are said in the palette.
  - **`@panneau/intl`:** the messages of the scope, in English and French.

### Patch Changes

- Updated dependencies [88a3d09]
- Updated dependencies [b86f35e]
- Updated dependencies [81ec6b2]
- Updated dependencies [6d1f1d8]
- Updated dependencies [8372b27]
- Updated dependencies [5779047]
- Updated dependencies [5b2f3ce]
  - @panneau/protocol@5.0.0-alpha.5

## 5.0.0-alpha.4

### Minor Changes

- b9852a0: Media libraries are resources (decision 0026). A resource of kind `media` (`Resource.kind`) has a `file` field and gives each item a read-only `media` (`MediaInfo`: type, mime, size, URLs, renditions, dimensions, duration, status). Every media operation is a resource operation: `POST /resources/{library}` with `{ file: { upload } }` makes a media, and the `/media` endpoints are removed, with the `Media`, `MediaResponse` and `MediaListResponse` schemas and the media methods of `DataAdapter` (`listMedia`, `getMedia`, `uploadMedia`, `updateMedia`, `deleteMedia`). A `media` field references media of a library (its `resource`, optional with a single library): its value is a `MediaReference` (`{ id, label, media, transform }`), and requests send ids or `{ id, transform }`. `lintDefinition()` checks both. The mock backend serves libraries. `MediaField` takes a `resource` and makes media with `create()` and reads them with `get()`; `isMedia()` and `toMedia()` become `toMediaReference()` and `toMediaReferences()`, with `getLibrary()`.
- db1f253: Direct uploads to storage, separate from media (decision 0025). The protocol specifies the `presigned` upload mode: `POST /uploads/sign` signs each request of Uppy 6's S3 client, and `POST /uploads/{upload}/complete` gives an upload (`Upload`), which values reference as `{ "upload": "upl_…" }` (`UploadReference`): a file field, an import, or `POST /media` in JSON to make it a media. `POST /media` in `multipart/form-data` keeps working. A new `file` field type holds files that belong to an item: items give a stored file (`StoredFile`: `name`, `url`, `mime`, `size`), and requests send `{ upload }` to replace it, the stored file to keep it, or `null` to remove it. Media have an optional `status` (`pending`, `processing`, `ready`, `failed`). The mock backend answers the upload routes and stores the uploads that `file` values reference, and the conformance kit checks them (`uploads.sign`). `@panneau/data/uploads` adds `createPresignedUploads()`, without importing Uppy, and `uploadMedia()` takes `{ upload }` as well as a file.
- 3974fb5: `DataAdapter.presignedUploads({ endpoint })` (optional) gives the direct uploads of an adapter: the REST adapter makes them with `createPresignedUploads()`, with its base URL, headers, credentials and errors. The main entry point exports the types of direct uploads (`PresignedUploads`, `PresignedResponse`, `PresignableRequest`). `useOptionalDataAdapter()` of `@panneau/data/query` gives the adapter of `DataAdapterProvider`, or `null` without one.

### Patch Changes

- Updated dependencies [b9852a0]
- Updated dependencies [ecc77a6]
- Updated dependencies [db1f253]
  - @panneau/protocol@5.0.0-alpha.4

## 5.0.0-alpha.3

### Minor Changes

- 3c68628: The pieces of the adapters are exported for an app's own endpoints: `readProblem()` reads the problem of a failed response (`application/problem+json`, Laravel's `{ message, errors }`, or the status), and `@panneau/data/laravel` adds `getLaravelHeaders()` (`X-Requested-With` and the CSRF token from Laravel's cookie) and `createLaravelError()` (`419` as `UnauthorizedError`). The Laravel adapter uses them.

### Patch Changes

- Updated dependencies [3af252d]
- Updated dependencies [5a2ae0c]
  - @panneau/protocol@5.0.0-alpha.3

## 5.0.0-alpha.2

### Patch Changes

- Updated dependencies [5af1673]
- Updated dependencies [d5cd252]
- Updated dependencies [27a1e08]
  - @panneau/protocol@5.0.0-alpha.2

## 5.0.0-alpha.1

### Major Changes

- 3e4f251: Add `@panneau/data`: the `DataAdapter` interface, `createRestAdapter()` with typed errors (`ValidationError`, `ConflictError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`), `If-Match` from item versions and protocol list queries, the Laravel preset (`@panneau/data/laravel`), and TanStack Query hooks with cache invalidation (`@panneau/data/query`).

### Patch Changes

- de03e3d: Add an example test of a full flow with `@panneau/core`: load the definition, list, edit with validation errors, save and get a version conflict.
- Updated dependencies [345e06c]
- Updated dependencies [632b700]
- Updated dependencies [83999da]
- Updated dependencies [2401025]
- Updated dependencies [2565d67]
- Updated dependencies [61da236]
- Updated dependencies [b3c9d6c]
- Updated dependencies [aa02ea8]
  - @panneau/protocol@5.0.0-alpha.1
