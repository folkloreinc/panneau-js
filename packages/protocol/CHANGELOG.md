# @panneau/protocol

## 5.0.0-alpha.88

### Patch Changes

- cc1a224: Review an action before it runs (decision 0145). An action declares `review: true`: its parameters dialog then asks for a review (`"review": true` in the request), and shows what the action will do, as rows in a table, with the rows that will fail or be skipped and why, before it runs with the values that were reviewed. "Back" shows the parameters again, with their values. The action's button is disabled, with the reason next to it, when the review is `blocked` or when no row is ready. `@panneau/protocol` adds `review` to actions, to action requests and to action results (`ActionReview`), and `ParametersDialog` takes `onReview`, and `asksConfirmation()` of `@panneau/core` leaves an action with `review` to that dialog.
- 61f306a: Lists open with the `default` of their filters applied: in the first request, the filter's control and its chip (decision 0144). The defaults apply to a query without filters or search: a URL or a remembered view with a filter or a search (a widget's link, "Show" after an action) opens as it says. The defaults alone aren't written to the URL, and filters the user adds keep them. Removing the value shows every item, kept in the URL as an empty value (`filter[id]=`) that isn't sent to the backend. `ListDefaults` has `filter`, the default values by filter id, which `createList()` reads from the filters of the resolved list and `List` from its `filters`. "All matching" selections and the calendar carry the defaults too.

## 5.0.0-alpha.87

No changes in this release.

## 5.0.0-alpha.86

### Minor Changes

- fe5da0d: Lists show the `itemSubtitle` of items under their title (decision 0140): in the table, the cards and the gallery, on one line, smaller and muted. A long subtitle widens the column of titles up to 24rem, then is cut with an ellipsis, its whole text in its tooltip: it never pushes the other columns out of the list. An empty value shows nothing. `ListView` takes `itemSubtitle`, and gives layouts `getItemSubtitle(item)`; `getListFields()` and `useListFields()` take `itemSubtitle`, so that lists ask for its field (not in the calendar). The list of a resource in the app passes its `itemSubtitle`, and a `list` widget on a resource shows it as the description of each item. The cards of related items, the results of "Go to…" and the descriptions that `list` widgets cut on one line give their whole text as a tooltip. A resource whose title is a number or a code (an order, an invoice) should declare a subtitle that says who or what the item is for.

## 5.0.0-alpha.85

No changes in this release.

## 5.0.0-alpha.84

No changes in this release.

## 5.0.0-alpha.83

No changes in this release.

## 5.0.0-alpha.82

No changes in this release.

## 5.0.0-alpha.81

No changes in this release.

## 5.0.0-alpha.80

No changes in this release.

## 5.0.0-alpha.79

### Minor Changes

- 09b3809: A delete can offer the items that go with the deleted ones (decision 0137): the event created for an order, the variants of a product. An action with `related` lists them, by group, in its dry run; the confirmation of a list and of the header of an item offers each group as a checkbox (unchecked unless the backend offers it checked), whose items can be unchecked one by one ("Choose items"), and the delete runs at once, as before, when nothing goes with the items. The request names the chosen items in `related`, the toast says what went with the items and what was left out ("Left out: 1 event"), and "Undo" puts them back. `@panneau/protocol` adds `related` to `Action`, `ActionRequest`, `ActionResult` (`ActionRelatedGroup`, with the `results` of the chosen items left out) and its `undo`, and to `run_action` of agents; the mock backend takes `deletesWith` (with `exclusive` groups), and the conformance kit checks a delete with related items (`writes.related`).

## 5.0.0-alpha.78

No changes in this release.

## 5.0.0-alpha.77

No changes in this release.

## 5.0.0-alpha.76

### Patch Changes

- b496ed3: Guided flows in the app (decision 0132). The route `{basePath}/flows/{flow}` starts a flow, or offers to continue the user's open run of it, and `{basePath}/flows/{flow}/{run}/{step}` shows a step of a run: its progress, the form of the step, Back, Skip and Continue, with "Finish later" and Cancel in its header. Cancel asks before ending a run that saved items, "Keep them" having the focus, and offers "Delete them" when the run can delete them. A finished run shows what it saved as cards, its message and its links, and "Done" goes back where the flow was started; a list started from its create button highlights the item the flow created. A flow starts from the `flow` widget, now a built-in widget type of `@panneau/protocol`, the `flow` menu entry, the "Flows" group of the palette, with "Continue" for an open run, the menu of the create button of a list with `createFlows`, after its types in a resource with types, and the `flow` actions of a list, which `ActionRunnerProvider` runs through its new `onStartFlow`. `@panneau/data` has `storeFlowRun()`, which keeps a run and refreshes what it changed, the `flow` widgets included.
- 3684ae9: Guided flows in the protocol (decision 0132): a definition can have `flows`, wizards in several steps that the server drives, each step with `fields` or a `component`. A resource's `createFlows` offers flows from its create button, an action of kind `flow` starts one from the header of a list, a menu entry of type `flow` links to one, and a `flow` widget starts or resumes one from a dashboard; `lintDefinition()` checks that each of them names a flow. The schemas of runs and the five endpoints (`/flows/{flow}/runs`, `/flows/{flow}/runs/{run}`, `/flows/{flow}/runs/{run}/steps/{step}`, `/flows/runs`) are in the OpenAPI document. The mock backend answers them with runs in memory, per user, and its `flows` option says what each step saves; the conformance kit checks them. `flows` is a reserved route segment. The app doesn't offer flows yet: it leaves `flow` actions out of the item actions.
- a8e185e: The account page explains how to connect an agent to the MCP server (decision 0135). Under the address of the server in the Connections card, a collapsed "How to connect" section has a tab per client, with the address filled in: Claude on the desktop and claude.ai (Settings, Connectors, Add custom connector), Claude Code (the `claude mcp add` command) and the other clients (the JSON of their configuration), each with a button that copies it. The token is a `YOUR_TOKEN` placeholder that points to the "New personal token" button; the dialog that shows a new token fills the real token in the command and the configuration. The definition can say more with two optional fields of `agents.mcp`: `oauth`, whether the server accepts OAuth, which shows the tab of Claude's connectors (they take no pasted token) and drops the header when the user can't make personal tokens, and `helpUrl`, the site's own instructions, which the section links to instead of its tabs. The server takes the name of the Panneau in lowercase letters, digits and dashes in the clients.
- 32fbd48: A resource can have `help`: how it works, for the people who use it (decision 0134). It is plain text, with paragraphs separated by a blank line and lines that start with `- ` as a list. The app shows it behind a help button, first among the actions of the header of the list and of the form, in a popover. Nothing shows without it.

## 5.0.0-alpha.75

### Patch Changes

- cd22d60: An item can give the URL of its page on the site, `siteUrl`, and the app shows a built-in "View on site" action (`visit`) on the items that have one, in their row and in their header, which opens the page in a new tab (decision 0131). The definition declares nothing; a declared action with the id `visit` changes its label, icon or placement. The protocol has `SITE_URL_KEY`, `VISIT_ACTION` and `getSiteUrl()`, `lintDefinition()` reserves the field name `siteUrl`, and the mock backend keeps the `siteUrl` of its items.
- b6a59fa: The mock backend applies a `relation` filter to values that are references: `filter[venue]=1` keeps the items whose `venue` is `{ "id": "1", … }`, or a list that holds it, as well as those whose value is `1`. The `usages` panel and the relation filters of a list now count the right items on the mock.
- cc59636: A `number` field takes `settings.grouping: false` to write its value without a thousands separator, in the form and in lists: a year reads `2026`, not `2,026`. The protocol describes it in `NumberSettings`, which `validateDefinition()` checks.
- aaf09bd: A `toggle` filter shows as on for `1`, `on` and `yes`, in any case, as well as `true`, as a backend reads a boolean: a link to `?filter[upcoming]=1` now shows its switch on. The protocol documents the values.

## 5.0.0-alpha.74

No changes in this release.

## 5.0.0-alpha.73

No changes in this release.

## 5.0.0-alpha.72

### Patch Changes

- 106f962: A list filter can have no control: `"control": false` (decision 0129). Such a filter shows neither in the toolbar, nor behind "More filters", nor in the sheet of a narrow list, but its value, set by a link or the URL, still filters the list, shows as a chip that removes it, and counts in "Filtered". A `relation` filter without a control still resolves the labels of its ids for its chip. A list whose only filters have no control shows no toolbar for them. The key is additive: a client older than this release shows the control.
- 80fdb11: A built-in `usages` panel for the sidebar of a form (decision 0130): `{ "type": "sidebar", "label": "Used in", "panel": "usages" }` shows where the item is used. Its sources are the `relation` filters of the other resources that the user can list whose `resource` is the item's; `props.sources` keeps some of them, in order (`articles`, or `articles:author_id`), and ignores unknown names. Once the panel shows, it asks each source for five items filtered on the item, with their titles only, and shows the count, links to the items and "See all N" to the filtered list; a failed source says so with Retry while the others show. Collapsed, while the sidebar is collapsed before the form on a phone or not placed yet, and in a create form, it asks for nothing. It also shows in the panel over a page where a relation field edits its item, with its links in a new tab. `@panneau/ui` has `useAsidePanelShown()`, which says whether the content of an aside panel shows (`false` until an `AsideLayout` with `narrow="before"` knows where its aside goes), and `@panneau/intl` the `usages*` messages in English and French. A client older than this release renders the panel's children. The media picker leaves out the filters with `"control": false`.

## 5.0.0-alpha.71

### Minor Changes

- 957772b: Set the row limit of a dashboard `table` widget with `settings.maxRows` (decision 0128): a positive integer, or `null` for no limit. Without it, a table keeps its 8 rows (`WIDGET_TABLE_MAX_ROWS`), so existing definitions are unchanged. It applies to the data of a table and to its `settings.rows` on resources: the schema of a widget refuses more `rows` than the limit, `getWidgetSources()` cuts them at it, `checkWidgetData()` takes it as a third argument (`{ maxRows }`, 8 without it), `getTableMaxRows(widget)` reads it, and lint, the mock backend and conformance check it. The OpenAPI document and the JSON Schemas no longer have `maxItems: 8` on `settings.rows` and `TableWidgetData.rows`: their descriptions say the rule, which JSON Schema can't express.
  
  **Older clients don't cut at 8, they fail:** a client before this release refuses a whole definition with a `table` of more than 8 `settings.rows` (the admin doesn't load), and draws the error of a table widget whose data has more than 8 rows. A backend should send more than 8 rows only once its clients are on this release.

## 5.0.0-alpha.70

### Patch Changes

- 2fbb13f: A filtered list says so where it is read (decision 0127). In the table, the header of the column a filter filters has a funnel while the filter has a value, named after it ("Filtered by Site: Québec"), which opens a menu that clears it: the column with the id of the filter, or the one named by the new `"column"` of a filter. Next to the range of the pagination, or under the items of a list without one, the list says "Filtered", with "Clear filters", which leaves the search. `ListLayoutProps` has `getColumnFilters`, and `Pagination` and `CursorPagination` have `note`.

## 5.0.0-alpha.69

No changes in this release.

## 5.0.0-alpha.68

### Patch Changes

- 22f72fa: A `link` action with `"newTab": true` opens in a new tab, without access to the admin (`target="_blank"`, `rel="noopener noreferrer"`), such as the page of an item on the site (#640). Its buttons and the items of the menus of rows and of the toolbar are links with that target, as are the links of actions to other sites, which buttons already opened in a new tab. Without a link (a `route` that the app doesn't resolve), `ActionRunnerProvider` opens it during the click: `onNavigate` gets `{ newTab: true }` as its second argument, and its default opens URLs with `window.open()`. The "Go to…" palette opens such an action of the current item in a new tab too.

## 5.0.0-alpha.67

No changes in this release.

## 5.0.0-alpha.66

No changes in this release.

## 5.0.0-alpha.65

### Patch Changes

- 5ebc0ae: The results of "Go to…" and the cards of relation fields show the image of items whose `itemImage` names a localized field (an image per locale), as lists already did: the image of the interface's locale in "Go to…", or else of the first locale that has one. The cards of relations, which don't know the locale of the interface, take the first locale that has one.
  
  - `@panneau/protocol`: `getItemImageValue(value, locale?)`, in `@panneau/protocol/runtime`, gives the image of an `itemImage` value to read with `getImageUrl()`: the value itself, or for a localized field the image of the locale, else of the first locale that has one.
  - `@panneau/lists`: `ListView` uses it in place of its own helper.

## 5.0.0-alpha.64

### Patch Changes

- 52a341a: Invitations (#647, decision 0124): with `auth.invitations`, a user that the backend invited without a usable password opens the link of their email on a page of the app, `{basePath}/auth/invitation?token=…&email=…` (`AUTH_PAGE_PATHS.invitation`). The page shows the email, read only, asks for a password twice, and sends `{ "token", "email", "password" }` to `POST /auth/invitation`: the backend answers `204` and logs the user in, and the app opens its home page. A link that expired or was already used (a `422` with `errors.email` or `errors.token`, as the token of a password reset) says so, with a way to the login page.
  
  - `@panneau/protocol`: `auth.invitations` in the definition and the boot config, `AUTH_PAGE_PATHS.invitation`, the `acceptInvitation` operation in `openapi.json`, the `auth.invitation` conformance check, and invited users in the mock backend (`invited: true`, a `MockMail` of kind `invitation`).
  - `@panneau/data`: `DataAdapter.acceptInvitation()`, optional, implemented by the REST adapter, and its `InvitationAcceptance` type.

## 5.0.0-alpha.63

No changes in this release.

## 5.0.0-alpha.62

### Minor Changes

- 2a4eb8a: An item can have a page of its own, with widgets (#638, decision 0123). A resource with `"open": "show"` opens its items at their show route, a full-width page: the item's title, the way back to its list, its actions and a period in the header, then the widgets of its `show` in the grid of a dashboard, then its fields (unless `show.fields` is `false`). Without widgets, it is a read-only page of the item's fields. Every link to an item goes there (rows, search, recent items, list widgets, relations, the item just created), with the period of the list; rows have no "View".
  
  - `@panneau/protocol`: `open: "show"` and `ResourceShow` (`widgets`, `period`, `fields`); the routes `GET /resources/{resource}/{id}/widgets/{widget}`, with the period of decision 0084, and `GET /resources/{resource}/{id}/header`, the light read of a page without fields (`getItemHeaderKeys()`), in the OpenAPI document, the mock backend (`MockWidgetContext.item`) and the conformance kit (`item.widgets`, `item.header`); conformance checks have `warnings`, which don't fail them, and the kit warns when no widget of the page of an item ever answers; `lintDefinition()` checks the widgets and the period of `show`; `readItemWidgetDataQuery()`.
  - `@panneau/core`: `getOpenMode()` gives `'show'`; the rows of such a resource have no `show` action.
  - `@panneau/data`: `DataAdapter.getItemWidgetData()` and `DataAdapter.getItemHeader()` (the REST adapter has them), `useItemWidgetData()`, `useItemHeader()` (the whole item without `getItemHeader()`), their query options, and `queryKeys.itemWidget()` and `queryKeys.itemHeader()`, under the key of the item; a save of an item refreshes its header and its widgets; `usePrefetchItem()` takes `{ header: true }`.
  - `@panneau/app`: the page, its loading, not-found and forbidden states; a widget refused for the item is hidden, and when a source fails (`503`), the page says at once, without retrying, that the numbers are unavailable; other errors retry as the host's query client says. Without `getItemWidgetData()` in the adapter, widgets with data of their own are left out. Going from the list to an item, or from an item to another, moves the focus to its title and starts at the top, and the list gets its scroll back, with the focus on the item's link. The title of a row prefetches the header of the item when its page has no fields.
  
  An older client reads `"show"` as `"edit"`.

## 5.0.0-alpha.61

### Minor Changes

- 091b2fb: **Breaking:** the Zod schemas of `@panneau/protocol` move out of its main entry point, to `@panneau/protocol/schemas`, so that Zod's own types are no longer part of Panneau's public API (#554). The main entry point keeps the types (`Definition`, `Field`, `Item`…), `validateDefinition()`, `validateBootConfig()` and the other helpers.
  
  - The schemas keep their names, and `@panneau/protocol/schemas` exports their types too: `import { Definition } from '@panneau/protocol/schemas'`, then `Definition.parse(body)` returns a `Definition`. Each schema is typed as a `z.ZodType` of its type: what it parses follows semver; how it is built with Zod (`.shape`, `.extend()`) doesn't.
  - To upgrade, import the schemas you use as values (`Definition.parse()`, `Theme.safeParse()`) from `@panneau/protocol/schemas` instead of `@panneau/protocol`. Type imports don't change.
  - `namedSchemas`, `createSchemaRegistry()`, `agentToolSchemas` and `widgetDataSchemas` are no longer exported. `AGENT_TOOLS` and `AGENT_MAX_PER_PAGE` stay in the main entry point.

## 5.0.0-alpha.60

No changes in this release.

## 5.0.0-alpha.59

### Minor Changes

- 7c8b6c0: `runConformance()` checks the paths of the errors of nested fields, with `writes` (decision 0122, #557): the new check `update.nested` sends a group, a block of each type of a repeater and each item of a localized repeater without a field they require, and expects a `422` with an error at the path of that field (`seo.description`, `blocks.1.body`, `asides.fr.0.text`). A resource without such a field skips it. Until now only the parts of a top-level `address` and `link` were checked.
  
  `checkValues()` takes `blockTypeSets`, the shared block types of the definition, for repeaters whose `typeSet` isn't resolved into `types`. The mock backend passes its own: it now checks the blocks of a repeater that names a set.
- d11e48f: **Breaking:** `getPathSteps()` of `@panneau/protocol/runtime` is the one of the traversal of nested fields (decision 0122, #557). It takes the traversal's options, and the values when they are known: `getPathSteps(fields, path, { locales }, values?)`. It returns one step per segment of the path instead of one per field (`{ kind: 'field', name, field }`, `{ kind: 'locale', locale }`, `{ kind: 'index', index, type? }`, `{ kind: 'part', key }`), and `null` instead of `[]` for a path that names no field. With the values, a block gives the fields of its type; a path into a part of an `address` or of a `link` has steps; an index is no longer optional after a list.
  
  `@panneau/forms` reads the locales to mark on the language switch and whether a form has a localized field through the traversal. Three fixes come with it, in the error summary of a form and in the messages of the rules:
  
  - a field that two block types share is named, and its `min` and `max` worded, by the type of its block, not by the first type that has it. `formatError` of `createForm()` gets the values of the form as a third argument, and the function of `useFormatRuleFailure()` takes them;
  - an error at a part of an `address` or of a `link` is named by its labels (`Venue › Postal code`) instead of its path (`venue.postalCode`);
  - errors are listed in the order of the locales at any depth (`blocks.0.caption.fr` before `blocks.0.caption.en`), not only for a top-level field.
- a543922: `@panneau/protocol/runtime` exports one traversal of nested fields, with the steps and the paths of the server's (decision 0122, #557): `walkValues()` visits each value of each field, a localized field once per locale, then the fields of a group and of each item of a list, with the fields of its block type; `walkFields()` visits the fields without values, with `*` paths (`blocks.*.*.image`); `getFieldParts()` gives the parts of an `address` and of a `link`. A shared fixture, `schema/traversal.json`, runs against it and against the traversal of laravel-panneau. Nothing uses it yet.

### Patch Changes

- e47b9ec: `checkValues()` walks nested fields with `walkValues()` instead of its own walk (decision 0122, #557). Its signature doesn't change. With `locales`, it now checks a localized value in those locales only, as the server does: a locale that the value still has and the panel no longer does (`title.de`) was checked by the client and dropped by the server, and gave a failure that no input could fix.

## 5.0.0-alpha.58

No changes in this release.

## 5.0.0-alpha.57

No changes in this release.

## 5.0.0-alpha.56

No changes in this release.

## 5.0.0-alpha.55

### Minor Changes

- 701b67c: Dashboard pages with params, and items that open a page ([decision 0120](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0120-dashboard-pages-with-params.md)):
  
  - A dashboard page with `params` (`{basePath}/pages/content-stats/{content}`) asks the backend for them first, `GET /dashboard/pages/{page}?params[content]=42`: its title, or the not-found or forbidden page. Its widgets get the same `params[content]=42` with their data, next to the period. `useDashboardPage()` and `getDashboardPage()` of `@panneau/data`, `params` in `WidgetDataRequest`, `readPageParams()` (each param once, at most `PAGE_PARAM_MAX_LENGTH` characters), `pages` in the mock backend, and a conformance check, `dashboard.pages.params`.
  - `"open": "page:content-stats"` on a resource: a page with one param that gets the item's id. List rows, the global search, recent items, `list` widgets and the links of `relation` fields go there, with the list's period; the `show` action still opens the details. Without the page for the user, or with `abilities.view: false`, the item opens as with `edit`. Older clients read the value as `edit`. `getOpenPage()`, and `getOpenMode()` of `@panneau/core` returns `page`.
- 05550b5: Resolve localized values one way, and load Panneau's messages one way (#559).
  
  - `@panneau/protocol/runtime` exports `getLanguage(locale)` (`fr` for `fr-CA`) and `getLocalizedValue(value, locale, filled?)`: the value in the locale, its language, then the first filled one. Lists, the repeater's item headers, link labels and credits use it. **Credits now fall back to the language of a regional locale:** in `fr-CA`, a role `{ en, fr }` shows its `fr` text, not whichever comes first.
  - **Breaking:** `getLocalizedValue` is no longer exported by `@panneau/lists`: import it from `@panneau/protocol/runtime`.
  - **Breaking:** `fieldsPlugin` and `listsPlugin` no longer have `locales`, so `loadMessages(registry, locale)` of `@panneau/core` no longer returns Panneau's catalog as plugin messages. `PanneauRoot` and `createPanneauApp()` already load Panneau's messages. An app with its own `IntlProvider` adds them to its messages with `loadPanneauMessages(locale)` of `@panneau/intl`, which loads only the language shown.
  - `@panneau/intl` now depends on `@panneau/protocol`. The docs recommend `loadPanneauMessages()` for an app with its own `IntlProvider`, and say that `withPanneauMessages()`, `en`, `fr` and `panneauMessages` put every language in the app's bundle.
- 56fd301: Failed rules become messages in one place, translated (#558, decision 0118).
  
  - **`ListView` translates the messages of the rules** that a value edited in place fails, without a `formatError`. It uses the fields of its columns.
  - **Breaking:** `useFormatRuleFailure()` moved from `@panneau/forms` to `@panneau/fields`. Import it from there.
  - **Breaking:** `@panneau/core` has no UI text. `ruleMessages`, `formatRuleFailure()` and `RuleMessageValues` are gone. Without a `formatError`, `createForm()` and `useForm()` show a failure's own `message` or the name of its rule (`required`). Pass `useFormatRuleFailure(fields)` of `@panneau/fields` for translated messages, as `Form` of `@panneau/forms` does.
  - `@panneau/protocol/runtime` exports `getPathSteps(fields, path)`: the fields along a dot path, with the locale or the item index of each step.
  - The account page of `@panneau/app` shows its errors in the language of the interface.
- cb39961: Text and no data in the built-in dashboard widgets ([decision 0119](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0119-text-and-no-data-in-widgets.md)):
  
  - `settings.wrap: true` on a `list` widget shows the whole description of each item, wrapped, instead of one line cut with an ellipsis. An item whose `url` is on another origin opens in a new tab.
  - A `table` widget takes columns of text: `{ "key", "label", "type": "text" }`, whose cells are strings (or `null`), written as they are and aligned to the start. They count in the 6 columns of a table.
  - The `value` of a `metric` widget can be `null`, for no data: drawn as "—", read "No data", with its help, and without its change, trend, target or parts. A 0 stays a 0.
  - `@panneau/ui`: `Tile` takes `descriptionLines` (`1` by default, a number of lines, or `'all'`), and `Stat` takes `value={null}` for no data.

### Patch Changes

- 8fb43dd: Export the types that public signatures use: `JsonObject`, `WidgetLike`, `DashboardsOf` and `SummariesOf` from `@panneau/protocol` (the last three also from `@panneau/protocol/runtime`), `Connection` and `Values` from `@panneau/protocol/mock`, `LineChartSeries` from `@panneau/ui`, `NamedIconLoader` from `@panneau/ui/named-icons`, and `RelationSearchResults` from `@panneau/fields/relation`.
- 665b5b6: `checkValues()` checks the sub-fields of a localized group or repeater in each locale (`gallery.fr.0.caption`): a localized field used to stop after its own rules, so these sub-fields were never checked on the client.
- 94d89c7: Recognize `file` as a built-in field type.
- b16ac84: The `required` rule of a localized field can name its locales: `{ "rule": "required", "locales": ["fr"] }`, as laravel-panneau's `requiredLocales()` sends it. The other locales are optional: `checkValues()` doesn't require them, their inputs have no required mark, the language switch doesn't mark them as missing, and an empty one is a translation to add. Without `locales`, every locale is required, as before. New: `getRequiredLocales(rule)` in `@panneau/protocol/runtime`, `isRequired(field, locale)` in `@panneau/fields`, and the `requiredLocales` prop of `LocalizedField`.

## 5.0.0-alpha.54

### Minor Changes

- e65232f: The definition can have a `logo`, the URL of an image of the site's logo. The shell draws it in the square of the logo, in the sidebar, the top bar of the dock and the skeleton at boot, instead of the first letter of the site's name.

### Patch Changes

- 50f8638: The protocol describes a sixth tool of agents, `upload_file` (decision 0115, built by folkloreinc/laravel-panneau#304): `AgentUploadFileArguments` (`name`, and optionally `resource`, a media library, and `values`, never the `file`) and `AgentUploadFileResult` (`{ resource, name, method: "PUT", url, expiresIn }`), in `AGENT_TOOLS` (it writes), `agentToolSchemas` and `agents.schema.json`. The tool takes no file: the agent sends it as the body of one `PUT` to the signed `url`, which answers the new media. `AgentToolName` has one more name: code that maps every tool handles it.

## 5.0.0-alpha.53

No changes in this release.

## 5.0.0-alpha.52

No changes in this release.

## 5.0.0-alpha.51

No changes in this release.

## 5.0.0-alpha.50

### Patch Changes

- 24c9683: Agents read lighter lists, and an example of compound values (#489): the items of `find_items` leave out `abilities` (`AgentListItem`, which `AgentFindItemsResult` now holds), and `get_item` still gives them. The HTTP list and search keep `abilities` required. A field described to an agent (`AgentField`) has an optional `example`, the value `save_item` takes, for the fields whose value isn't a plain scalar (a `money`, a `daterange`, an `address`, a `link`).
- 627a778: The connections of the account (#504, decision 0113): `Connection` (a personal token or an OAuth client of the user, with `write`, `createdAt`, `lastUsedAt` and `expiresAt`), `ConnectionsResponse`, `ConnectionTokenRequest` and `ConnectionTokenResponse`, and their three operations in `openapi.json`, with `agents.mcp`: `GET /account/connections`, `POST /account/connections/tokens` (`201` with the token once; `409` when the account can't make one; `422`; `423`) and `DELETE /account/connections/{connection}` (`204`; `404`; `423`). The definition's `agents.mcp` takes `tokens`, whether the user can make a personal token: without it, clients assume they can't. The mock backend answers the three endpoints when its definition has `agents.mcp` (`MockUser.connections` gives the first ones), and the conformance kit checks the list (`account.connections`).

## 5.0.0-alpha.49

### Patch Changes

- da59be7: The protocol describes the tools of agents (decisions 0090 and 0106): `AGENT_TOOLS` names the five tools (`describe`, `find_items`, `get_item`, `save_item`, `run_action`) and whether each one writes, and each has the schema of its arguments and of its result (`AgentDescribeArguments`, `AgentFindItemsResult`, `AgentSaveItemArguments`, `AgentConfirmationRequired`…). `AgentResourceDescription` is a resource as `describe` answers it to an agent: its fields, types, filters, sorts and actions, without what serves a UI. `@panneau/protocol/agents.schema.json` is their JSON Schema, which `createAgentsJsonSchema()` writes. A resource has an optional `description`, one sentence that says what it holds, and a definition an optional `agents` (`mcp.url`, `assistant`).

## 5.0.0-alpha.48

### Patch Changes

- 9298806: "Copy from …" for localized fields, and an optional language switch for a form. An empty language of a localized field can be copied from a filled one, which makes the form dirty like any edit. A form can ask for one language switch above its fields: `form.languageSwitch: true` on a resource in the definition, or `languageSwitch` on `FormView` and `Form`. It sets the language of every localized field at once, says which languages have errors or miss required values, is remembered by the browser for every form with the switch, and moves to the language of an error reached from the summary or after a failed save; a field can still switch on its own until the form's switch changes again. Without the setting, the default, each localized field keeps its own switch only, as before. `@panneau/fields` exports `ContentLocaleContext`, `useContentLocale()` and `useFieldLocale()` (decision 0108).

## 5.0.0-alpha.47

### Minor Changes

- 060c1e9: Relation fields reach every result, say how many there are, and show where each item stands (#436, decision 0103). The picker loads the next results as its list scrolls to the end, and says "20 of 45 results" when the source counts them: a `RelationSource` can give `searchPage(resource, query, { signal, next })`, which `createRelationSource()` does from the `meta` of the list (page numbers or cursors). A resource can name the field that holds the state of its items with `itemStatus`, a new optional setting of the protocol, usually a `select` with tones: results and cards show its label as a badge in its tone (`RelationReference.status`). The empty single field now takes the width of its column, as its card does, and its list is as wide (#410). `ComboBox` takes a `badge` on its items, `onLoadMore` and `isLoadingMore`, and a `footer`.

### Patch Changes

- 35b9955: Fields, columns, filters and pages without a `label` show their key made readable instead of the key as written: `published_at` reads "Published at", `author_id` reads "Author", `seo.title` reads "Seo title". The same fallback names fields, list columns, filters and their chips, sort options, the columns menu, the details of an item, the error summary and the conflict dialog of a form, inline editing, the filters of the media picker, and the pages in the navigation and the "Go to…" palette. A label given by the definition is shown as given, an empty one included. `@panneau/protocol/runtime` exports the fallback: `humanizeKey()`, `labelOrKey()` and `getFieldLabel()`.
- a55f51b: Confirmations and toasts of actions name the item or the resource (decision 0062). The confirmation of the built-in `delete` names what it deletes in its title: "Delete “Spring contest”?", "Delete 3 articles?"; the confirmation of another action says it in its message: "“Archive” will apply to 3 articles.". `ConfirmDialog` takes `itemLabel` (the title of the item) and `labels` (the resource's singular and plural), and `ListView` takes `resourceLabel` for its confirmations: the app passes them, by the `itemTitle` and `label` of the resource. An action that fails from the header of an item names it: "“Archive” failed for “Spring contest”.". The mock backend's delete writes the message we want backends to write: "“Spring contest” deleted.", "Page deleted.", "3 pages deleted.", in place of "1 deleted.". New messages in `@panneau/intl`, in English and French: `confirmDeleteTitle` and `confirmMessageFor` of `listsMessages`. `ConfirmDialog` loads its dialog with `import()` when a confirmation first opens, out of the JavaScript of the first page.
- 7e99405: A definition can turn on the shortcuts of a `date` field: `settings.shortcuts` lists `today`, `yesterday`, `tomorrow`, or dates worked out from today or from another date field of the same object (`{ "label": "A year after the start", "from": "starts_on", "years": 1 }`), disabled while that field is empty. A single `select` with more than 10 options, or with `settings.search: true`, is a combo box whose options are filtered as the user types, with the same value; `settings.search: false` keeps the dropdown. The protocol describes both settings (`DateSettings`, `DateShortcut`, `SelectSettings`, `DATE_SHORTCUTS`), and `validateDefinition()` checks them.
- 8ad5274: Rich text: ⌘K (Ctrl+K elsewhere) opens the link dialog on the selection, rather than the app's "Go to…" palette, which still opens outside the editor. The tooltips of the toolbar name the shortcut of their button (⌘B, Ctrl+Shift+8), and buttons have `aria-keyshortcuts`; `RichTextButton` takes a `shortcut`. With a `resource`, a `richtext` field links to items of the site: its link dialog searches them with the relation source, as `page` links of `link` fields do, and still takes a URL (decision 0107). Such a link is `<a href="…" data-page-id="12" data-page-resource="pages">`, and the backend writes the item's URL in `href`. `@panneau/fields/link` exports `PagePicker`. HTML kept as it was written now says what it is ("Embedded video", "Embedded post", "Table", "Image") with its provider and URL, a video of a known provider shows a player drawn in its place, and its element (`figure.media`) is in a tooltip; `HtmlNodeOptions` takes `labels` by `KeptHtmlKind`.
- 55eced0: Users choose the density. The user's menu has "Density" after "Appearance": Compact, Comfortable, and Default, the density of the definition's theme, checked until the user picks another. "Go to…" offers the same choices. The browser remembers the choice, like the color scheme (`panneau:density`). With the `auto` density, touch screens keep the touch density whatever the user chose, and have no choice. `theme.lockDensity: true` in a definition hides the choice and ignores one kept in the browser.
- d256517: List filters say which are active, keep the secondary ones in "More filters", and fit a phone. A filter control with a value is marked, in the tones of what is selected (`--panneau-selected-*`), with a button that clears it. A filter of the definition shows first in the toolbar with `"primary": true`; the others are behind a "More filters" button, with the count of those that are active, and without any `primary`, the first 3 show first. A filter with a value keeps its chip under the toolbar. In a narrow list (a phone), every filter is behind one "Filters" button with the count of the active ones, which opens them in a sheet, next to the search. The page sizes of a list are a setting of the resource: `perPageOptions` of its list, 10, 20, 50 and 100 by default, which `resolveList()` of `@panneau/core` now gives (`DEFAULT_PER_PAGE_OPTIONS`) and the app offers. A page size the browser remembers for a list that it no longer offers falls back to the list's `perPage`.
- 4686a26: Repeater and blocks (decision 0109). Each item has "Duplicate", which adds a copy right after it, expanded, with the focus on its header. Between two items, a control that shows on hover and keyboard focus adds an item there, or opens the menu of block types. That menu shows each type's `icon` and its new `description`. A repeater's `settings.itemTitle`, or a block type's `itemTitle`, names the field (`"title"`) or the template (`"{first_name} {last_name}"`) that titles each item; `RepeaterSettings` describes the settings of a repeater, and `validateDefinition()` checks them. The built-in repeater now loads with its first use, as the other heavy field types do: the first page of an app doesn't load it.

## 5.0.0-alpha.46

No changes in this release.

## 5.0.0-alpha.45

### Minor Changes

- b4d79ec: Breadcrumbs in the page header (decision 0093). `@panneau/protocol`: resources and pages take an optional `parent`, a page of `pages` (or for a page, a resource: `{ "resource": "jobs" }`), which `lintDefinition()` checks. `@panneau/ui`: a crumb of `Breadcrumbs` whose `label` is `undefined` is a skeleton, and the current page's label is cut before its parents'. `@panneau/app`: `PageHeader` takes `parents`, by default those of the route the app renders; one parent is the link above the title, two or more are breadcrumbs from 48rem of the root and a link to the nearest parent below it, with `crumbLabel` and `isLoading` (a skeleton for the title and its crumb). `back` is deprecated: use `parents={[back]}`. The title of an item's form is a skeleton while the item loads, the title of the tab names the parents, and a resource or a page that isn't in the menus keeps its nearest parent there current.
- 9dc08d7: Lists ask for the fields they show, and relation fields resolve their ids in one request. `@panneau/lists`: `useListFields()` gives the fields that a `ListView` shows of its items (its columns shown, the title and the image of items, the field of the calendar), and `getListFields()` computes them, for the `fields` of the list query; `undefined` with a column that has `render` or a layout that isn't built in. `@panneau/app`: the list of a resource sends them. `@panneau/fields`: `createRelationSource().resolve()` asks for the ids of every field of a form in one list query on `filter[ids]` (by groups of 100), instead of a `get()` per id, keeps the items in its new `items` option (the item queries of the query client, in the app), and has a new `peek()`, the reference of an item it already has; `useRelationReferences()` no longer keeps a cache of its own, and `RelationListAdapter` no longer has `get()`. `@panneau/data`: lists and items stay fresh for 30 seconds, until a mutation invalidates them. `@panneau/protocol`: `MAX_PER_PAGE` (100), the most items a page has: `perPage`, `perPageOptions` and `calendar.perPage` of a list are at most 100, the mock backend caps `perPage` there and gives the fields of `fields` only, and the conformance checks both (`list.per-page`, `list.fields`, where a backend can also give the values of `itemTitle` and `itemImage`).

### Patch Changes

- 0bbbeea: `GET /resources/{resource}/aggregate` documents its limits: a `422` keyed by `measure` or `group` for an aggregate over too many items, and a `429` with `Retry-After` when a user asks too often.
- 0f82abf: The conformance kit and the mock backend are split into one module per domain (auth, context, lists, search, aggregates, dashboards, uploads, actions…). Nothing changes for users: the same checks, with the same ids and in the same order, and the same responses.

## 5.0.0-alpha.44

### Minor Changes

- 07c2ed8: Shared block types (decision 0094): the definition can share lists of block types in `blockTypeSets`, and a `repeater` can name one with `typeSet` rather than repeat its `types`. `validateDefinition()`, `validateBootConfig()` and the REST adapter's `getDefinition()` resolve them into `types`, the same array for every repeater that names a set, and `resolveBlockTypeSets()` does it for a definition validated otherwise. A missing set, a field with both `types` and `typeSet`, and a set that holds itself are issues of the definition.

## 5.0.0-alpha.43

### Minor Changes

- 2136caf: Actions in their tones (decision 0091). An action can declare a `tone`, a tone of the theme, which colors its icon in rows and outlines its button in the header of an item (its form and its panel). Without one, the built-in actions keep their colors (`show` `info`, `edit` `accent`, `restore` `success`), a `link` whose URL leaves the admin, such as the page of an item on the site, is `info`, and the others stay `neutral`; an action that destroys is always `danger`. In the header of an item, an action with a tone is outlined in it, without a fill, and the neutral ones stay secondary buttons. `getActionTone()` is exported by `@panneau/lists`. The toolbar and the selection don't change.

## 5.0.0-alpha.42

No changes in this release.

## 5.0.0-alpha.41

No changes in this release.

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

## 5.0.0-alpha.39

No changes in this release.

## 5.0.0-alpha.38

### Minor Changes

- 6c3dd8d: Image fields without transforms (decision 0087). A `media` or `image` field can say that its values keep no transform for one use: `"transforms": false`, which `laravel-panneau` writes for `transforms(false)`. An `image` field without transforms has no Edit action, no editor and no crop step: it shows each image as the media is, and drops the `transform` of the values it sends. `ImageField` and `ImageOptions` take `transforms`, which `getImageOptions()` reads. `lintDefinition()` reports `ratios` and the `crop` rule on a field without transforms. The codemods pass `transforms` to `ImageField`.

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

## 5.0.0-alpha.36

### Minor Changes

- c2b7df7: Add a language switcher to the shell (decision 0083). The definition can list the languages of the interface in `interfaceLocales`, each with its label and the URL that switches to it. With two or more, the sidebar has a language button beside the appearance's, the dock's user menu a "Language" section, and "Go to…" a command for each other language. Choosing one goes to its URL with `next`, the page to come back to. The protocol documents `GET /locale/{locale}` as an optional endpoint for that URL.
- 6441b21: **Items open in their form by default (decision 0082).** `edit` is now the default of a resource's `open`: the title of an item opens its edit form, its show route redirects there, and rows show "Edit" without "View". The panel of an item's details is now a choice of the resource, `"open": "panel"`, for items read more than edited or shown with their preview. An item the user can't update still opens in the panel. `getOpenMode()` returns `edit` unless the resource says `panel`, and clients treat an `open` they don't know as `edit`.
  
  **Breaking:** a definition without `open` used to open items in the panel. To keep it, set `"open": "panel"` on the resource.
  
  Also fixes the show route of an item that opens in its form when its fetch fails (`403`, `404`): the page showed nothing, as the panel's refetch made it wait again. It now shows the panel with the error.

## 5.0.0-alpha.35

No changes in this release.

## 5.0.0-alpha.34

No changes in this release.

## 5.0.0-alpha.33

### Patch Changes

- 16fd93b: Menus can have collapsible groups and emphasized entries (decision 0079). A `group` with a label and `"collapsible": true` has a button for its title in the sidebar, which shows or hides its links; the browser remembers the user's choice. `"collapsed": true` starts it closed, unless it holds the current page. `"emphasis": true` on a `resource`, `page` or `link` shows its label in bold, in the sidebar and the dock. New sidebar tokens: `link-emphasis-color` and `link-emphasis-weight`.

## 5.0.0-alpha.32

### Patch Changes

- 5de54d2: `user.resource` can be `null`: the user has no item they can edit in a resource of users, such as a user outside the resource's scope who reaches the admin by another rule. The app then shows no link to the user's profile in the sidebar and the dock, where it opened a page that wasn't found (folkloreinc/laravel-panneau#202). Without `user.resource`, the app still looks for a resource `users`.

## 5.0.0-alpha.31

No changes in this release.

## 5.0.0-alpha.30

No changes in this release.

## 5.0.0-alpha.29

### Patch Changes

- b9c9189: One aside next to lists and forms (decision 0074). `@panneau/ui` has `Aside`, the column next to the main content of a page or a form, made of `AsidePanel`s, and `AsideLayout`, which places it: beside the content from 56rem of the layout, where it stays in view as the page scrolls, and below the content or over it on narrower layouts. A button widens it, panels with a title collapse, and the browser remembers both under a key (`usePreference`, which moves from the app to `@panneau/ui`). Its look comes from the new `aside` component tokens.
  
  The item panel of lists is an `Aside`: it goes beside the list from 56rem of the list's column, and its close button is labelled "Close". The `--panneau-item-panel-*` tokens and `itemPanelTokens` of `@panneau/app` are gone: set `--panneau-aside-*` instead. The classes of the panel's header, toolbar and body are now those of `.panneau-aside`, and `.panneau-form-layout`, `.panneau-form-sidebar` and `.panneau-form-with-sidebar` give way to `.panneau-aside-layout` and `.panneau-aside`.
  
  The `sidebar` nodes of form layouts are panels of an `Aside`: a card that stays in view as the form scrolls. A `sidebar` with a `label` has a title, which the user can collapse unless `collapsible: false`, and `collapsed: true` starts it collapsed. It opens to show an error. `Form` takes `sidebarStorageKey`, under which the browser remembers its collapsed panels; the app sets it per resource.
- d417492: A dock, in place of the sidebar (decision 0076). With `theme.navigation: "dock"` in the definition, the app shows the `main` menu in a dock at the bottom of the window instead of the sidebar: a raised pill from the `lg` width, where groups open their links in a menu, then "Go to…", the queued action runs and the user's menu (profile, color scheme, log out). On phones, it is a bar of tabs with the first entries and "More" for the others. A bar at the top keeps the site and the current context. `@panneau/protocol` adds `navigation` (`sidebar`, the default, or `dock`) to the definition's theme, and `@panneau/app` exports `dockTokens` (`--panneau-dock-*`). The footer of forms, asides beside the content and toasts stay above the dock (`--panneau-frame-bottom`). Menu items that are links are no longer underlined.
- 51599d6: The panels of a form's sidebar, defined by the resource (decision 0075). A `sidebar` node of a form layout with a `panel` is a block of the app or of a plugin, which gets the node, the form, its fields and its children rendered (`FormPanelProps`), with the node's `props`. A panel that no component provides renders its children.
  
  - Plugins register panels under `panels`, a new kind of `@panneau/core`, and `Form` takes `panels`. In the app, `useFormPage()` gives a panel the resource and the item of its form.
  - Built-in panels: `save` (the state of the form and its Save button) and `errors` (the errors after a failed save) in `@panneau/forms`, which show beside the form only, where the form then has no footer nor summary at the top; `publication` in `@panneau/forms/publication`, with Publish and Unpublish buttons that set the publication and save; `actions` in `@panneau/app`, which takes the actions of the item out of the page header.
  - `AsidePanel` takes `isBesideOnly`, and an aside hides its empty panels.
  - The `pages` of the protocol's example have a sidebar with these panels.
- ef36326: Resource types (decision 0077). A resource's `types` are now `ResourceType`s, with a `description`, an `icon` and `abilities`: `abilities.create: false` keeps a type out of the choices when creating (a singleton such as the home page). Items of a resource with types have a `type`, which a create sends and updates ignore, and their fields are those of the resource, then those of their type. `lintDefinition()` lets `form.layout` name the fields of the types, checks their references, and reports duplicate type ids, type fields named as a field of the resource or `type`, and a field `type` that isn't `notInForm`. `@panneau/protocol/runtime` has `getResourceType()`, `getItemType()`, `getCreatableTypes()`, `getTypeFields()`, `hasResourceTypes()` and `ITEM_TYPE_KEY`, and the mock backend checks and saves the type of items.
  
  `resolveResource()` of `@panneau/core` allows creating in a resource with types only when one of its types can be created.
  
  In the app, the create button of a list with several types to create is a menu of them, and the "Go to…" palette has a create entry per type. The create route takes the type, `/resources/{resource}/create/{type}`; without one, it shows a card per type, or the form of the only type that can be created. Forms and the item panel show the fields of the item's type, and a new item is saved with its type.

## 5.0.0-alpha.28

### Patch Changes

- 041732f: Fields can be left out of forms with `notInForm: true` (decision 0071): items still give their value, which lists, details and references read, such as the URL of a page shown under its title. `resolveFields()` and `resolveForm()` drop such a field even when the layout names it, `checkValues()` and inline editing skip it, the mock backend ignores its value on writes, and the conformance kit checks that a backend does too (`update.not-in-form`).

## 5.0.0-alpha.27

### Patch Changes

- cac1376: The file field shows each file as a card: the thumbnail of an image (or its `thumbnailUrl`, such as the poster of a video), the icon of its type for other files, and its name, type and size. An image just chosen shows before it is saved. Stored files can give a `thumbnailUrl`. The gallery and table thumbnails of lists, and the media picker, show the icon of a file's type (a PDF without a preview), never a broken image. `FileThumbnail`, `getFileKind()` and `kindOfMime()` are exported from `@panneau/fields`.

## 5.0.0-alpha.26

### Patch Changes

- e322361: "Show" in the toast of a run opens the list of the items it changed (decision 0069). Every list has a filter on the ids of its items, `filter[ids][]=12`, at most 100 (`IDS_FILTER`, `IDS_FILTER_LIMIT`), which the mock and local lists apply. Lists show it as a chip, "2 items", that removes it. A list's definition can no longer declare a filter with the id `ids`. The conformance kit checks that a backend reads it (`list.filter-ids`). `ActionRunnerProvider` takes `onShowItems(resource, ids)`, which the app gives, and offers "Show" for the items of a selection by ids that the run changed, when the toast has no "Undo", "Details" or "Download".

## 5.0.0-alpha.25

### Patch Changes

- f316d86: An embed can say how long its video or sound lasts: `duration`, in seconds, when its provider gives it (Vimeo's oEmbed does). The preview of the embed field shows it over the thumbnail, as players do (`2:14`), or after the provider without a thumbnail, and has a button that opens the embed in a new window ("Open in a new window", in English and French) instead of being a link as a whole.

## 5.0.0-alpha.24

No changes in this release.

## 5.0.0-alpha.23

No changes in this release.

## 5.0.0-alpha.22

### Minor Changes

- d8a77d0: Relation fields show their items as cards (decision 0067): the item's image, or its resource's icon, its label, linked to the item, its description, and buttons to change or remove it. "Change" opens the picker in place of the card, Escape or "Cancel" keeps the item, and the focus stays where the user was. Several items are a list of cards above the picker. `compact` keeps the former look (the item as the text of its picker, several items as chips): list filters use it.
  
  - `@panneau/fields`: `RelationReference` has an optional `description` and `imageUrl`, and `RelationSource` optional `describe(resource)` and `getItemHref(resource, id)`. References without the image or the description that the items of their resource have get them from `resolve()`. `createRelationSource()` fills them from the `itemSubtitle` and `itemImage` of the definition, and takes `getItemHref`. The options of the picker show the image and the description.
  - `@panneau/protocol`: `getImageUrl()` moves from `@panneau/lists` to `@panneau/protocol/runtime`. `@panneau/lists` still exports it.
  - `@panneau/app`: the cards of a form link to their items.
  - `@panneau/intl`: "Change", "Change {item}" and "Cancel" of relation fields, in English and French.

### Patch Changes

- d8a77d0: After a create, the list (decision 0066):
  
  - `@panneau/app`: creating an item goes back to the list of its resource, in place of the create page, instead of opening its edit page with a toast. The list highlights the new item and scrolls it into view. Only a list that doesn't show it (its filters, its sort or its page) says it was created, in a toast with "Open".
  - `@panneau/lists`: `ListView` takes `highlightedItemId`: the item gets a subtle background that fades after about 3 seconds (without the fade when the system asks for less motion), is scrolled into view, and is marked `data-highlighted`. Layouts get `isHighlighted(item)`.
  - `@panneau/ui`: toasts rise above a footer that sticks to the bottom (`useToastOffset()`) only while it covers the bottom of the viewport. The footer of a short form, after its last field, no longer sends them up the screen.
  - `@panneau/intl`: "Open", for the toast of a created item, in English and French.
  - `@panneau/protocol`: the mock backend gives a created or duplicated item an id that none of the items it started with has.

## 5.0.0-alpha.21

No changes in this release.

## 5.0.0-alpha.20

No changes in this release.

## 5.0.0-alpha.19

### Minor Changes

- b547a0a: Compound fields: field types of plugins made of sub-fields (decision 0065):
  
  - `@panneau/protocol`: a type that isn't built in and has `fields` is a compound field. Its value is an object of them, or a list of objects with `multiple`, and `checkValues()` checks it as a `group` or a `repeater`. `getNestedShape()`, `isCompoundField()` and `isBuiltInFieldType()` in `@panneau/protocol/runtime`. In the JSON Schema, the OpenAPI spec and `docs/protocol.md`.
  - `@panneau/fields`: a compound field without its plugin renders as a group, or as a repeater with `multiple`. `defineCompoundField({ layout, summarize })` makes the entry of a compound type; `summarizeCompound()` and `restParts()` help with it. `GroupField` and `RepeaterField` take `renderFields`, and `RepeaterField` takes `itemTitle`. Two optional plugins: `credits` (`@panneau/fields/credits`: a person or a name, their roles, featured) and `sessions` (`@panneau/fields/sessions`: dates and a venue).
  - `@panneau/forms`: errors, paths and counts of compound fields follow their shape. A `component` node of a layout gets its rendered `children` and the `fields` of the form (`LayoutComponentProps`), and renders its children without its plugin. The `publication` component (`@panneau/forms/publication`) frames the publication fields under the state of the item: published, scheduled or not, or the label and tone of its status.
  - `@panneau/core`: compound fields aren't default columns of a list.
  - `@panneau/lists`: a column of a compound field without a display of its own shows the summaries of its plugin.
  - `@panneau/intl`: the messages of the `publication` component, in English and French.
- f07ce4c: Items in use (#240): a backend that can't delete an item because something else uses it (a media that a model uses) skips it with the reason `in_use`, instead of failing the whole run.
  
  - `@panneau/protocol`: `in_use` in the reasons of skipped items, in the JSON Schema, the OpenAPI spec and `docs/protocol.md`, where a `DELETE` of an item in use answers a `409` problem. The mock backend takes an `inUse` option: its `delete` skips those items with `in_use`, alone too, and leaves them out of its `undo`.
  - `@panneau/intl`: `reasonInUse`, `inUseItem` and `inUseCount`, in English and French.
  - `@panneau/actions`: the toast of a result says which item is in use, by its title when it is the only one (“essai.png” is in use elsewhere: remove it from where it is used, then try again.), or how many, with what was done. With nothing done, it has no "Undo", nor details that would repeat it. `describeResult()` takes the title of the item as a fifth argument.

## 5.0.0-alpha.18

### Minor Changes

- b200640: The widgets of the dashboard (decision 0064):
  
  - `@panneau/protocol`: the built-in widget types are `stat`, `series` and `list`, and `StatWidgetData`, `SeriesWidgetData` and `ListWidgetData` are the shapes of their data at `GET /dashboard/widgets/{widget}`, in the schemas and the OpenAPI document (with a `500` for data in the wrong shape). A `stat` or a `list` with `settings.resource` and `settings.query` reads the list of a resource instead. `validateDefinition()` checks the widgets: unique ids, a resource that exists, filters of its list, no `stat` on a list paged with cursors. `checkWidgetData()`, `getWidgetResource()` and the widget constants are in `@panneau/protocol/runtime`. The mock backend answers the widgets with its `widgets` option, and the conformance kit checks the endpoint (`dashboard.widgets`, `dashboard.widgets.resource`, `dashboard.widgets.unknown`).
  - `@panneau/ui`: `Stat`, a number in large type with its label, its help, a tone and a link, and `LineChart`, a line on the chart colors of the theme with its values in a table for assistive technologies. Both draw a skeleton while they load.
  - `@panneau/data`: `useWidgetData()`, `widgetDataQueryOptions()` and `queryKeys.widget()`.
  - `@panneau/core`: `WidgetProps`, the props of the widgets of plugins.
  - `@panneau/intl`: the messages of the widgets, in English and French.
  - `@panneau/app`: the built-in `dashboard` page draws the widgets of `definition.dashboard` in a grid of 12 columns, one column on a phone. Each widget draws a skeleton of its type while it loads, its error with "Try again" when it fails, and nothing on a `403` or on a resource the user can't list, without touching the others. Without widgets, the home page still shows the cards of the resources.
- 19d0892: The image of items in the table, and in media libraries (decision 0061):
  
  - `@panneau/protocol`: the `itemImage` of a resource of kind `media` defaults to the `media` of its items. `getItemImageField(resource)` gives it, or the resource's `itemImage`.
  - `@panneau/lists`: with `itemImage`, the table starts each title with a square thumbnail of the image of its item, loaded lazily, or a placeholder for an item without one, and its skeleton draws their placeholders. `getImageUrl()` gives the URL of a media only when it is an image or has a thumbnail, and the URL of a file only when it is an image that browsers show: a PDF or a HEIC original has no image. `file` values have a display (`FileDisplay`: the name of each file linked to its URL, after the thumbnail of an image or an icon), `image` values are shown as `media` ones, and `MediaDisplay` reads media references (the thumbnail of their `media`, their `label`).
  - `@panneau/app`: a media library offers its gallery and shows its thumbnails without declaring `itemImage`, and so do its items in "Go to…". The panel of a media shows its image over its details.
- d46a16d: "Undo" instead of a confirmation (decision 0063):
  
  - `@panneau/protocol`: an action declares `undoable: true`, and its result carries `undo`: `{ action, items, params }`, an action of the same resource that undoes the run, the items it changed, and its parameters. `UNDO_LIMIT` (100): above it, the client confirms, and the result has no `undo`. The built-in `restore` undoes the `delete` of a resource with a trash. In the JSON Schema, the OpenAPI spec and `docs/protocol.md`. The mock backend keeps a trash for a resource whose `delete` is undoable, answers its `undo`, and runs `restore`; the conformance kit runs the undo of a result and checks that the item is back (`action.undo`).
  - `@panneau/core`: `asksConfirmation(action, count)`: an undoable action asks first only above the limit, or when it is queued, unless it sets `confirm`. A declared `delete` that is undoable doesn't take the built-in confirmation.
  - `@panneau/actions`: the toast of a result with an `undo` has "Undo", which runs it, refreshes, and says it was undone.
  - `@panneau/lists`: undoable actions run without a confirmation up to the limit; a value changed in place says so in a toast whose "Undo" saves the previous value the same way.
  - `@panneau/app`: the item header runs undoable actions without a confirmation.

### Patch Changes

- aae4bf7: Tones: what each one means for a state is written once, in the protocol's docs (`neutral` not started, `info` in progress, `success` done, `warning` needs attention soon, `danger` a problem to fix now, `muted` over), and `accent` is never a state. A new built-in tone, `muted`, for what is over (Archived, Cancelled): no fill in its `subtle` appearance, only a grey outline and the muted text. Its semantic tokens (`--panneau-color-muted`, `-subtle`, `-border`, `-solid`, `-solid-hover`, `-solid-text`) are in the default theme for both schemes and in `bootstrapTheme`, and `checkTheme()` checks their contrast. Projects coming from Panneau 4 map Bootstrap's `dark` to `muted`. The `Tones` story shows each tone with its meaning and examples.

## 5.0.0-alpha.17

No changes in this release.

## 5.0.0-alpha.16

### Minor Changes

- f41f26f: Addresses and links ([decisions 0054](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0054-addresses.md) and [0055](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0055-links.md)).
  
  - **`address`:** a new built-in type, the parts of a postal address, `{ street, unit, city, region, postalCode, country }`, with a `point` when `settings.point` is on. `AddressField` (`@panneau/fields/address`) shows the country first, which sets the labels (_Province_, _State_, _ZIP code_), the order and the regions of the other parts, normalizes the postal code of Canada and the United States when it loses focus (`H2X 1Y4`), fills every part with a place found by the address search of the `FieldsProvider`'s maps, and places the address on a map with `point`. Settings: `country`, `countries`, `preferred`, `required` (the parts a filled address must have, `street`, `city` and `country` by default) and `point`. Lists show the address on one line, with the flag of its country.
  - **`link`:** a new built-in type, `{ type, url, page, file, label, newTab }`, to a URL, a page (an item of the field's `resource`, searched in each of them), an email address (`mailto:`), a phone number (`tel:`), a media (with the media plugin), or a type that the site adds in `settings.types`, with a label per locale and a new tab chosen, set by the type (`newTab: external`) or never. `LinkField` is in `@panneau/fields/link`. Lists show the label, linked to the URL.
  - **The `postalCode` rule** is a new portable rule: a postal code of its country, given as a code or another field (`{ "field": "country" }`), for Canada and the United States. `normalizePostalCode()` and `isPostalCode()` are in `@panneau/protocol`, with `getLinkTypes()` and `resolveLinkNewTab()`.
  - `checkValues()` checks the parts of addresses and links, and keys their failures by the path of each part (`venue.postalCode`, `cta.url`); forms show them under the input of the part. The schemas `AddressValue`, `LinkValue`, `AddressSettings` and `LinkSettings` describe them, and `validateDefinition()` checks the settings.
  - The conformance kit checks that a backend refuses an invalid postal code or link at the path of the part (`update.parts`), on a resource with an `address` or a `link` field.
  - `GeocodingResult` has the parts of an `address`, which `createNominatimSource()` now asks for.
- 9278b2c: Several countries, the providers of an embed, and color palettes ([decision 0058](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0058-multiple-countries-embed-providers-color-palettes.md)).
  
  - **`country` with `multiple`:** the value is an array of distinct ISO codes, in the order they were chosen. `CountryField` takes `multiple`: the chosen countries show with their flags and names, each with a button that removes it, and the combo box adds one, leaving out those already chosen. `min` and `max` count the countries. Lists show the flags and the names.
  - **The `providers` rule:** a new portable rule, `{ "rule": "providers", "value": ["YouTube", "Vimeo"] }`, that checks the `provider` of an `embed` value without case (a value without one is left to the backend). `EmbedField` takes `providers`: it names them under its help, and refuses an embed of another provider as soon as its preview comes back. Forms name the providers in the rule's message, in English and French.
  - **`color` with a palette:** `settings.palette`, `[{ value, label, color }]`, the colors to pick from. `ColorField` takes `palette`: a select of its colors with their swatches, that can be emptied unless the field is required. `getColorPalette()` and `getSwatchColor()` of `@panneau/fields/color` read it. Lists show the swatch and the label of a palette's color.
  - No codemod is needed: v4 fields had none of these options. A project with a taxonomy of countries, its own embed rule or a `select` of color names migrates its data or its definitions by hand.
- 8281dc0: Date ranges and money ([decision 0053](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0053-date-ranges-and-money.md)).
  
  - **`daterange`:** a new built-in type, `{ start, end }`: days (`2026-11-04`, both inclusive), or date-times with `settings.time`, written in UTC. `settings.allDay` adds an "All day" switch, whose values have days as bounds and `allDay: true`; `settings.open` (`start`, `end` or `both`) lets a bound be `null`; `settings.timeZone` is the zone date-times are shown and typed in, and `settings.chooseTimeZone` keeps a zone the user picks in the value (`timeZone`). `DateRangeField` (`@panneau/fields/daterange`) edits both bounds in one control, with one calendar. Lists show the range in the locale's format (`Nov 4 – 6, 2026`, `From Nov 4, 2026`), sort it by its start, and the calendar layout shows an item on each day of its range.
  - **`money`:** a new built-in type, `{ amount, currency }`, the amount an integer in the minor unit of an ISO 4217 currency. `settings.currency` fixes the currency, `settings.currencies` lists those to pick from. `MoneyField` (`@panneau/fields/money`) types the amount in the currency format of the locale, without floating point errors. Lists show it in that format. `min` and `max` apply to the amount, and forms show them as amounts (`This amount must be at least $1.00.`).
  - `@panneau/protocol`: the `daterange` and `money` portable rules, implied by their types; `DateRangeValue`, `MoneyValue`, `DateRangeSettings` and `MoneySettings`, which `validateDefinition()` checks; `CURRENCY_CODES`, `getCurrencyDigits()`, `toMinorUnits()` and `fromMinorUnits()`. `matchesFilterRange()` and the mock backend keep the date ranges that overlap a `date-range` filter. `lintDefinition()` accepts a `daterange` as the field of a calendar. The conformance kit checks, with `writes`, that a backend refuses a reversed range and an amount in major units (`create.implied-rules`).
  - `@panneau/ui`: `DateRangePicker`, whose bounds can each stay empty.
- cd47332: `duration` values in a declared unit, with days ([decision 0056](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0056-duration-units.md)).
  
  - **`settings.unit`** is the unit of a `duration` value: `seconds` (the default, as before), `minutes`, `hours` or `days`. The value stays a whole number in that unit, and so do the `min` and `max` rules. A day is 24 hours.
  - **`settings.precision`** takes the four units, as the smallest part the input shows. It defaults to the unit, and a precision finer than the unit is raised to it.
  - **`settings.largestUnit`** is the largest part the input shows: `hours` by default (or the precision when it is larger), or `days`. The largest part has no upper bound; hours stop at 23 below days.
  - `DurationField` takes `unit`, `precision` and `largestUnit`. `formatDuration()` and `splitDuration()` take them as options (their former calls work as before), and `formatDuration()` takes the `labels` of the units. New helpers: `resolveDurationUnits()`, `getDurationUnits()`, `isDurationUnit()`.
  - Lists show the days, in the unit and to the precision of the field: `2 d 4 h` (`2 j 4 h` in French).
  - `@panneau/protocol`: `DURATION_UNITS` and the `DurationSettings` schema, which `validateDefinition()` checks.
  - `@panneau/intl`: the messages of days.
  - Definitions without these settings behave as before. No codemod or Rector rule is needed: v4 had no duration field, and sites that keep minutes in a `number` field switch its type to `duration` and set `unit: minutes`, without touching their data.
- 3522797: Phone extensions ([decision 0057](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0057-phone-extensions.md)).
  
  - **`tel` values can have an extension**, after `;ext=` as in a `tel:` URI: `+15145550199;ext=123`. A number without an extension doesn't change.
  - `@panneau/protocol`: the `tel` rule takes `extension: true`, which accepts 1 to 10 digits after `;ext=`; without it, a value with an extension fails. The `tel` type implies `{ rule: 'tel', extension: true }` when `settings.extension` is `true`.
  - `@panneau/fields`: `TelField` takes `extension` (`settings.extension`), an input for the digits of the extension after the number. An extension typed or pasted after the number (`ext. 123`, `x123`, `poste 123`) moves to that input when the field is left. `@panneau/fields/tel` exports `splitExtension()`, `joinExtension()`, `readExtension()` and `MAX_EXTENSION_LENGTH`.
  - `@panneau/lists`: the `tel` display shows the extension, `+1 514 555 0199, ext. 123`, linked with `tel:+15145550199;ext=123`, when the field allows one.
  - `@panneau/intl`: their messages, in English and French.
  - `@panneau/codemods`: `TelField` takes `extension`.
  - No codemod or Rector rule: a v4 `telephone` field had no extension, and an extension kept in a separate field is merged into the number by a data conversion (`panneau:convert-phones` of `laravel-panneau`), not by rewriting code.

## 5.0.0-alpha.15

### Patch Changes

- 658b3d3: The account page (decision 0050).
  
  - `@panneau/protocol`: `auth.account`, `PATCH /account` with the name and the email, `PUT /account/password` with the current password; the account of the mock backend (a new email is verified again with `auth.emailVerification`), and the `account` conformance check.
  - `@panneau/data`: optional `getAccount()`, `updateAccount()` and `updatePassword()`, and the `account` and `twoFactor` query keys.
  - `@panneau/app`: with `auth.account`, the user's name in the sidebar links to `{basePath}/account`, a page with their name and email, their password, and their two-factor authentication (set up, new recovery codes, turned off unless it is required).
  - `@panneau/intl`: its messages, in English and French.
- 97456b6: OAuth providers on the login page (decision 0052).
  
  - `@panneau/protocol`: `AUTH_ERROR_PARAM` and `AUTH_ERROR_CODES`, the `next` of `GET /auth/providers/{provider}/redirect`, the providers of the mock backend (`providerUsers`: a provider logs in at once), and the `auth.providers` conformance check, which doesn't follow the redirection.
  - `@panneau/app`: the link of a provider adds `next`, the page to come back to; the login page says why a login with a provider failed (`authError`), and the address loses it.
  - `@panneau/intl`: their messages, in English and French.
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

## 5.0.0-alpha.14

No changes in this release.

## 5.0.0-alpha.13

### Minor Changes

- b07c7ab: Countries, regions and phone numbers ([decision 0047](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0047-countries-regions-and-phone-numbers.md)).
  
  - **`country`:** a new built-in type, an ISO 3166-1 alpha-2 code (`CA`). `CountryField` (`@panneau/fields/country`) picks it by name in the user's locale, with its flag; `settings.countries` limits the choices and `settings.preferred` puts some first. Lists show the flag and the name.
  - **`region`:** a new built-in type, a state, a province or a territory of the country in the field that `from` names, or of `settings.country`. `RegionField` (`@panneau/fields/region`) picks among the regions of Argentina, Australia, Brazil, Canada, China, India, Japan, Mexico and the United States, named in English or French, and gives the code without the country (`QC`); for other countries, it is a text. Lists show the name.
  - **`tel` values are now E.164** (`+15145550199`). **Breaking:** the new `tel` rule, implied by the type, refuses numbers kept as typed. `TelField` shows the country of the number, its flag and its calling code in a menu at the start of the input, formats the number as it is typed, follows a number typed with its calling code, and turns a number as typed into E.164 when the field is left. `settings.country` (`country`) is the country of a new number. Lists show the flag and the international format.
  - `@panneau/ui`: options of `Select` and items of `ComboBox` take a decorative `prefix`; `ComboBox` takes a `prefix` before its input; `Select` takes `renderValue` and `appearance="bare"`, to sit inside another control.
  - `@panneau/fields` depends on `libphonenumber-js`.
  - `@panneau/ui`: a `TextInput` with a prefix or a suffix, and a `ComboBox`, now look read-only when they are (`isReadOnly`); a read-only `ComboBox` has no button to show its options.

### Patch Changes

- f3036ed: The rest of the UI follows the abilities of the current user (decision 0046): pages and fields have abilities, menus leave out what the user can't reach, and a route reached without the ability shows a forbidden state.
  
  - `@panneau/protocol`: `abilities` on a page (`{ "view": false }`) and on a field (`{ "view": false }`, `{ "update": false }`), where only `false` restricts. The JSON Schema and the OpenAPI document follow. The mock backend reads the abilities of resources (`403` on lists without `viewAny`, on creates without `create`), of items (`403` without `view`, `update` or `delete`), and of fields (items leave out the values of hidden fields, writes ignore those of fields the user can't see or update); an item of `items` can give its own `abilities`. The conformance kit checks that resources without `viewAny` answer `403` on their list, that items leave out hidden fields, that a dry run of `delete` skips an item without `delete` and, with `writes`, that an empty create of a resource without `create` and an empty update of an item without `update` answer `403`.
  - `@panneau/core`: `canViewField()`, `canUpdateField()`, `getVisibleFields()` and `canViewPage()`. `resolveFields()` and `resolveForm()` leave out the fields the user can't see, and make those they can't edit read-only. `resolveList()` leaves the fields the user can't see out of columns and sorts, and those they can't edit out of `inlineEdit`.
  - `@panneau/fields`: a field with `abilities.update: false` is read-only.
  - `@panneau/intl`: the message of an item the user can't view (`itemForbidden`).
  - `@panneau/app`: the forbidden error page (`ErrorPage` with `kind="forbidden"`) also shows on the create route of a resource without `create`, and on a page with `view: false`. The item panel says when the user can't view the item, without "Retry". The edit route of an item without `update: true` goes to its panel. `pages.home` with `view: false` shows the built-in home. Menus leave out the pages the user can't open, and the separators left at their start, at their end or next to another one. Lists, panels and forms leave out the fields the user can't see.
- 7a5a38e: A current context, picked in the app and sent with every request (#182, [decision 0045](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0045-current-context.md)).
  
  - `@panneau/protocol`: the definition's `context.params` (`ContextParam`, `ContextOption`, `DefinitionContext`): a name, a label, `required`, `fixed` (a value the backend sets from the request, such as the client of its domain), `allLabel`, inline `options`, and the `value` and `valueLabel` it was built for. The `Panneau-Context` header (`CONTEXT_HEADER`, `formatContextHeader()`, `parseContextHeader()`, `contextBefore()`), the `403` problem of type `urn:panneau:problem:context` with its `param` (`CONTEXT_PROBLEM_TYPE`), `GET /context/{param}/options` (`ContextOptionsResponse`) and `RESERVED_ROUTE_SEGMENTS`, in the schemas and the OpenAPI document, where every operation takes the header and can answer the `403`. The mock backend takes `context` (the choices of each param, and the items of each resource in the context), and the conformance kit checks a backend with a context, with `context` to send values with every request.
  - `@panneau/data`: `DataAdapter.withContext(values)`, an adapter that sends `Panneau-Context`, and `getContextOptions(name, { q })`, both optional. The REST and Laravel adapters have them.
  - `@panneau/app`: the values of the context are a prefix of the routes (`{basePath}/client/4/contest/12/…`) and every request sends them. The sidebar has a field per param (a button with a popover in the rail of icons), with its choices inline or searched; picking other values loads the app for them. While a required param has no value, every route asks for it. A fixed param shows its value without a field, and stays out of the path and of the header. Values the backend chose go to the path, and a value the user can't use takes the app to the path without it. New classes: `panneau-context-picker-*` and `panneau-context-page-*`.
  - `@panneau/intl`: the messages of the picker and of the page that asks for a value, in English and in French.
- 1e19478: Gallery and calendar layouts for lists ([decision 0044](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0044-gallery-and-calendar.md)).
  
  - `@panneau/protocol`: a list has `calendar` (`ListCalendar`: `field`, `filter`, `perPage`), in the JSON Schema and its types. `lintDefinition()` checks that its field is a `date` or a `datetime`, and that the list has its `date-range` filter.
  - `@panneau/core`: `resolveList()` resolves `calendar` (`ResolvedCalendar`, or `null`; `DEFAULT_CALENDAR_PER_PAGE`). In the `calendar` layout of a list with a calendar, the list state's `query` is the month's: the list's query with its `date-range` filter set to the days around the month, `perPage` from the calendar, and no page or cursor. The view has `month`, in the URL (`month=2026-11`) when it isn't the current month, with `setMonth()`, and it isn't remembered. `ListDefaults` takes `calendar`. `currentMonth()`, `shiftMonth()`, `isMonth()` and `getCalendarRange()` are exported.
  - `@panneau/lists`: `GalleryLayout` (the image of each item, its title, checkbox and actions) and `CalendarLayout` (the weeks of a month from the first day of the week of the locale, with the previous, next and current month; on narrow lists, the days that have items) are built in and exported. `ListView` takes `itemImage` and `calendar`, and leaves out the gallery without the first and the calendar without the second. In the calendar, the list's filter of the calendar is hidden, there is no pagination, and a notice says when the month has more items than the list got. `ListLayoutProps` has `getItemImage` and `calendar` (`ListCalendarProps`). `getImageUrl()` reads the URL of a media reference, a file or a URL. `List` takes the calendar too.
  - `@panneau/intl`: messages of the gallery and the calendar, in English and French.
  - `@panneau/app`: a list offers the layouts its definition declares, or the table and the cards when it declares none, with the image of the resource's items and its calendar.
- 24c4fa6: Lists edit fields in place, one field at a time ([decision 0043](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0043-inline-editing.md)).
  
  - `@panneau/protocol`: a partial update reads the conditions (`visibleWhen`) and the rules that name other fields with the item's values for the fields it doesn't send: `checkValues()` takes `item`, and the mock backend passes it. A field shown when `status` is `published`, sent alone, is checked on a published item. The conformance kit checks, with `writes`, that a `PATCH` with a single field and `If-Match` changes that field alone (`update.single-field`).
  - `@panneau/lists`: a column whose field is in `inlineEdit` edits it in place in the table, for `text`, `number`, `select`, `boolean` and `date` fields, on items whose abilities allow `update`. A boolean is a checkbox; the others show a button that turns the cell into the field's control: Enter or leaving the cell saves, Escape cancels, a select or a date saves when picked. The value is checked by the field's portable rules, then saved through `onInlineEdit` (`ListInlineEditHandler`, `ListInlineEditEvent`), which resolves with the updated item. A `422` shows its messages on the cell, and a `412` shows the value someone else saved, with "Keep theirs" and "Save mine". `formatError` gives the messages of the rules. `ListLayoutProps` has `renderCell(item, column, content)`, which the table uses for its cells.
  - `@panneau/data`: `useUpdateItem()` puts the updated item in the cached lists of its resource that show it, before refetching them.
  - `@panneau/intl`: messages of inline editing, in English and French.
  - `@panneau/app`: the list of a resource edits its `inlineEdit` fields in place, and saves them with the item's version.
- 47b7556: Users choose the columns of a list, and lists remember their view ([decision 0042](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0042-list-view-columns-and-remembered-view.md)).
  
  - `@panneau/protocol`: a column has `hidden` (not shown until the user shows it) and `hideable` (`false`: always shown), in the JSON Schema and its types.
  - `@panneau/core`: `resolveList()` resolves `hidden` and `hideable` on each column. The list state has a `view`, the layout and the ids of the columns shown, with `setLayout()`, `setColumns()` and `resetColumns()`, kept in the URL (`layout`, `columns`) when it isn't the default, and never sent to the backend. With `remember: { key, store? }`, `createList()` and `useList()` remember the filters, sort, page size, layout and columns the user changes, and restore them when the URL has no parameter of the list: they then write them to the URL, in place of its entry. A URL with any parameter of the list opens as it is, and isn't remembered until the user changes something. `createStorageViewStore()` keeps views in `localStorage` (the default store); `ListViewStore`, `ListViewState` and `RememberedView` are exported. `ListDefaults` takes `layout` and `columns`.
  - `@panneau/lists`: a "Columns" menu in the toolbar shows, hides and orders the columns, with buttons to move them and "Reset columns". Columns with `hidden` are left out until the user shows them; those with `hideable: false` can't be hidden. `ListView` reads its layout and its columns from the view of the list state: `columns` is every column of the list, and `columnChoice={false}` leaves the menu out. Its `layout` prop still controls the layout.
  - `@panneau/intl`: messages of the column menu, in English and French.
  - `@panneau/app`: each list of a resource remembers its view for the user, in the browser.

## 5.0.0-alpha.12

No changes in this release.

## 5.0.0-alpha.11

No changes in this release.

## 5.0.0-alpha.10

### Minor Changes

- 2fcd438: A chosen file counts as filled, and rules can be limited to the create or update mode of a form.
  
  - `@panneau/protocol`: `isFilled()` counts a file chosen in the browser (`File`, `Blob`) as filled, and other collections by their `length` or `size` (an empty `FileList`, `Map` or `Set` isn't filled), so a required `file` field saves without direct uploads, its file sent in `multipart/form-data` (#163). `accept` and `maxSize` read the type and size of such a file. A portable rule takes `"mode": "create"` or `"mode": "update"`, to apply in that mode only: a password required to create a user, optional to edit one (#164). `checkValues()` applies it in the mode of its options, and `checkRules()` takes the mode as a fourth argument; without a mode, such a rule is skipped. The conformance kit checks that a backend doesn't apply a `required` limited to `create` to updates.
  - `@panneau/core`: `resolveFields()` and `resolveForm()` with a mode keep the rules of that mode, without their `mode`, in nested fields too, and drop those of the other. A form has a `mode` (`form.mode`): its `mode` option, or `update` with a version and `create` without. Two different files are no longer equal for `isEqual()`, so choosing another file is a change.
  - `@panneau/fields`: the required mark and the other rules read by fields (`findRule()`, `isRequired()`) ignore a rule limited to a mode until the form resolves it.
  - `@panneau/forms`: `Form` infers its mode as `useForm()` does when it has no `mode` prop, and `FormView` resolves its fields in the mode of its form, so the required mark matches the rules checked on save. In `create` mode, both leave out `updateOnly` fields, as the checks already did.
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

- 810fc90: Two fixes to cursor pagination (decision 0039). `openapi.json` lists the `422` of `GET /resources/{resource}`, which answers a `cursor` the backend can't read. The `list` check of the conformance kit now accepts a list paged with cursors: it asks for the first page without `page`, checks that `meta` has a `nextCursor`, follows it to a page that doesn't repeat the first one, and expects a `422` for an invalid cursor. It used to require `meta.page`, so it failed on every list paged with cursors.

## 5.0.0-alpha.9

### Minor Changes

- 30f227f: Lists can be paged with cursors, for lists too large to count (decision 0039).
  
  - `@panneau/protocol`: a list's definition takes `"pagination": "cursor"`. Its pages take `cursor` in the query (`ListQuery.cursor`, `?cursor=…`), and answer `meta: { perPage, nextCursor, previousCursor?, total? }` (`CursorPagination`) instead of page numbers. `meta` of `ListResponse` is now either kind: code that read `meta.total` or `meta.lastPage` checks which with `isCursorPage()` of `@panneau/protocol/runtime`. The mock backend pages such lists with cursors, and the conformance kit accepts them.
  - `@panneau/core`: the list state of a list paged with cursors has no `page`. `nextPage(cursor)` and `previousPage(previousCursor?)` move through its pages, back through the cursors it followed when the backend gives no `previousCursor`. Another sort, filter, search or page size starts over.
  - `@panneau/lists`: `ListView` takes `cursors` (`{ next, previous? }`) and shows the previous and next pages without page numbers (`CursorPagination`). `getPagingProps(meta)` gives a `ListView` its `total` or its `cursors` from the `meta` of a page.
  - `@panneau/media` and `@panneau/app` follow the cursors of the lists and media libraries paged with them.
- 2a6cf2a: Pages of the definition can take params (decision 0038). A page with `"params": ["id"]` is at `{basePath}/pages/{page}/{id}`, and its component gets `params` (`{ id: "4f2a" }`), next to its `props` and the definition. Route references can name a page (`{ "route": "job", "params": { "id": … } }`) when `routes` has no route of that name, so a `link` action with `"route": "job"` opens the page of its item. Menus leave pages with params out.
- ca1aa46: Secret text fields, and options with a tone.
  
  - `text` fields with `"settings": { "secret": true }` hold a secret, such as an access key: the field types it in a password input, with a button that shows it, and keeps the browser from filling it in (`autocomplete="new-password"`). Lists and item details show it as dots. `TextField` takes `secret`.
  - The options of `select` fields take a `tone` (`{ "value": "failed", "label": "Failed", "tone": "danger" }`): a built-in tone or one of the theme. The `select` display of lists and item details shows each option as a badge in its tone.

## 5.0.0-alpha.8

### Minor Changes

- 477d974: The app has a login page in `panneau` auth mode, a login with a token, and a logout (decision 0037).
  
  - `@panneau/app`: in `panneau` mode, the app shows its login page when the API answers `401`, at the URL the user was on, then that page once logged in. It offers an email and a password, a token when the auth settings have `token`, and a link for each OAuth provider. The sidebar has a "Log out" button: in `panneau` mode it calls `adapter.logout()`, forgets what it loaded for the user and shows the login page; in `external` mode it goes to `auth.logoutUrl`, and isn't there without it.
  - `@panneau/protocol`: `auth.token` (`{ label?, help? }`), a login with a single secret sent as `{ "token" }` to `POST /auth/login`, whose body in `openapi.json` is now one of the two shapes. `auth.logoutUrl`, the site's logout in `external` mode. The boot config takes `auth`, for the login page before the definition is loaded.
  - `@panneau/data`: `LoginCredentials` is `PasswordCredentials | TokenCredentials`. Adapters that implement `login()` take either one: an adapter that read `credentials.email` checks which it got first.
  - `@panneau/intl`: the messages of the login page and of the logout, in English and French.

### Patch Changes

- 83c82d4: The declaration files work in TypeScript projects on `"module": "NodeNext"`. Their relative specifiers now name their file (`./schemas/index.js`, `./rest.js`), so the types that an entry point re-exports, such as `Definition` of `@panneau/protocol`, are no longer missing under Node's resolution, and the CSS Modules that some declarations imported are declared in place. Nothing changes for projects on the `Bundler` resolution.

## 5.0.0-alpha.7

### Minor Changes

- 060e0de: Add `@panneau/editor` (#128, decision 0007): the `richtext` field, on TipTap 3, which stores HTML. `editorPlugin` provides the field type; `createEditorPlugin({ extensions, buttons })` adds the TipTap extensions of a project (an inline logo) and the toolbar buttons that insert them.
  
  - The definition sets the toolbar, the heading levels, block styles (a named class on an element: `<p class="big">`) and which links open in a new tab, in `settings`. `@panneau/protocol` describes them with `RichTextSettings` and `RichTextStyle`, and `validateDefinition()` checks them.
  - HTML written by CKEditor 4 and 5 loads as it was written, and the field gives nothing back until the text is edited. Once edited, it renders the same: the field keeps every heading level, the attributes and classes of blocks and marks, `<b>` and `<i>`, bare list items, and the HTML it doesn't edit (media embeds, iframes, tables, social posts), shown in the editor without rendering it.
  - Nothing that would run a script reaches the admin (decision 0035): HTML the field doesn't edit is shown inert, and the elements it renders lose their event handlers and `javascript:` URLs.
  - Pasted content brings its text, structure, links and marks, not the styles and wrappers of its page (Google Docs, web pages); only content copied from a rich text field of the same page pastes in full.
  - `normalizeRichText()` gives the HTML the field would save for existing content, to check it before a migration.
  - `@panneau/intl` has the messages of the editor, in English and French (`editorMessages`).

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
- 48676ff: A media says why its processing failed (#84): the `media` block of a library item gets an optional `error`, `{ code, message }`, when its `status` is `failed`. The `media` and `image` fields show the message under "Processing failed", and the media picker gives it as the reason a media can't be picked (`statusFailedBecause`, in English and French).
- 75a6496: Five more field types ([decision 0033](../docs/decisions/0033-more-field-types.md)):
  
  - **`tel`:** a phone number, as typed, with the phone keyboard. Lists link it with `tel:`.
  - **`range`:** a number on a slider, between the `min` and `max` rules (0 and 100 without them), with `step`, `decimals` and `suffix`. It is `null` until the slider is moved.
  - **`duration`:** a number of seconds, typed in hours, minutes and seconds; `settings.precision` hides the seconds. Lists show it with its units: `1 h 5 min 30 s`.
  - **`json`:** an object or an array, edited as JSON text. Text that doesn't parse stays a string, which the new `json` portable rule refuses: the `json` type implies it, so a form can't be saved with it.
  - **`tags`:** a list of strings, typed or among `options`. `settings.allowCustom: false` allows only the options. Lists show them as badges.
  
  And:
  
  - **`@panneau/protocol`:** the five types in `BUILT_IN_FIELD_TYPES`, and the `json` rule in `PORTABLE_RULES` and `checkRules()`.
  - **`@panneau/ui`:** `Slider`, and `TagsInput`, whose tags are added with Enter, a comma or a paste, and removed with Backspace or their button.
  - **`@panneau/fields`:** `TelField`, `RangeField`, `DurationField` (with `formatDuration()`), `JsonField` (with `parseJson()`) and `TagsField`, at `@panneau/fields/tel`, `/range`, `/duration`, `/json` and `/tags`.
  - **`@panneau/lists`:** `TelDisplay`, `DurationDisplay`, `JsonDisplay` and `TagsDisplay`; `range` shows as a number.
  - **`@panneau/core`:** the message of the `json` rule.
  - **`@panneau/intl`:** the messages of the new fields and rule, in English and French.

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
- 81ec6b2: The protocol of the image editor and the `image` field (decision 0031):
  
  - **`image` fields**, a built-in type: `media` fields for images, with the editor's options `ratios` (suggested), `rotate`, `focalPoint` and `transformBase` (`media`, `original` or `choose`). `lintDefinition()` checks their libraries as for `media`, and the mock backend references their images.
  - **The `crop` portable rule:** `{ "rule": "crop", "value": { "ratios": ["16:9", "1:1"], "required": true } }`. It requires a crop for each image, and one of the ratios once rendered, within one pixel. `checkRules()` and `checkValues()` check it, and `@panneau/forms` words it ("Crop the image to 16:9 or 1:1.") in English and French.
  - **`MediaTransform`** says its `base`: from the original file (the default), or over the media's own transform (`"media"`), with `baseTransform`, the media's transform it was made on. It keeps the keys that editor tools add.
  - **`MediaInfo.transform`:** the media's own transform. The mock backend gives it from the library's `transform` field.
  - **`parseRatio()`, `matchesRatio()` and `renderedCropSize()`** in `@panneau/protocol/runtime`.
- 6d1f1d8: Previews of items, in the panel of the show route ([decisions 0009 and 0028](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0028-item-panel.md)):
  
  - `@panneau/core`: plugins register preview components by name in `previews`, for resources whose `features.preview` is `{ "mode": "component", "component": "<name>" }`. They get `PreviewProps`: the item, its resource and the locale, to render the page as the site shows it, blocks, partials or charts.
  - `@panneau/data`: `previewItem()`, optional on adapters and implemented by the REST adapter, posts values to `POST /resources/{resource}/{id}/preview` and returns the short-lived URL of the item's page. `useItemPreview()`, `itemPreviewQueryOptions()` and `queryKeys.itemPreview()` fetch it.
  - `@panneau/protocol`: the mock backend answers the preview route, with a `data:` page of the item's values, or the URL of its `previewUrl` option.
  - `@panneau/app`: the panel of an item opens on a Preview tab, before its Details, when its resource has a preview, and remembers the tab. A button widens the panel, for previews (`--panneau-item-panel-width-wide`, half of the page by default).
  - `@panneau/intl`: the messages of previews, in English and French.
- 8372b27: A `media` field can allow several libraries (decision 0027). Its `resource` takes a list of library ids, and without one it allows every library of the definition, instead of being an error when there are several. `MediaReference` gets `resource`, its library: ids are unique only within their library, so a field that allows several needs it in requests, and the mock backend refuses a media without it. `getMediaLibraries(definition, field)` (in `@panneau/protocol/runtime`) gives the libraries a field allows. `lintDefinition()` checks each listed id, and that a `relation` field names one resource. `getLibrary()` of `@panneau/media` takes a list too, and gives the first library: the field uploads to it, the references it makes carry their library, and it reads each media in its own library. The `relation` field ignores a list in `resource`.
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
- 5b2f3ce: Small fixes to the interface, and a link to the user's profile:
  
  - **`@panneau/ui`:**
      - a text before or after the value of a `TextInput` (`prefix`, `suffix`) reads with it, without a gap: `/episodes/ete-a-montreal`, as in the slug field. Icons and other elements keep their space;
      - `DatePicker` with a time (`granularity` `hour`, `minute` or `second`): the calendar has a field for the time, and stays open after a day is picked (`shouldCloseOnSelect` defaults to `false`). The calendar is as wide as its content, its month buttons lose the divider of the field's button, and the space of `10/15/2026, 9:30 AM` is back;
      - the description of an option (`Select`, `ComboBox`, `Menu`) is smaller, under its label, and an option with one has more room (`--panneau-list-box-item-padding-y-described`).
  - **`@panneau/app`:**
      - on a small screen too, the page is on a panel inset from the edges, with rounded corners, as on a large one. The shell's `inset`, `panel-border`, `panel-radius` and `panel-shadow` tokens apply at every width;
      - the user in the sidebar links to their profile: their item in the resource of users, when the definition has it.
  - **`@panneau/protocol`:** `user.resource` names the resource of users. Without it, clients look for a resource `users`.
  - **`@panneau/intl`:** the labels of the profile link and of the calendar's time, in English and French.

## 5.0.0-alpha.4

### Minor Changes

- b9852a0: Media libraries are resources (decision 0026). A resource of kind `media` (`Resource.kind`) has a `file` field and gives each item a read-only `media` (`MediaInfo`: type, mime, size, URLs, renditions, dimensions, duration, status). Every media operation is a resource operation: `POST /resources/{library}` with `{ file: { upload } }` makes a media, and the `/media` endpoints are removed, with the `Media`, `MediaResponse` and `MediaListResponse` schemas and the media methods of `DataAdapter` (`listMedia`, `getMedia`, `uploadMedia`, `updateMedia`, `deleteMedia`). A `media` field references media of a library (its `resource`, optional with a single library): its value is a `MediaReference` (`{ id, label, media, transform }`), and requests send ids or `{ id, transform }`. `lintDefinition()` checks both. The mock backend serves libraries. `MediaField` takes a `resource` and makes media with `create()` and reads them with `get()`; `isMedia()` and `toMedia()` become `toMediaReference()` and `toMediaReferences()`, with `getLibrary()`.
- ecc77a6: `MediaTransform` states how renderers read it, as agreed with `laravel-image` 2 and `laravel-mediatheque` 2: the crop is in whole pixels of the upright original image (integers, `x` and `y` from 0, `width` and `height` from 1), the rotation is clockwise, the edits apply in the order crop, rotate, flip, and the focal point is relative to the upright original, not to the crop. **Breaking:** a crop with fractional pixels is now invalid.
- db1f253: Direct uploads to storage, separate from media (decision 0025). The protocol specifies the `presigned` upload mode: `POST /uploads/sign` signs each request of Uppy 6's S3 client, and `POST /uploads/{upload}/complete` gives an upload (`Upload`), which values reference as `{ "upload": "upl_…" }` (`UploadReference`): a file field, an import, or `POST /media` in JSON to make it a media. `POST /media` in `multipart/form-data` keeps working. A new `file` field type holds files that belong to an item: items give a stored file (`StoredFile`: `name`, `url`, `mime`, `size`), and requests send `{ upload }` to replace it, the stored file to keep it, or `null` to remove it. Media have an optional `status` (`pending`, `processing`, `ready`, `failed`). The mock backend answers the upload routes and stores the uploads that `file` values reference, and the conformance kit checks them (`uploads.sign`). `@panneau/data/uploads` adds `createPresignedUploads()`, without importing Uppy, and `uploadMedia()` takes `{ upload }` as well as a file.

## 5.0.0-alpha.3

### Minor Changes

- 5a2ae0c: Dry runs of actions, so that a list can say how many items of a query selection ("Select all N items") an action will skip before the user confirms it. In the protocol, an action declares `dryRun`, and a request with `"dryRun": true` answers an action result without running anything; the mock backend answers them, and the conformance kit checks them (`action.dry-run`). `@panneau/actions` adds `useActionPreview()` and `previewAction()`, and `ListView` takes a `previewAction`: its confirmation shows that it is checking, then the backend's count, and runs at once when nothing is skipped and the action asks no confirmation.

### Patch Changes

- 3af252d: The OpenAPI document lists `400` for the action endpoint: a dry run of an action that doesn't declare `dryRun` answers it, as the mock backend does.

## 5.0.0-alpha.2

### Minor Changes

- 5af1673: Densities (decision 0024, step 6). `PanneauRoot` takes `density`: `compact`, `comfortable`, `touch`, or `auto` (the default, as before: touch on touch screens). New density tokens `--panneau-control-padding-x` and `--panneau-row-padding-y`. The paddings of buttons, inputs, list box options and list tables now follow the density. Themes redefine each density in `densities`, and `bootstrapTheme` sets Bootstrap's control sizes for the comfortable density only. `@panneau/protocol` adds `densities` to the `Theme` schema and `density` to the definition's theme. Storybook has a density switcher.
- d5cd252: Typed, composable themes (decision 0024, step 3). `@panneau/ui` adds `defineTheme()`, which type-checks token names, builds on other themes with `extends` and reports unknown tokens, a `palette` for themes (`--panneau-palette-<name>`), `mergeThemes()`, `findUnknownTokens()`, `SEMANTIC_TOKENS` and `PanneauTokens` for a project's own tokens. `@panneau/protocol` adds the `Theme` schema, `theme.schema.json` and `mergeThemes()`, and `definition.theme` now carries a theme that extends themes of plugins by id. The `Theme` of `@panneau/core` plugins is now that of the protocol, and `resolveTheme()` merges the theme of a definition.
- 27a1e08: Typography roles and fonts in themes (decision 0024, step 4). `@panneau/ui` adds the font roles `--panneau-font-family-body`, `-heading` and `-display` (`--panneau-font-family` is now a deprecated alias of the body family), `--panneau-font-numeric`, the `Heading` component with its size tokens (1 to 4, `display-1`, `display-2`), `Text`, and an opt-in `Prose` container for rich content. Themes take `fonts`, font faces or hosted stylesheets, which `PanneauRoot` adds to the page once. `bootstrapTheme` now sets the body family. `@panneau/protocol` adds `fonts` to the `Theme` schema. Numbers in fields and lists use `--panneau-font-numeric`.

## 5.0.0-alpha.1

### Major Changes

- 83999da: Add `@panneau/protocol`, the contract between Panneau frontends and backends.

### Minor Changes

- 345e06c: Add the boot config, which a server writes in the page of the app (`<script type="application/json" id="panneau-boot">`): the `BootConfig` schema and type (`protocol`, `apiBaseUrl`, `basePath`, `locale`, an optional inlined `definition` and `loginUrl`), `validateBootConfig()`, `BOOT_CONFIG_ELEMENT_ID`, `createBootConfigJsonSchema()` and the generated `@panneau/protocol/boot.schema.json`.
- 632b700: Export `createExampleDefinition()` from `@panneau/protocol/mock`: the example definition of the protocol's tests (pages with localized titles, a status, a conditional publication date, an author and typed blocks, in tabs and a sidebar), for the tests and stories of frontends with `createMockBackend()`.
- 2565d67: Add `@panneau/protocol/runtime`: the constants of the protocol and the helpers that run in the browser (`checkValues()`, `checkRules()`, `evaluateCondition()`, `lintDefinition()`, `getValue()`, `isFilled()`, `isProblem()`, `toSearchParams()`, `fromSearchParams()`), without loading zod. The main entry point still exports everything. `isProblem()` no longer uses the `Problem` schema, and accepts the same values. `@panneau/core` and `@panneau/fields` import the helpers from there, so zod (about 360 KB of source) is no longer in the bundles of products that use the forms and lists.
- 61da236: Add the protocol schemas and their types, definition validation and lint, the portable rules, list query helpers, the generated JSON Schema and OpenAPI files, an in-memory mock backend and the conformance kit.
- b3c9d6c: Range filters (`date-range`) send their bounds as their own keys: `filter[published_at][from]=2026-01-01&filter[published_at][to]=2026-01-31`, both inclusive, with an open end left out. `FilterValue` can be a `FilterRange` (`{ from?, to? }`), which `toSearchParams()` and `fromSearchParams()` read and write, and the protocol adds `isFilterRange()` and `matchesFilterRange()`, the reference of how a backend reads the bounds. The mock backend filters by ranges, and the conformance kit checks that a backend reads the bounds of a resource's `date-range` filter. `@panneau/lists` sends a date range as a `FilterRange` instead of `[from, to]` with an empty string for an open end, and filters items in memory by ranges. `@panneau/core` drops an empty range from the query.

### Patch Changes

- 2401025: Keep recursive schemas typed in the published declarations: `Condition.all` and `any`, `Field.fields` and `types`, `BlockType.fields`, `LayoutNode.children` and `MenuItem.children` were typed as `Record<string, unknown>[]` instead of their own type.
- aa02ea8: Add a `@panneau/source` export condition that points to the sources, used by the other workspace packages in tests and typechecks. Published consumers are not affected.
