# @panneau/intl

## 5.0.0-alpha.88

### Patch Changes

- cc1a224: Review an action before it runs (decision 0145). An action declares `review: true`: its parameters dialog then asks for a review (`"review": true` in the request), and shows what the action will do, as rows in a table, with the rows that will fail or be skipped and why, before it runs with the values that were reviewed. "Back" shows the parameters again, with their values. The action's button is disabled, with the reason next to it, when the review is `blocked` or when no row is ready. `@panneau/protocol` adds `review` to actions, to action requests and to action results (`ActionReview`), and `ParametersDialog` takes `onReview`, and `asksConfirmation()` of `@panneau/core` leaves an action with `review` to that dialog.
- Updated dependencies [cc1a224]
- Updated dependencies [61f306a]
  - @panneau/protocol@5.0.0-alpha.88

## 5.0.0-alpha.87

### Patch Changes

- 8cc9c6b: Cards now show a short summary with an expandable list of remaining fields. Empty fields are skipped, long groups of tags stay together and publication dates can replace redundant live indicators. Card widths follow the interface density.
- @panneau/protocol@5.0.0-alpha.87

## 5.0.0-alpha.86

### Patch Changes

- Updated dependencies [fe5da0d]
  - @panneau/protocol@5.0.0-alpha.86

## 5.0.0-alpha.85

### Patch Changes

- 0f2a70e: Add a Done button to the popover of a date and time picker, to close it once the time is set.
- f08c2da: Group the rotate and flip buttons of the image editor under short "Rotate" and "Flip" labels.
- @panneau/protocol@5.0.0-alpha.85

## 5.0.0-alpha.84

### Patch Changes

- @panneau/protocol@5.0.0-alpha.84

## 5.0.0-alpha.83

### Minor Changes

- af8749c: `Aside` goes through a list without closing: with `onPrevious` or `onNext`, its header has a previous and a next button before the close button, and ↑ and ↓ run them while the focus is on the aside itself, never on a field, a menu or a dialog inside it. The button without its callback is disabled, at the first or the last item, and the aside takes the focus of the button that led there. The aside can take the focus (`tabIndex` -1 by default). Its header also takes `titleEnd`, right after the title, for the state of the item (a `Badge`), and `subtitle`, under it; both wait while `isLoading`. Before the content of a narrow layout, `titleEnd` follows the title on the aside's button. New messages: `panneau.ui.previousItem` and `panneau.ui.nextItem`.

### Patch Changes

- 6b5058f: Code that loads on first use loads again after a failed load, everywhere: the pages off the path of lists and forms (login, account, dashboards, flows), the calendar layout, the menus and dialogs of lists, the searchable select, the locale tools of forms and the help of the shortcuts. As for the fields in alpha.82, a tab left open across a deploy kept the failure for the life of the page, and "Try again" could do nothing. A page whose code didn't load now says so, with "Try again" and "Reload the page" (`ErrorPage` has the kind `not-loaded`), a field says it couldn't be loaded for a part of it too, and a phone number in a list shows as text when its display doesn't load.
- 451161f: Every button of the card of a media has its label: "Upload" and "Remove" join "Edit" and "Choose", where they were an icon alone. The tiles of a gallery and the rows of several files keep their icons, for the room they have.
- @panneau/protocol@5.0.0-alpha.83

## 5.0.0-alpha.82

### Patch Changes

- 683ea20: Three things that were easy to miss are easier to see. On the card of a single media or image, choosing another one from the library is a button with its label ("Choose"), next to "Edit", instead of an icon alone. In the media picker, the "Library" and "Upload" tabs have their icons. In a form, "Saved" confirms the save: its icon takes the success color, comes in a little larger than it stays, and its check mark is drawn (nothing moves with `prefers-reduced-motion`).
- 5469121: A field whose code loads on first use (address, phone, map, link…) can load it again after a failed load. `lazyFieldEntry` kept the failure for good, so the "Try again" of a form could never bring the field back; a failed load is now replaced the next time the field mounts, and throws a `FieldLoadError`. For it, a form says that the field couldn't be loaded, not that it can't be displayed, and offers to reload the page next to "Try again": a page opened before the files of the admin were replaced on the server can only get them by reloading.
- @panneau/protocol@5.0.0-alpha.82

## 5.0.0-alpha.81

### Patch Changes

- @panneau/protocol@5.0.0-alpha.81

## 5.0.0-alpha.80

### Patch Changes

- @panneau/protocol@5.0.0-alpha.80

## 5.0.0-alpha.79

### Minor Changes

- 09b3809: A delete can offer the items that go with the deleted ones (decision 0137): the event created for an order, the variants of a product. An action with `related` lists them, by group, in its dry run; the confirmation of a list and of the header of an item offers each group as a checkbox (unchecked unless the backend offers it checked), whose items can be unchecked one by one ("Choose items"), and the delete runs at once, as before, when nothing goes with the items. The request names the chosen items in `related`, the toast says what went with the items and what was left out ("Left out: 1 event"), and "Undo" puts them back. `@panneau/protocol` adds `related` to `Action`, `ActionRequest`, `ActionResult` (`ActionRelatedGroup`, with the `results` of the chosen items left out) and its `undo`, and to `run_action` of agents; the mock backend takes `deletesWith` (with `exclusive` groups), and the conformance kit checks a delete with related items (`writes.related`).

### Patch Changes

- Updated dependencies [09b3809]
  - @panneau/protocol@5.0.0-alpha.79

## 5.0.0-alpha.78

### Patch Changes

- @panneau/protocol@5.0.0-alpha.78

## 5.0.0-alpha.77

### Patch Changes

- @panneau/protocol@5.0.0-alpha.77

## 5.0.0-alpha.76

### Patch Changes

- 4f63138: Lists dim the items that aren't live (decision 0133). On a resource whose form has a `publication` panel or component, the table, the cards and the gallery show the title of an item that isn't published, or is scheduled for later, in the muted color, with its image at half opacity. The link of the title also has "Not published" as its description, for screen readers, and keeps the title as its name. The rule is the one of the panel's Publish button: the `published` field when the resource has it, or else the status, or else the date. Lists ask for these fields even without their columns. `@panneau/core` has `getItemPublication()` and `isItemLive()`, and `ListView` takes `itemPublication`. Nothing changes for a resource without a publication panel.
- b496ed3: Guided flows in the app (decision 0132). The route `{basePath}/flows/{flow}` starts a flow, or offers to continue the user's open run of it, and `{basePath}/flows/{flow}/{run}/{step}` shows a step of a run: its progress, the form of the step, Back, Skip and Continue, with "Finish later" and Cancel in its header. Cancel asks before ending a run that saved items, "Keep them" having the focus, and offers "Delete them" when the run can delete them. A finished run shows what it saved as cards, its message and its links, and "Done" goes back where the flow was started; a list started from its create button highlights the item the flow created. A flow starts from the `flow` widget, now a built-in widget type of `@panneau/protocol`, the `flow` menu entry, the "Flows" group of the palette, with "Continue" for an open run, the menu of the create button of a list with `createFlows`, after its types in a resource with types, and the `flow` actions of a list, which `ActionRunnerProvider` runs through its new `onStartFlow`. `@panneau/data` has `storeFlowRun()`, which keeps a run and refreshes what it changed, the `flow` widgets included.
- 29cb80f: The parts of guided flows below the app (decision 0132). `@panneau/ui` has `Steps`, the progress of a task in several steps: every step in order, the current one marked (`aria-current="step"`), those done checked and those skipped marked, and a button on the steps the user can go back to; below 40rem of its container, one line, "Step 2 of 3 · Selection", over a bar. `@panneau/core` has `getFlowState()`, which reads a run of a flow for the UI: the status of each step, the step shown, the step Back goes to, and whether the shown step can be skipped or finishes the run; and the `flowSteps` kind of plugins. `@panneau/forms` has `Flow`, which draws a run: its progress, and the form of the step shown, with Back, Skip and Continue (or the step's `submitLabel`, "Finish" on the last), through a `FlowSource` that the caller implements; a step with a `component` draws a component of the plugins. `@panneau/data` has `startFlow()`, `getFlowRun()`, `getOpenFlowRuns()`, `submitFlowStep()` and `cancelFlowRun()` on the adapter (optional, in the REST adapter), with `useFlowRun()`, `useOpenFlowRuns()`, `useStartFlow()`, `useSubmitFlowStep()` and `useCancelFlowRun()`. `@panneau/intl` has their messages, in English and French.
- a8e185e: The account page explains how to connect an agent to the MCP server (decision 0135). Under the address of the server in the Connections card, a collapsed "How to connect" section has a tab per client, with the address filled in: Claude on the desktop and claude.ai (Settings, Connectors, Add custom connector), Claude Code (the `claude mcp add` command) and the other clients (the JSON of their configuration), each with a button that copies it. The token is a `YOUR_TOKEN` placeholder that points to the "New personal token" button; the dialog that shows a new token fills the real token in the command and the configuration. The definition can say more with two optional fields of `agents.mcp`: `oauth`, whether the server accepts OAuth, which shows the tab of Claude's connectors (they take no pasted token) and drops the header when the user can't make personal tokens, and `helpUrl`, the site's own instructions, which the section links to instead of its tabs. The server takes the name of the Panneau in lowercase letters, digits and dashes in the clients.
- 4652066: Plainer texts and fewer ornaments in the admin:
  
  - The welcome of the home page follows the time of day, in the browser's time zone: "Good morning, Ada." from 5 to noon, "Good afternoon, Ada." until 6 pm, "Good evening, Ada." until midnight, then "Hello, Ada." (in French, "Bonjour" and "Bonsoir"). It doesn't change while the page stays open. `panneau.app.welcome` takes a new placeholder, `time` (`select`: `morning`, `afternoon`, `evening`, `other`): a project that rewords it can keep `{name}` alone.
  - The home page without widgets lists the resources, each with its icon, title and description, separated by rules, in place of a grid of cards. The links are the same. The `.panneau-pages-resources`, `.panneau-pages-resource`, `.panneau-pages-resource-icon`, `.panneau-pages-resource-title` and `.panneau-pages-resource-text` classes are new.
  - An image of an `image` field has badges only for what stands out. Edits over the library's version, the default, no longer show "Over the library's edits", and a crop no longer shows "Cropped for this use" where the field requires one. Edits over the original file, when the library has its own, show "Without the library's edits" (`panneau.media.image.fromOriginal`, reworded). **Breaking:** the message `panneau.media.image.overLibrary` is removed.
  - What can't be shown says so to the person who edits, and names the missing type in the console, in development: "This page can't be shown.", "This preview can't be shown.", "This part of the page can't be shown." and "This field can't be edited here. Its value is kept." **Breaking:** `panneau.app.missingPage`, `panneau.app.previewMissing`, `panneau.app.missingWidget` and `panneau.fields.missingPlugin` no longer take `component` or `type`.
  - Reworded, in English and French: `panneau.media.picker.stillProcessing` ("Still being processed: you can already use it."), `panneau.editor.html` ("Content that can't be edited here"), `panneau.media.editor.focalIntro` ("Automatic crops keep this point in view:") and `panneau.app.dashboardEmpty` ("This page has nothing to show yet.").
- 32fbd48: A resource can have `help`: how it works, for the people who use it (decision 0134). It is plain text, with paragraphs separated by a blank line and lines that start with `- ` as a list. The app shows it behind a help button, first among the actions of the header of the list and of the form, in a popover. Nothing shows without it.
- Updated dependencies [b496ed3]
- Updated dependencies [3684ae9]
- Updated dependencies [a8e185e]
- Updated dependencies [32fbd48]
  - @panneau/protocol@5.0.0-alpha.76

## 5.0.0-alpha.75

### Patch Changes

- cd22d60: An item can give the URL of its page on the site, `siteUrl`, and the app shows a built-in "View on site" action (`visit`) on the items that have one, in their row and in their header, which opens the page in a new tab (decision 0131). The definition declares nothing; a declared action with the id `visit` changes its label, icon or placement. The protocol has `SITE_URL_KEY`, `VISIT_ACTION` and `getSiteUrl()`, `lintDefinition()` reserves the field name `siteUrl`, and the mock backend keeps the `siteUrl` of its items.
- Updated dependencies [cd22d60]
- Updated dependencies [b6a59fa]
- Updated dependencies [cc59636]
- Updated dependencies [aaf09bd]
  - @panneau/protocol@5.0.0-alpha.75

## 5.0.0-alpha.74

### Patch Changes

- 7461e31: A `relation` filter of several items (`multiple`) in the toolbar of a list is one control on one line, as a `select` filter is: its label inside its box (`Editors: Ada Lovelace and Grace Hopper`), as high as the other controls, where it was a fieldset whose legend sat above the picker, two lines high. The picker sums up the chosen items, as a select of several options does, and lists them first among its results, marked "Selected": a press on one removes it. In "More filters" and in forms, nothing changes. `RelationField` takes `inline` for this, with `compact`, and `@panneau/intl` has the new message `panneau.fields.relationSelected`.
- @panneau/protocol@5.0.0-alpha.74

## 5.0.0-alpha.73

### Patch Changes

- @panneau/protocol@5.0.0-alpha.73

## 5.0.0-alpha.72

### Patch Changes

- 80fdb11: A built-in `usages` panel for the sidebar of a form (decision 0130): `{ "type": "sidebar", "label": "Used in", "panel": "usages" }` shows where the item is used. Its sources are the `relation` filters of the other resources that the user can list whose `resource` is the item's; `props.sources` keeps some of them, in order (`articles`, or `articles:author_id`), and ignores unknown names. Once the panel shows, it asks each source for five items filtered on the item, with their titles only, and shows the count, links to the items and "See all N" to the filtered list; a failed source says so with Retry while the others show. Collapsed, while the sidebar is collapsed before the form on a phone or not placed yet, and in a create form, it asks for nothing. It also shows in the panel over a page where a relation field edits its item, with its links in a new tab. `@panneau/ui` has `useAsidePanelShown()`, which says whether the content of an aside panel shows (`false` until an `AsideLayout` with `narrow="before"` knows where its aside goes), and `@panneau/intl` the `usages*` messages in English and French. A client older than this release renders the panel's children. The media picker leaves out the filters with `"control": false`.
- Updated dependencies [106f962]
- Updated dependencies [80fdb11]
  - @panneau/protocol@5.0.0-alpha.72

## 5.0.0-alpha.71

### Patch Changes

- Updated dependencies [957772b]
  - @panneau/protocol@5.0.0-alpha.71

## 5.0.0-alpha.70

### Patch Changes

- 2fbb13f: A filtered list says so where it is read (decision 0127). In the table, the header of the column a filter filters has a funnel while the filter has a value, named after it ("Filtered by Site: Québec"), which opens a menu that clears it: the column with the id of the filter, or the one named by the new `"column"` of a filter. Next to the range of the pagination, or under the items of a list without one, the list says "Filtered", with "Clear filters", which leaves the search. `ListLayoutProps` has `getColumnFilters`, and `Pagination` and `CursorPagination` have `note`.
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

- 4b58c09: Hide a widget that answers `404` on a dashboard page with params, as the page of an item does: its params name one item, and the widget is refused for it (decision 0120). On a page without params and in a list's summary, a `404` stays an error.
  
  When every widget of such a page, or of the page of an item, is hidden once they have all answered, the page says "There’s nothing to show here." rather than showing its title alone (new message `panneau.app.widgetsAllHidden`, in English and French).
- Updated dependencies [5ebc0ae]
  - @panneau/protocol@5.0.0-alpha.65

## 5.0.0-alpha.64

### Patch Changes

- 52a341a: Invitations (#647, decision 0124): with `auth.invitations`, a user that the backend invited without a usable password opens the link of their email on a page of the app, `{basePath}/auth/invitation?token=…&email=…` (`AUTH_PAGE_PATHS.invitation`). The page shows the email, read only, asks for a password twice, and sends `{ "token", "email", "password" }` to `POST /auth/invitation`: the backend answers `204` and logs the user in, and the app opens its home page. A link that expired or was already used (a `422` with `errors.email` or `errors.token`, as the token of a password reset) says so, with a way to the login page.
  
  - `@panneau/protocol`: `auth.invitations` in the definition and the boot config, `AUTH_PAGE_PATHS.invitation`, the `acceptInvitation` operation in `openapi.json`, the `auth.invitation` conformance check, and invited users in the mock backend (`invited: true`, a `MockMail` of kind `invitation`).
  - `@panneau/data`: `DataAdapter.acceptInvitation()`, optional, implemented by the REST adapter, and its `InvitationAcceptance` type.
- d7bc15a: Suggest a passkey after a login with the password (#648, decision 0125): with `auth.passkeys`, right after a login with the password (and its second factor) or an accepted invitation, a user who has no passkey, in a browser that supports them, sees a dialog with "Add a passkey" and "Not now". Adding one runs the ceremony of the account page, without asking for the password again, since the login just confirmed it; the password dialog only shows if the backend says the confirmation no longer counts. "Not now", or closing the dialog, is remembered by the browser for the user, and the suggestion doesn't come back. Nothing is suggested after a login with a passkey, a provider or a token.
  
  - `@panneau/intl`: the messages of the suggestion, in English and French.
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

- Updated dependencies [091b2fb]
  - @panneau/protocol@5.0.0-alpha.61

## 5.0.0-alpha.60

### Patch Changes

- c108442: The page of a media of a library shows it over its form: a large preview (the image, a player for a video or a sound, the thumbnail of a document) and what the backend knows about its file (name, type, size, dimensions, duration), with a link to the original.
- @panneau/protocol@5.0.0-alpha.60

## 5.0.0-alpha.59

### Patch Changes

- Updated dependencies [7c8b6c0]
- Updated dependencies [d11e48f]
- Updated dependencies [e47b9ec]
- Updated dependencies [a543922]
  - @panneau/protocol@5.0.0-alpha.59

## 5.0.0-alpha.58

### Minor Changes

- de3f3d5: The plumbing of `@panneau/intl` moves to a new `@panneau/intl/internal` entry point (decision 0121): the message descriptors `uiMessages`, `fieldsMessages`, `formsMessages`, `listsMessages`, `actionsMessages`, `appMessages`, `editorMessages` and `mediaMessages`, their types `PanneauMessage` and `PanneauMessageValues`, and `getActionLabel()`. They are internal now, for the `@panneau/*` packages only, and outside semver. `getDefaultMessages()`, which no package imported, leaves the public API.
  
  Message ids stay public API: a project rewords a Panneau message by its id, by spreading its messages after `loadPanneauMessages()` or with `withPanneauMessages()`, not through a descriptor. `en`, `fr`, `panneauMessages`, `getPanneauMessages()`, `withPanneauMessages()`, `loadPanneauMessages()`, `getLoadedPanneauMessages()` and the `MessageCatalog` type don't change. A project that formatted a descriptor of Panneau declares its own message with the same id.
  
  The other packages import the descriptors from `@panneau/intl/internal`.

### Patch Changes

- @panneau/protocol@5.0.0-alpha.58

## 5.0.0-alpha.57

### Patch Changes

- @panneau/protocol@5.0.0-alpha.57

## 5.0.0-alpha.56

### Patch Changes

- 257945a: A form no longer loses a media still being created, or a file still being uploaded. `form.hold(key)` tells the form that work is pending, and returns the function that releases it: a submit waits for the release, then sends the values as they are; a `reset()` before the release cancels it, and it gives `{ status: 'cancelled' }`. Fields get it as their `hold` prop from the form's binding (`useHold()` holds while a condition is true). `MediaField` holds while it creates a media and `FileField` while it uploads (a paused file counts: `useUploads()` returns `sending` until each file is sent or failed); meanwhile the footer says "Sending a file…" and leaving the page asks for confirmation.
- @panneau/protocol@5.0.0-alpha.56

## 5.0.0-alpha.55

### Minor Changes

- d4d906c: The density picker of the user's menu and "Go to…" offers Compact, Comfortable and Large (the `touch` density) instead of "Default". Until the user chooses, the button that matches the definition's density is checked, and choosing it again goes back to the definition's. A value kept by the old "Default" reads as no choice (decision 0104).
- 62b636f: Lists take the keyboard, on the registry of shortcuts (decision 0112), listed in the "?" help: `j`/`k` and the arrows move between the rows of the table and the cards, Enter opens the focused item, `x` selects it, Shift with a move or a click on a checkbox extends the selection, Esc clears it, `/` goes to the search. On the page of a resource, `c` does what "New …" does.
- 05550b5: Resolve localized values one way, and load Panneau's messages one way (#559).
  
  - `@panneau/protocol/runtime` exports `getLanguage(locale)` (`fr` for `fr-CA`) and `getLocalizedValue(value, locale, filled?)`: the value in the locale, its language, then the first filled one. Lists, the repeater's item headers, link labels and credits use it. **Credits now fall back to the language of a regional locale:** in `fr-CA`, a role `{ en, fr }` shows its `fr` text, not whichever comes first.
  - **Breaking:** `getLocalizedValue` is no longer exported by `@panneau/lists`: import it from `@panneau/protocol/runtime`.
  - **Breaking:** `fieldsPlugin` and `listsPlugin` no longer have `locales`, so `loadMessages(registry, locale)` of `@panneau/core` no longer returns Panneau's catalog as plugin messages. `PanneauRoot` and `createPanneauApp()` already load Panneau's messages. An app with its own `IntlProvider` adds them to its messages with `loadPanneauMessages(locale)` of `@panneau/intl`, which loads only the language shown.
  - `@panneau/intl` now depends on `@panneau/protocol`. The docs recommend `loadPanneauMessages()` for an app with its own `IntlProvider`, and say that `withPanneauMessages()`, `en`, `fr` and `panneauMessages` put every language in the app's bundle.
- bcc61ea: The "Go to…" palette acts on the current page (decision 0116). A new "On this page" group, at the top, offers the actions of the item open in its form or panel, which run as their buttons do (same confirmation, runner and toasts), and the commands of plugins that apply. `CommandContext` gets the current `page` (`route`, `resource`, `item`, `selection`), a `Command` declares when it applies with `when(context)`, and `perform(context)` gets the context. Commands without `when` show in their group as before. `@panneau/core` adds `appliesTo()` and `hasSelection()`.
- cb39961: Text and no data in the built-in dashboard widgets ([decision 0119](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0119-text-and-no-data-in-widgets.md)):
  
  - `settings.wrap: true` on a `list` widget shows the whole description of each item, wrapped, instead of one line cut with an ellipsis. An item whose `url` is on another origin opens in a new tab.
  - A `table` widget takes columns of text: `{ "key", "label", "type": "text" }`, whose cells are strings (or `null`), written as they are and aligned to the start. They count in the 6 columns of a table.
  - The `value` of a `metric` widget can be `null`, for no data: drawn as "—", read "No data", with its help, and without its change, trend, target or parts. A 0 stays a 0.
  - `@panneau/ui`: `Tile` takes `descriptionLines` (`1` by default, a number of lines, or `'all'`), and `Stat` takes `value={null}` for no data.

### Patch Changes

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

No changes in this release.

## 5.0.0-alpha.53

No changes in this release.

## 5.0.0-alpha.52

### Patch Changes

- 8f02df8: The details of a connection in the account page (#513) wrap instead of being cut with an ellipsis, so access, dates and expiry stay readable on a phone. In French, "créée le" and "utilisée le" become "création le" and "dernière utilisation le", which agree with a personal token as with an app.
- fb3f8d8: Fields and filters that keep their shape in narrow places.
  
  - The time zone of a date-time and of a range of dates leaves the input (#517): it shows under it, as help text, in short (`UTC−4 · America/Toronto`), with its long name as its tooltip and its description. The input stays on one line, as high as the other controls. `DatePicker` and `DateRangePicker` take a `hint`, shown under the control and describing it.
  - The cards of a relation field give their title the room of the row (#518): "Change" and "Edit" are icon buttons with tooltips, the title keeps a minimum width and shows in full in its tooltip, and a narrow card puts its actions, with its moves, in one "Actions" menu. `@panneau/ui` exports `useReorderMoves()`, the moves of an item of a `ReorderList`, for such a menu.
  - The filter bar of a list keeps a stable layout (#519): its filters are chips with their label inside (`Status: Any`), sized to their content, with their clear button inside. When the search, the filters and the controls of the list don't fit on one line, the search and the controls take the first row and the filters wrap under them. A narrow list doesn't change.

## 5.0.0-alpha.51

### Patch Changes

- 441351f: The connections of the account (#507, decision 0113). The data adapter has `listConnections()`, `createConnectionToken()` and `revokeConnection()` (`GET /account/connections`, `POST /account/connections/tokens`, `DELETE /account/connections/{connection}`), and `queryKeys.connections()`. With `agents.mcp` in the definition, the account page has a "Connections" section: the address of the MCP server to copy, the personal tokens and the apps that let agents in as the user (read, or read and change; made, last used, expires), revoking one after a confirmation that names it, and, when `agents.mcp.tokens` is true, a dialog that makes a personal token, shown once with a button that copies it and forgotten when the dialog closes. Creating and revoking ask for the password when the backend needs a recent one (`423`), as passkeys do.

## 5.0.0-alpha.50

### Patch Changes

- 85067b3: Forms on phones (#501). Below 56rem, the sidebar of a form comes before its fields, collapsed to one line that names its panels (`Publication · Files`), with the error badge of its fields; it opens on a revealed field or an error, and has no box of its own, so its fields are as wide as the form's (decision 0075, amended). `AsideLayout` takes `narrow="before"` and `onBeforeChange`, and `Aside` takes `summary`, `summaryEnd`, `isExpanded` and `onExpandedChange`. The switch of a localized field stays on the line of its label: the label wraps first, and "Copy from …" is only its icon in a narrow field. A narrow repeater puts the tools of an item in a menu ("Actions for item 1"), so that its title keeps the room of its header. On a phone, the save bar of the app's form page is fixed at the bottom of the screen, from edge to edge, on the background of the page's card.
- 687391c: Edit a related item in a panel, without leaving the form (#471, decision 0110): the card of a relation field has "Edit" on the items the user can update, which opens the item's form in the panel over the page that creates related items. Saving updates the item and its card at once, closes the panel and brings the focus back to the card; the form underneath keeps its values and its unsaved changes. In the app's forms, the link of a card opens the item's page in a new tab. `createRelationSource()` takes `editItem` and `linksInNewTab`; `RelationSource` has `edit()`, `canEdit()` and `edited()`; `useRelationReferences()` takes `resolveAll`. New messages: `panneau.fields.edit`, `panneau.fields.editRelation`, `panneau.fields.editRelationFailed`, `panneau.app.itemUpdateForbidden` and `panneau.app.itemGone`, in English and French.
- febe9ba: Fields reorder their items by dragging a handle (#473, decisions 0109 and 0111), with the pointer, touch, or the keyboard, and announce each move:
  
  - Repeaters and blocks: a handle at the start of each item's header. "Move up" and "Move down" stay in the tools. Values, errors, open state and focus follow each item by its key, and "Undo" after a removal still works after a move.
  - Multiple relations: a handle on each card, and a menu of moves ("Move to the start", "Move before…", "Move after…", "Move to the end") before "Remove".
  - Multiple media: a gallery of images reorders as a grid, with the handle and the menu on each image's name; other media reorder as cards. The files of a multiple `file` field reorder too.
  - Read-only and disabled fields have no handle.
  
  `@panneau/ui` adds what they use: `ReorderList` takes `layout="grid"`, lists inside items let the drags of other lists through, `ReorderMenu` is the menu of moves, `TileGroup` reorders its tiles with `onMove` and `itemLabel`, `moveItem()` moves a value of a list, and `isReorderDrag()` lets a drop zone refuse the drags of reorderable items, as the drop zones of files of `@panneau/fields` now do. `@panneau/intl` has the messages of the menu, and `namedItem` for the names of repeater items.

## 5.0.0-alpha.49

### Patch Changes

- f2c5e9f: Polish of the interface (#487):
  
  - `SegmentedControl`: the highlight slides from one segment to the next (`--panneau-duration-slow`, none when the user prefers reduced motion), keeps its padding in every size and density, and the selected segment is readable in the dark scheme.
  - `Pagination` of lists: buttons for the first and the last pages, and the current page opens "Go to page", a number field (Enter goes there, within the pages; Escape closes it). Messages in English and French.
  - `DatePicker` with a time, and the slug field: in a narrow box, such as the form's sidebar, the date and the time go on two lines, the time zone under them starts on the same edge, and the slug's prefix is cut rather than its input.
  - Hints of keyboard shortcuts (decision 0112): `Tooltip`, `IconButton`, `MenuItem` and the items of `CommandPalette` take a `shortcut`, whose keys show at their end. "Go to…" of the sidebar and the dock no longer shows ⌘K on the button, but in its tooltip; the sidebar's toggle shows ⌘\, "Keyboard shortcuts" shows ?, and the Save button's tooltip names it before its keys.
  - The user's menu, top to bottom: who is logged in, a link to their profile; "Preferences", a section closed at first, one row each with a small label: the appearance and the density as rows of icons named by their tooltips, the language as a select; then "Keyboard shortcuts", and "Log out" alone at the end (decisions 0086 and 0104 amended). `Menu` takes `isInline`, to sit in a popover with other controls, and a `SelectOption` takes the `lang` of its label.
  - Lists: the "Select" button keeps only its icon, with its name in a tooltip. A select filter with a value has its clear button in place of its arrow (`Select` takes `onClear` and `clearLabel`, and `FilterControlProps` gives them to a control that clears itself), and a list sorted by a column tints its sort button as a filter with a value.
  - Forms: the floating save bar keeps clear of the home indicator and the rounded corners of phones (`env(safe-area-inset-*)`), and an empty status no longer pushes its button.

## 5.0.0-alpha.48

### Minor Changes

- 54fbe80: One registry of keyboard shortcuts, and a "?" help (decision 0112). `PanneauRoot` keeps the registry, with one listener on the document: `useShortcut()` of `@panneau/ui` registers a shortcut while a component is mounted, with its keys (`Mod+K`, ⌘ on Apple platforms and Ctrl elsewhere), a label, a group, a scope and `perform`. The element that holds the focus gets a key first, then the open dialog, then the page; a shortcut of the page never fires under a dialog. Single keys (`?`) never fire while the user types, and users can turn them off in the help, which the browser remembers (`panneau:single-key-shortcuts`). `?` opens the help, a dialog that lists the shortcuts registered now by group, also from the user's menu and "Go to…" (`useShortcutHelp()`); it loads when it first opens. `formatShortcut()`, `useFormatShortcut()` and `useShortcutLabel()` format keys for tooltips and `aria-keyshortcuts`, in the Save button, the sidebar, the dock and the editor's toolbar. ⌘K, ⌘\ and ⌘S / ⌘Enter move to the registry with the same behaviour, except that ⌘\ is ⌘\ only on Apple platforms and no longer works under a dialog; a form shown without a `PanneauRoot` no longer takes ⌘S. Plugins add `shortcuts`, as they add `commands`: an id, keys, a label, a group and `perform` (`Shortcut`, `getShortcuts()` of `@panneau/core`). `@panneau/intl`: `panneau.forms.saveShortcut` is gone (the tooltip of Save comes from the formatter); new messages for the help, `panneau.app.toggleSidebar` and `panneau.forms.shortcutsGroup`.

### Patch Changes

- 291ac00: The toolbar of lists stays in place, and takes less room. Each layout shows only the controls that change it: the calendar has no sort, no "Columns" and no "Select", and the gallery no "Columns". The sort is a menu in every other layout, table included: its button shows the column it sorts by and an arrow of its direction ("Sort by: Title, descending" for screen readers), or only its icon with the default sort, instead of a select whose value was cut. "Columns" and "Select" are icon buttons, named by their tooltips, with the same accessible names as before; "Done" keeps its label while selecting. The controls that come and go with the layout or the selection sit before the layout switch, which no longer moves when the layout or the selection changes. On a phone (a list 40rem wide or less), the layout switch, "Select" and a "More options" menu take one row, under the search and the "Filters" button: the menu holds the sort, the columns (in a dialog) and the actions of the list. The table already shows its rows as cards there, with their labels, thumbnails and edits in place, so the layout switch leaves out the cards on a phone, and a list that chose them shows its table. The `.panneau-list-view-table-sort` class is removed. The menu of a narrow toolbar and the built-in calendar layout load with `import()` when a list shows them, with a skeleton of the calendar meanwhile: the first page of an app doesn't load their code.
- 9298806: "Copy from …" for localized fields, and an optional language switch for a form. An empty language of a localized field can be copied from a filled one, which makes the form dirty like any edit. A form can ask for one language switch above its fields: `form.languageSwitch: true` on a resource in the definition, or `languageSwitch` on `FormView` and `Form`. It sets the language of every localized field at once, says which languages have errors or miss required values, is remembered by the browser for every form with the switch, and moves to the language of an error reached from the summary or after a failed save; a field can still switch on its own until the form's switch changes again. Without the setting, the default, each localized field keeps its own switch only, as before. `@panneau/fields` exports `ContentLocaleContext`, `useContentLocale()` and `useFieldLocale()` (decision 0108).
- 2451268: `ReorderList`, `ReorderItem` and `ReorderHandle` reorder the items of a list by dragging a handle (decision 0111): with the pointer and touch through the browser's drag and drop, and with the keyboard and screen readers through React Aria's (Enter or Space picks an item up, Tab or the arrows go from place to place, Enter or Space drops, Escape cancels). Only the handle drags, so the text and fields of an item stay selectable and keep their focus. The list is controlled: it calls `onMove(from, to)` and says the move in a status message. A line shows where the item would go, and items slide to their new places with `--panneau-duration-slow`, not with reduced motion. New messages in `uiMessages`: `reorderItem`, `reorderHandle`, `reorderBefore`, `reorderAfter`, `reorderMoved`.

## 5.0.0-alpha.47

### Patch Changes

- 2aab034: Save only what changed, from anywhere on the page. The Save button of an update without changes is disabled: it stays in the tab order, says "No changes to save" to assistive technologies, and submitting the form (Enter in a field, a shortcut) sends no request. A create form can always be saved. ⌘ S and ⌘ Enter (Ctrl S and Ctrl Enter elsewhere) save the form of the page wherever the focus is, and the form of an open dialog (the parameters of an action) rather than the page under it; ⌘ S never opens the browser's "Save page" while a form is shown. `FormView` and `Form` take `onDirtyChange`, and the app marks the title of the tab (`• `) while the form of an item has unsaved changes.
- 79abfd4: Undo a removal in a field: removing an item of a repeater, a card of a relation or a media of a media field now offers "Undo" in a toast (decision 0063), which puts it back at its place, with its value. Outside a `PanneauRoot`, where there is no toast region, the removal stays immediate. Repeater items now have a stable key, which isn't part of their value: the state of their fields (an editor's history), whether they are expanded and the focus follow them when they move. `@panneau/ui` exports `useUndoToast()`, which offers "Undo" in a toast and is `null` outside a `PanneauRoot`.
- ff56beb: The publication badge says what is saved. The `publication` component and panel show the state of the item as it was last saved (the form's initial values, which follow each saved version), and say apart, in the `warning` tone, when the publication fields have unsaved changes ("Published · Unsaved changes"). A Publish or Unpublish whose save doesn't succeed (invalid values, a `422`, a conflict, an error) puts the publication values back as they were before the press, and keeps the other edits. A scheduled item becomes Published when its date passes while the form is open, with a timer set for the date. Publish and Unpublish also save an item that has no other changes: a form's submit reads whether it has changes when it happens, not from its last render.
- a55f51b: Confirmations and toasts of actions name the item or the resource (decision 0062). The confirmation of the built-in `delete` names what it deletes in its title: "Delete “Spring contest”?", "Delete 3 articles?"; the confirmation of another action says it in its message: "“Archive” will apply to 3 articles.". `ConfirmDialog` takes `itemLabel` (the title of the item) and `labels` (the resource's singular and plural), and `ListView` takes `resourceLabel` for its confirmations: the app passes them, by the `itemTitle` and `label` of the resource. An action that fails from the header of an item names it: "“Archive” failed for “Spring contest”.". The mock backend's delete writes the message we want backends to write: "“Spring contest” deleted.", "Page deleted.", "3 pages deleted.", in place of "1 deleted.". New messages in `@panneau/intl`, in English and French: `confirmDeleteTitle` and `confirmMessageFor` of `listsMessages`. `ConfirmDialog` loads its dialog with `import()` when a confirmation first opens, out of the JavaScript of the first page.
- ecf96f3: The calendar of a list says when a month has no items ("No items in November 2026"), in an empty state where its grid would be, with its buttons to the other months above it, rather than a grid of empty days; it doesn't say so while the items of the month load. Each item shows its state next to its title, as a dot in the tone of its option, the tone of its badge in the table and the cards, with the state's label for screen readers, and its whole title on hover. `ListView` takes `itemStatus`, the field that holds the state of items (`itemStatus` of the resource, decision 0103), which the app passes; layouts get `getItemStatus()`, and `ListCalendarProps` has `isLoading`. The built-in calendar layout loads with `import()` when a list shows it, with a skeleton of its grid meanwhile.
- 060c1e9: Relation fields reach every result, say how many there are, and show where each item stands (#436, decision 0103). The picker loads the next results as its list scrolls to the end, and says "20 of 45 results" when the source counts them: a `RelationSource` can give `searchPage(resource, query, { signal, next })`, which `createRelationSource()` does from the `meta` of the list (page numbers or cursors). A resource can name the field that holds the state of its items with `itemStatus`, a new optional setting of the protocol, usually a `select` with tones: results and cards show its label as a badge in its tone (`RelationReference.status`). The empty single field now takes the width of its column, as its card does, and its list is as wide (#410). `ComboBox` takes a `badge` on its items, `onLoadMore` and `isLoadingMore`, and a `footer`.
- b754dda: Media fields take files dropped anywhere on them, their media included, with a visible and announced drop state and the same checks as their button (types, size, one file without `multiple`), and files pasted while the focus is inside them, except in a text input. The search of the media picker, and its text filters, wait for a pause in typing (300 ms), and Enter searches at once. A media uploaded in the picker or the media library now shows first in the library it went to, whatever the sort, until the next search, filter or sort, and once only when the pages that follow have it too. `@panneau/fields` exports `FileDropZone`, the zone that takes these drops and pastes, and `FilePicker` gets `isDroppable`, `false` inside one.
- 3eb376c: Fixes in fields. An invalid `Select` has the red border and focus ring of an invalid text input. The map of a location or an address field no longer zooms when the page scrolls over it: the wheel scrolls the page, with a hint to hold ⌘ (Ctrl elsewhere) or to click the map, which then zooms with the wheel; its buttons, a pinch, a double click and the + and − keys still zoom it. Date-time and date range fields name the time zone they are typed in, in the locale, with its offset on that day (`Eastern Time (UTC−4)`), and lists show ranges in another zone the same way. `DatePicker` takes `end`, content at the end of its control.
- 7e99405: A definition can turn on the shortcuts of a `date` field: `settings.shortcuts` lists `today`, `yesterday`, `tomorrow`, or dates worked out from today or from another date field of the same object (`{ "label": "A year after the start", "from": "starts_on", "years": 1 }`), disabled while that field is empty. A single `select` with more than 10 options, or with `settings.search: true`, is a combo box whose options are filtered as the user types, with the same value; `settings.search: false` keeps the dropdown. The protocol describes both settings (`DateSettings`, `DateShortcut`, `SelectSettings`, `DATE_SHORTCUTS`), and `validateDefinition()` checks them.
- 8ad5274: Rich text: ⌘K (Ctrl+K elsewhere) opens the link dialog on the selection, rather than the app's "Go to…" palette, which still opens outside the editor. The tooltips of the toolbar name the shortcut of their button (⌘B, Ctrl+Shift+8), and buttons have `aria-keyshortcuts`; `RichTextButton` takes a `shortcut`. With a `resource`, a `richtext` field links to items of the site: its link dialog searches them with the relation source, as `page` links of `link` fields do, and still takes a URL (decision 0107). Such a link is `<a href="…" data-page-id="12" data-page-resource="pages">`, and the backend writes the item's URL in `href`. `@panneau/fields/link` exports `PagePicker`. HTML kept as it was written now says what it is ("Embedded video", "Embedded post", "Table", "Image") with its provider and URL, a video of a known provider shows a player drawn in its place, and its element (`figure.media`) is in a tooltip; `HtmlNodeOptions` takes `labels` by `KeptHtmlKind`.
- 55eced0: Users choose the density. The user's menu has "Density" after "Appearance": Compact, Comfortable, and Default, the density of the definition's theme, checked until the user picks another. "Go to…" offers the same choices. The browser remembers the choice, like the color scheme (`panneau:density`). With the `auto` density, touch screens keep the touch density whatever the user chose, and have no choice. `theme.lockDensity: true` in a definition hides the choice and ignores one kept in the browser.
- d256517: List filters say which are active, keep the secondary ones in "More filters", and fit a phone. A filter control with a value is marked, in the tones of what is selected (`--panneau-selected-*`), with a button that clears it. A filter of the definition shows first in the toolbar with `"primary": true`; the others are behind a "More filters" button, with the count of those that are active, and without any `primary`, the first 3 show first. A filter with a value keeps its chip under the toolbar. In a narrow list (a phone), every filter is behind one "Filters" button with the count of the active ones, which opens them in a sheet, next to the search. The page sizes of a list are a setting of the resource: `perPageOptions` of its list, 10, 20, 50 and 100 by default, which `resolveList()` of `@panneau/core` now gives (`DEFAULT_PER_PAGE_OPTIONS`) and the app offers. A page size the browser remembers for a list that it no longer offers falls back to the list's `perPage`.
- 4686a26: Repeater and blocks (decision 0109). Each item has "Duplicate", which adds a copy right after it, expanded, with the focus on its header. Between two items, a control that shows on hover and keyboard focus adds an item there, or opens the menu of block types. That menu shows each type's `icon` and its new `description`. A repeater's `settings.itemTitle`, or a block type's `itemTitle`, names the field (`"title"`) or the template (`"{first_name} {last_name}"`) that titles each item; `RepeaterSettings` describes the settings of a repeater, and `validateDefinition()` checks them. The built-in repeater now loads with its first use, as the other heavy field types do: the first page of an app doesn't load it.
- 1350d30: A form no longer drops what is being typed when its item gets a new version (a refetch on focus, after an action, or a save while typing). A form without unsaved changes takes the new version; a form with unsaved changes keeps them, says that a newer version was saved, and its "Compare" opens the conflict dialog. New: `form.refresh(item)`, `form.reviewNewer()` and `newer` in the form state in `@panneau/core`, and the `item` prop of `Form` in `@panneau/forms`.

## 5.0.0-alpha.46

No changes in this release.

## 5.0.0-alpha.45

### Minor Changes

- e0865af: Focus and announcements in lists (decision 0095). `@panneau/lists`: the focus that was in an item that leaves a list goes to the same control of the next item, or of the previous one, or to the list (a group named like it) when it is left empty; an item that leaves goes when its fade ends (`animationend`), with a timer only when the animation doesn't end, instead of a copy of `--panneau-duration-slow`. The built-in layouts give each item's element `data-item-id`. `ConfirmDialog` opens on "Cancel" for a destructive action, and its confirming button is pending, not disabled, while the dry run counts, so it keeps the focus. `ListView` has one polite status message of its results, said after a new search, filter or page: how many items, or that none match. `@panneau/intl`: the messages `resultsCount` and `resultsOnPage` of lists, in English and in French.
- 3117891: Panneau's messages load on first use, in the language the app shows (#346): a minimal app goes from 1600 KB to 1544 KB minified (499 KB to 485 KB gzip). `@panneau/intl`: `loadPanneauMessages(locale)` loads the messages of every package for a locale with an `import()` the first time, and `getLoadedPanneauMessages(locale)` returns them once loaded. `@panneau/ui`: `PanneauRoot` loads them, and renders in English until then, without the English catalog. `@panneau/app`: the app waits for them with the messages of the plugins. `@panneau/fields` and `@panneau/lists`: `locales.fr` of `fieldsPlugin` and `listsPlugin` is a loader. The thumbnails of the embed display, the embed field and the media field load when scrolled to (`loading="lazy"`).

## 5.0.0-alpha.44

### Minor Changes

- 333cb75: Empty states, avatars, tiles, button groups and breadcrumbs (decision 0092). `@panneau/ui` exports `EmptyState` (an icon, a title, a description and actions, in two sizes), `Avatar` and `AvatarGroup` (a picture, or initials on a tint of a chart color picked from the name, with a ring in a tone and a status in words for a state of the person), `Tile` and `TileGroup` (a media, a title, a description and actions, and the whole tile a link with `href`), `ButtonGroup` (attached buttons, and split buttons with a `MenuTrigger`) and `Breadcrumbs` (with the middle crumbs folded into a menu by `maxItems`), with their component tokens. `TextArea` takes a `header` and a `footer`, drawn inside its box. `@panneau/intl` has their messages, in English and French. Empty lists and lists without a match, and widgets of the dashboard without data, show an `EmptyState`; the user's menu shows the user's initials in the color of their name.

## 5.0.0-alpha.43

No changes in this release.

## 5.0.0-alpha.42

### Minor Changes

- 019247e: Date shortcuts. `DateField` (and `DatePicker`) take `shortcuts`: small buttons under the control that fill it with a date, such as today, yesterday, or a date the app works out from other values of the form (a year after the start). Each shortcut has a `label` and a `value` (an ISO date for `DateField`, a `DateValue` for `DatePicker`); a `null` value disables its button, for a date that can't be worked out yet. The buttons are a group named "Shortcuts" (`panneau.ui.dateShortcuts`, in English and French), and are disabled with the field.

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

No changes in this release.

## 5.0.0-alpha.37

### Minor Changes

- 0d49d7d: Dashboards as pages (decision 0084). A page whose component is the built-in `dashboard` carries its own `widgets`, and the app draws them under the page's label, or says it has none. The home page is the dashboard of `pages.home`: its widgets are `pages.home.widgets`, or `dashboard.widgets`, which stays as the shorthand, so existing definitions don't change.
  
  - `@panneau/protocol`: `widgets` on a `Page`, `getDashboardWidgets(definition, page)`, `getDashboardPages(definition)`, `HOME_PAGE` and `DASHBOARD_COMPONENT` in `@panneau/protocol/runtime`. `validateDefinition()` checks the widgets of every dashboard page, and refuses `widgets` on another page. `GET /dashboard/widgets/{widget}` takes `page` (`home` without it) in the OpenAPI document, the mock backend answers the widgets of every dashboard page (its widget functions get the `page`), and conformance checks each dashboard page, and that a widget is a `404` on a page it isn't on.
  - `@panneau/data`: `getWidgetData(widget, { page })`, `widgetDataQueryOptions(adapter, widget, { page })` and `useWidgetData(widget, { page })`. The key of a widget, `queryKeys.widget(widget, { page })`, now ends with its page, still under `['panneau', 'dashboard']`.
  - `@panneau/app`: the built-in `dashboard` page draws the widgets of its own page, and a menu links to it as to any page. `@panneau/intl`: the message of a dashboard page without widgets.
- 757b4fb: One user's menu at the bottom of the sidebar (decision 0086). The footer only shows the user's avatar, name and email, as one button that opens a menu: who is logged in with their whole email, "Profile", "Appearance" and "Language" as choices with a check on the current one, then "Log out". In the rail, the avatar alone opens it. The dock's user's menu is the same menu. The buttons of the appearance and of the language and the "Log out" button leave the footer, and `@panneau/intl` gains `panneau.app.userMenu` ("Your account ({name})"), the label of the button.
  
  The classes `.panneau-sidebar-user-link` and `.panneau-dock-user-menu` are gone: the user's button is `.panneau-sidebar-user` (with `[data-current]` on the profile), and the menu's popover `.panneau-user-menu-popover`.
- ddb93fe: One period for a dashboard page or a summary (decision 0084). A dashboard page (`pages.<id>.period`, or `dashboard.period` for the home page) or a summary (`summary.period`) declares `period: { options, default }`, among `7d`, `30d`, `90d`, `month` and `year`. A segmented control in its header chooses it, and the URL keeps it (`?period=90d`). Widgets on a resource get its days in the `date-range` filter that `settings.period` names, widgets with data of their own get `period[option]`, `period[from]` and `period[to]` unless `settings.period` is `false`, and on a summary the period is the list's own `date-range` filter, so it filters the rows too.
  
  - `@panneau/protocol`: `OverviewPeriod` and `SummaryPeriod`, on `Page`, `dashboard` and `ResourceSummary`, and `settings.period` of widgets, checked by `validateDefinition()`. The `period` parameter of `GET /dashboard/widgets/{widget}` in OpenAPI. `OVERVIEW_PERIODS`, `getPeriodRange()`, `getDefaultPeriod()`, `readPeriodOption()`, `findPeriodOption()`, `localDay()`, `isDay()`, `getDashboardPeriod()`, `getSummaryPeriodFilter()` and `followsPeriod()` in `@panneau/protocol/runtime`; `toWidgetDataParams()` and `readWidgetDataQuery()` write and read the period. The mock backend gives widget functions the `period`, and refuses a wrong one with a `422`; conformance checks the widgets that follow a period.
  - `@panneau/data`: `getWidgetData()`, `widgetDataQueryOptions()` and `useWidgetData()` take a `period`, which keys the data.
  - `@panneau/app`: the period control of dashboard pages and summaries. `@panneau/intl`: the names of the periods.
- 94074cc: `LineChart` reads without a pointer: a monotone curve with an area that fades out, a scale of round graduations with lines across the plot, dates at regular steps under it, and the last value at the end of the line. New props: `axisLabel`, `showMax`, `showLast`, `showAxis`, `domain`, `formatTick`, `curve`, and `isInteractive`, which shows the value of the point under the pointer or chosen with the arrow keys. A point can have a `shortLabel` for under the plot. The line draws itself when the chart appears. New tokens `grid-color` and `reveal-duration`; `dot-size` is now 8px and `area-opacity` 0.2. The `series` widget gives full dates to the table and short ones to the axis, is interactive past 31 points, and writes the amounts of a sum of money on its scale too.
- 7d7408d: Widgets can count and sum a resource (decision 0084). A list declares its `aggregates` (`sum`, `groupBy`, `dates`), and `GET /resources/{resource}/aggregate` answers their count or sum, by period or by field, in the shape of a widget, with its schemas, checks, OpenAPI path, mock backend and conformance checks. `breakdown` is a new built-in widget type, drawn by the new `BarChart` of `@panneau/ui`, and a `stat` can have a `target`, drawn by the new `Meter`. On the dashboard, a `series`, a `breakdown` and a `stat` that sums read the aggregates of a resource, through `getResourceAggregate()` and `useResourceAggregate()` of `@panneau/data`.
- a339007: A summary above the list of a resource (decision 0084). A resource declares `summary: { widgets, list? }`: widgets drawn between the header of its list page and the list, in the grid of a dashboard, which the user can hide (the browser remembers it per resource). The widgets on the resource and those with data of their own follow the list's current filters and search, unless `settings.followsList` is `false`. With `list: "collapsed"`, the resource opens on its summary, its list folded under it behind "Show the N items".
  
  - `@panneau/protocol`: `Resource.summary` (`ResourceSummary`) and `settings.followsList`, checked by `validateDefinition()` at `resources.<i>.summary.widgets.<j>`. `GET /dashboard/widgets/{widget}` takes `resource`, with the list's `filter[…]` and `q`, for the widgets of a summary; `page` and `resource` together are a `422`. `getSummaryWidgets()`, `getSummaryResources()`, `followsList()`, `toWidgetDataParams()` and `readWidgetDataQuery()` in `@panneau/protocol/runtime`. The mock backend answers the widgets of summaries, whose functions get the `resource` and the `query` of the list (their `page` is `null` there), and conformance checks them.
  - `@panneau/data`: `getWidgetData()`, `widgetDataQueryOptions()` and `useWidgetData()` take `resource` and `query`, keyed apart from the widgets of pages. Changes to the items of a resource refetch the widgets of its summary.
  - `@panneau/app`: the summary on the list page. `@panneau/intl`: "Summary", "Show the list" and "Show the N items".

## 5.0.0-alpha.36

### Minor Changes

- c2b7df7: Add a language switcher to the shell (decision 0083). The definition can list the languages of the interface in `interfaceLocales`, each with its label and the URL that switches to it. With two or more, the sidebar has a language button beside the appearance's, the dock's user menu a "Language" section, and "Go to…" a command for each other language. Choosing one goes to its URL with `next`, the page to come back to. The protocol documents `GET /locale/{locale}` as an optional endpoint for that URL.

## 5.0.0-alpha.35

No changes in this release.

## 5.0.0-alpha.34

No changes in this release.

## 5.0.0-alpha.33

No changes in this release.

## 5.0.0-alpha.32

No changes in this release.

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

No changes in this release.

## 5.0.0-alpha.27

No changes in this release.

## 5.0.0-alpha.26

### Patch Changes

- 8461e06: Lists show their checkboxes once "Select" is pressed in their toolbar (decision 0070), and hide them with "Done", which clears the selection. Without it, rows have no column of checkboxes before them, and their titles line up with the headers and the filters. A selection shows the checkboxes too, and running a selection action ends it. Shown checkboxes no longer wait for hover.
- e322361: "Show" in the toast of a run opens the list of the items it changed (decision 0069). Every list has a filter on the ids of its items, `filter[ids][]=12`, at most 100 (`IDS_FILTER`, `IDS_FILTER_LIMIT`), which the mock and local lists apply. Lists show it as a chip, "2 items", that removes it. A list's definition can no longer declare a filter with the id `ids`. The conformance kit checks that a backend reads it (`list.filter-ids`). `ActionRunnerProvider` takes `onShowItems(resource, ids)`, which the app gives, and offers "Show" for the items of a selection by ids that the run changed, when the toast has no "Undo", "Details" or "Download".

## 5.0.0-alpha.25

### Patch Changes

- f316d86: The address field checks its postal code for Canada and the United States, the countries whose format the `postalCode` rule knows, once the code loses focus and then as it is typed: "Enter a postal code like H2X 1Y4." or "Enter a ZIP code like 12345.", in English and French. It no longer waits for the form to say so. The form's errors, once shown, replace that check.
- f316d86: An embed can say how long its video or sound lasts: `duration`, in seconds, when its provider gives it (Vimeo's oEmbed does). The preview of the embed field shows it over the thumbnail, as players do (`2:14`), or after the provider without a thumbnail, and has a button that opens the embed in a new window ("Open in a new window", in English and French) instead of being a link as a whole.

## 5.0.0-alpha.24

No changes in this release.

## 5.0.0-alpha.23

### Patch Changes

- c310e38: "Expand all", "Collapse all" and "Has errors" for the items of repeaters, and "Open the page in a new window" and "This address can’t be changed." for slugs (decision 0068), in English and French.

## 5.0.0-alpha.22

### Patch Changes

- d8a77d0: After a create, the list (decision 0066):
  
  - `@panneau/app`: creating an item goes back to the list of its resource, in place of the create page, instead of opening its edit page with a toast. The list highlights the new item and scrolls it into view. Only a list that doesn't show it (its filters, its sort or its page) says it was created, in a toast with "Open".
  - `@panneau/lists`: `ListView` takes `highlightedItemId`: the item gets a subtle background that fades after about 3 seconds (without the fade when the system asks for less motion), is scrolled into view, and is marked `data-highlighted`. Layouts get `isHighlighted(item)`.
  - `@panneau/ui`: toasts rise above a footer that sticks to the bottom (`useToastOffset()`) only while it covers the bottom of the viewport. The footer of a short form, after its last field, no longer sends them up the screen.
  - `@panneau/intl`: "Open", for the toast of a created item, in English and French.
  - `@panneau/protocol`: the mock backend gives a created or duplicated item an id that none of the items it started with has.
- d8a77d0: Relation fields show their items as cards (decision 0067): the item's image, or its resource's icon, its label, linked to the item, its description, and buttons to change or remove it. "Change" opens the picker in place of the card, Escape or "Cancel" keeps the item, and the focus stays where the user was. Several items are a list of cards above the picker. `compact` keeps the former look (the item as the text of its picker, several items as chips): list filters use it.
  
  - `@panneau/fields`: `RelationReference` has an optional `description` and `imageUrl`, and `RelationSource` optional `describe(resource)` and `getItemHref(resource, id)`. References without the image or the description that the items of their resource have get them from `resolve()`. `createRelationSource()` fills them from the `itemSubtitle` and `itemImage` of the definition, and takes `getItemHref`. The options of the picker show the image and the description.
  - `@panneau/protocol`: `getImageUrl()` moves from `@panneau/lists` to `@panneau/protocol/runtime`. `@panneau/lists` still exports it.
  - `@panneau/app`: the cards of a form link to their items.
  - `@panneau/intl`: "Change", "Change {item}" and "Cancel" of relation fields, in English and French.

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
- 93223bd: Quicker long forms ([#227](https://github.com/folkloreinc/panneau-js/issues/227)):
  
  - `@panneau/forms`: ⌘ Enter on Apple platforms, Ctrl Enter elsewhere, saves a `FormView` (and a `Form`) from any of its fields, a text area and the rich text editor included. Keys pressed in a dialog or a popover that a field opens are left to it. The submit button gives the shortcut in its tooltip and in `aria-keyshortcuts`. After a failed save, every collapsed section that holds an error opens, not only the one of the first error; tabs keep their error counts, and the tab of the first error shows.
  - `@panneau/editor`: Mod-Enter no longer adds a line break, so that it saves the form. Shift Enter still does.
  - `@panneau/ui`: `Button` (and `IconButton`) render `aria-keyshortcuts`, which React Aria left out: the "Go to…" button of the sidebar now gives its shortcut too.
  - `@panneau/intl`: the `panneau.forms.saveShortcut` message, in English and French.
- 11bcf36: Toasts (decision 0062):
  
  - `@panneau/ui`: toasts show at the bottom, centered, above what sticks to the bottom of the page (`useToastOffset(ref)`), and take the whole width on a phone. `PanneauRoot` takes a `toastPlacement` (`bottom`, `bottom-end`, `top-end`). `show()` takes a `key`: a toast with the key of one already shown replaces it. At most three show at once, the older ones folded behind the newest until the region is hovered or focused. Timeouts follow what a toast holds (`getToastTimeout()`): about 5 seconds, longer for a longer text, about 10 seconds with an action (instead of never), none for an error. A success keeps the neutral look; only warnings and errors color the edge. They appear from below, without motion when the system asks for less.
  - `@panneau/forms`: a form says "Saved" in its footer, next to its button, until its values change, instead of in a toast, and a failed save says so there too, without a toast. `saved` keeps "Saved" when the form starts over from the item it just saved. `showSavedToast` only applies to a form without a footer. The footer raises the toasts above it.
  - `@panneau/actions`: toasts name what an action was done to (the item by its title, or the count of items), one per action and target. No toast when a queued run starts: the runs button shows it, and the toast comes when it ends (not at all when the open list of runs shows it and the result says nothing more).
  - `@panneau/app`: creating an item says what was created in a toast, since the page changes; saving it again says "Saved" in the footer of its form.
- d46a16d: "Undo" instead of a confirmation (decision 0063):
  
  - `@panneau/protocol`: an action declares `undoable: true`, and its result carries `undo`: `{ action, items, params }`, an action of the same resource that undoes the run, the items it changed, and its parameters. `UNDO_LIMIT` (100): above it, the client confirms, and the result has no `undo`. The built-in `restore` undoes the `delete` of a resource with a trash. In the JSON Schema, the OpenAPI spec and `docs/protocol.md`. The mock backend keeps a trash for a resource whose `delete` is undoable, answers its `undo`, and runs `restore`; the conformance kit runs the undo of a result and checks that the item is back (`action.undo`).
  - `@panneau/core`: `asksConfirmation(action, count)`: an undoable action asks first only above the limit, or when it is queued, unless it sets `confirm`. A declared `delete` that is undoable doesn't take the built-in confirmation.
  - `@panneau/actions`: the toast of a result with an `undo` has "Undo", which runs it, refreshes, and says it was undone.
  - `@panneau/lists`: undoable actions run without a confirmation up to the limit; a value changed in place says so in a toast whose "Undo" saves the previous value the same way.
  - `@panneau/app`: the item header runs undoable actions without a confirmation.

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
- 5002faa: The shell has a notification area for queued action runs (#180).
  
  - `@panneau/app`: while the action runner follows runs, the sidebar has an "Actions" button, with the count of the runs in progress (an icon with a badge in the rail of icons and in the top bar of small screens). It opens a popover with their status and progress (`ActionRuns`), on every page, so runs stay in sight after the user leaves the list that started them. The list of runs at the top of the page is gone. New classes: `panneau-action-runs-button-*`. `panneau-app-layout-top-bar-search` is replaced by `panneau-app-layout-top-bar-end`, around the buttons at the end of the top bar.
  - `@panneau/intl`: `appMessages.actionRuns` and `appMessages.actionRunsLabel`, in English and in French.
- bdd0a17: The shell has error pages for forbidden content, server errors and an unreachable server (#181).
  
  - `@panneau/data`: a request that gets no answer (offline, or the server can't be reached) rejects with a `NetworkError`, whose `cause` is the error of `fetch`. An aborted request still rejects with its `AbortError`.
  - `@panneau/app`: `ErrorPage` (exported, with `getErrorPageKind()` and the `ErrorPageKind` type) shows, in the look of the not found page, what went wrong and what to do: `not-found`, `forbidden`, `server-error`, `offline` (offline, or the server unreachable: it tries again once the browser is back online) and `error`. The shell uses it:
      - a resource the user can't list shows "Access denied" instead of "Page not found";
      - an item or a list that fails to load shows the page of its error (`403`, `404`, `5xx`, no answer) with a retry, in place of an alert;
      - a page that throws while it renders shows an error page with the sidebar still there, and renders again with "Try again" or on another path;
      - at boot, a definition that fails to load shows the error page on a panel in the frame of the shell: "Access denied" when the user isn't allowed in.
  
      New classes: `panneau-error-page-*`, and `panneau-panneau-frame` and `panneau-panneau-panel` for the frame at boot.
  - `@panneau/intl`: the messages of these pages, in English and in French.

## 5.0.0-alpha.12

### Patch Changes

- 0a8447e: Localized fields show one locale at a time, as in Panneau 4, and forms use the width they have.
  
  - `@panneau/fields`: a localized field shows the input of one locale under its label, with a switch of the locales (`FR`, `EN`) at the end of the label's line. The switch marks a locale in error with a red dot, and an empty locale with an amber dot when the field is required, or with `+` when it isn't: a translation to add. The first locale shows first; every input stays mounted. `LocalizedField` takes `locale` and `onLocaleChange` to control the locale shown, and `invalidLocales`. The input of a locale has no visible label: `label` of `LocalizedInputProps` is meant for its `aria-label`. Field entries take `hideLabel` (also on `NestedField`), which `getFieldProps()` turns into an `aria-label`, and `invalidPaths`, the paths in error inside the field, which a binding gives to fields that show their nested fields. The fields of a group flow in columns of at least 14rem: short fields share a row, and wide ones take a row of their own. `isWideField()` tells them apart: text areas, groups, repeaters, localized fields, several values, radios and checkboxes, and the types of plugins are wide. `RevealContext`, `createRevealRegistry()` and `useRevealer()` let fields that hide some of their own show the path a form reveals.
  - `@panneau/forms`: the fields that a layout doesn't place, which is every field of a form without a layout, flow in columns of at least 16rem after the layout, and in the form's skeleton too. `Form` gives `FormView` its layout as given. When it focuses the field of an error, a form first shows its locale, as it opens its tab or section. The errors of a localized field are listed, and the first one focused, in the order of the form's locales, not alphabetically. Its reveal registry is the one of `@panneau/fields`.
  - `@panneau/ui`: `Fieldset` takes `legendEnd`, controls at the end of the legend's line. The group is then named by the legend through `aria-labelledby`.
  - `@panneau/app`: the form of an item takes the width of a list (80rem) when its layout has a sidebar.
  - `@panneau/intl`: messages of the locale switch, in English and French.
  
  The `panneau-localized-field-locales` class is removed: the locales of a localized field are in a `panneau-fieldset`.

## 5.0.0-alpha.11

No changes in this release.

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

## 5.0.0-alpha.9

### Minor Changes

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
- fb534de: Skeletons instead of spinners while content loads (#121, decision 0034), drawn by the components themselves, so a product that uses them without the app gets them too:
  
  - `ListView`: while `items` is `undefined`, rows of its columns in its layout, as many as the page size, up to 10.
  - `ItemDetails`: `item` can be `undefined` while it loads, for the labels with a skeleton of each value.
  - `Form` and `FormView`: `isLoading` draws the layout of the form, and for each field its label and a block of its height, from its type. The app's edit page uses it while the item loads.
  - The media picker draws its cards with `Skeleton`, and its own skeleton CSS is gone.
  - The app: the item panel draws its title, actions and details, the preview a block in its frame, and the boot the shell with its sidebar and a page header, instead of a centered spinner.
  - New messages, in English and French: `lists.loading`, `lists.loadingItem`, `forms.loading`, `app.previewLoading`.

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

- bdb1173: A first app shell replaces the placeholder of `@panneau/app`, to try the Phase 2 shell on the v5 components:
  
  - **Layout:** a sidebar on the window's background and the page on a raised panel, like the vertical tabs of recent browsers. The sidebar collapses to a rail of icons (its button, or Ctrl+\ / ⌘+\), and the browser remembers it. Below the `lg` width of the root, a bar opens it as a drawer.
  - **Navigation:** the `main` menu of the definition (`resources`, `resource`, `page`, `link`, `separator`, `group`), or every resource and page without one, with the Lucide icons the definition names. Resources the user can't list are left out.
  - **Pages:** a home page with a card per resource, resource lists (`ListView`, with the query in the URL and actions run by `@panneau/actions`), create and edit forms (`Form`, with server errors, version conflicts and the unsaved changes guard), plugin pages, and a not found page.
  - **Theming:** the frame reads the `--panneau-shell-*` and `--panneau-sidebar-*` component tokens (exported as `shellTokens`, `sidebarTokens` and `appComponentTokens`), which `defineTheme()` accepts once `@panneau/app` is imported: the inset panel of the default, or a flat frame with the sidebar on a surface.
  - **Theme:** the app renders in `PanneauRoot`, with the theme of the definition and its plugins, and a light, dark or system color scheme the user picks in the sidebar.
  - `Panneau` and `createPanneauApp()` take an `iconLoader`, every Lucide icon by default.
  - `@panneau/intl` has the messages of the app (`appMessages`), in English and French.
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
- eadfc08: `@panneau/media/editor`: the image editor (decision 0031). It edits a transform of an image, with the image as it will be rendered. `ImageEditor` fits in a page or a panel, and lays itself out for its own width. `ImageEditorDialog` opens it in a large dialog, and a full-screen sheet on phones.
  
  - **Tools:** crop (a frame with handles and thirds, ratios, and numbers), rotate (with flips) and focal point (with the automatic crops it gives), from `useImageEditorTools()`. A product adds its own, with a panel, an overlay and a `validate()`.
  - **The keyboard** moves and resizes the crop frame, and moves the focal point.
  - **The field's rules:** offered or enforced `ratios`, and a required crop, which the editor proposes around the focal point.
  - **The base of a transform for one use:** over the media's own transform by default, with `base` and `baseTransform`, or from the original file. When the media's transform changed, the crop is moved inside the new version, and the editor says so.
  
  The entry point loads neither `@panneau/data` nor `@panneau/core`. Its messages are in `@panneau/intl`, in English and French.
- f2c79b5: The `image` field (decision 0031). `ImageField` is a `media` field for images, with the image editor:
  
  - **Preview:** each image shows as it is rendered for this use, computed in the browser.
  - **Edit** opens the editor on its transform.
  - **Badges** say whether it is cropped, needs a crop, or was cropped over a version of the library that changed.
  - **Options:** `ratios` (offered or enforced), `cropRequired`, `rotate`, `focalPoint` and `transformBase`, shown next to the description.
  - **After a pick:** when a crop is required, the editor is the step right after the pick of one image.
  
  `mediaPlugin` now gives the `image` type too, and `MediaFieldEntry` reads its options and its `crop` rule (`getImageOptions()`). `MediaField` takes them as `image`. The image editor and the field share how an image is drawn. The mockups of the editor and the field are deleted.
- 81ec6b2: The protocol of the image editor and the `image` field (decision 0031):
  
  - **`image` fields**, a built-in type: `media` fields for images, with the editor's options `ratios` (suggested), `rotate`, `focalPoint` and `transformBase` (`media`, `original` or `choose`). `lintDefinition()` checks their libraries as for `media`, and the mock backend references their images.
  - **The `crop` portable rule:** `{ "rule": "crop", "value": { "ratios": ["16:9", "1:1"], "required": true } }`. It requires a crop for each image, and one of the ratios once rendered, within one pixel. `checkRules()` and `checkValues()` check it, and `@panneau/forms` words it ("Crop the image to 16:9 or 1:1.") in English and French.
  - **`MediaTransform`** says its `base`: from the original file (the default), or over the media's own transform (`"media"`), with `baseTransform`, the media's transform it was made on. It keeps the keys that editor tools add.
  - **`MediaInfo.transform`:** the media's own transform. The mock backend gives it from the library's `transform` field.
  - **`parseRatio()`, `matchesRatio()` and `renderedCropSize()`** in `@panneau/protocol/runtime`.
- 6d1f1d8: The show route of an item opens its details in a panel next to its list ([decision 0028](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0028-item-panel.md)), instead of the edit form:
  
  - `@panneau/app`: titles in a list link to the show route, with the list's query. The panel shows the item's values, a link to edit it, and the `link` actions of the resource that apply to it, such as its page on the site. Its button or Escape closes it, back to the list with its query. It sits beside the list from the `xl` width of the root, and over it below. Its tokens are `--panneau-item-panel-*` (`itemPanelTokens`).
  - `@panneau/lists`: `ItemDetails` shows the values of one item with the displays of the lists. `ListView` takes `currentItemId`, which marks the row of the item shown and makes the link of its title the current page. Layouts get `isCurrent`. A table keeps its title column readable in a narrow list, and scrolls instead.
  - `@panneau/intl`: the messages of the panel, in English and French.
- 6d1f1d8: Previews of items, in the panel of the show route ([decisions 0009 and 0028](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0028-item-panel.md)):
  
  - `@panneau/core`: plugins register preview components by name in `previews`, for resources whose `features.preview` is `{ "mode": "component", "component": "<name>" }`. They get `PreviewProps`: the item, its resource and the locale, to render the page as the site shows it, blocks, partials or charts.
  - `@panneau/data`: `previewItem()`, optional on adapters and implemented by the REST adapter, posts values to `POST /resources/{resource}/{id}/preview` and returns the short-lived URL of the item's page. `useItemPreview()`, `itemPreviewQueryOptions()` and `queryKeys.itemPreview()` fetch it.
  - `@panneau/protocol`: the mock backend answers the preview route, with a `data:` page of the item's values, or the URL of its `previewUrl` option.
  - `@panneau/app`: the panel of an item opens on a Preview tab, before its Details, when its resource has a preview, and remembers the tab. A button widens the panel, for previews (`--panneau-item-panel-width-wide`, half of the page by default).
  - `@panneau/intl`: the messages of previews, in English and French.
- 199a687: The `media` field opens the media picker: "Choose media" ("Add media" with `multiple`) browses the libraries given as `sources`, and the media picked replaces the field's media, or is added to its list. `MediaFieldEntry` gives the sources of every library the field allows, through the adapter of `DataAdapterProvider`. With the picker, the upload button reads "Upload a file" ("Upload files"). A media is now removed by its library and id, so that two libraries can have media with the same id. New messages in `@panneau/intl`: `chooseMedia`, `addMedia`, `uploadFile` and `uploadFiles`.
- fb33783: New `@panneau/media/picker` entry point (decision 0027): `MediaPicker`, a dialog to browse media libraries, upload to them and pick one media, or several with `multiple`, on `MediaSource`s that Panneau or a product implements. It has search, a type filter, sorts, the filters of the sources and of the opener (the opener's `filter` is locked), infinite scroll that keeps its place (across openings with `stateKey`), a selection across libraries, `accept` and `maxSize` that grey out what doesn't match, details that edit the fields of a media with `update()` and ask before losing changes, an Upload tab whose files become media of the library shown and are selected (`confirmOnUpload` confirms a single one at once), and follows media being processed. It returns references with their library. The entry point loads neither `@panneau/data` nor `@panneau/core`. `createResourceMediaSource(adapter, library)`, in `@panneau/media`, gives the source of a library resource. `@panneau/intl` gets the picker's messages, in English and French.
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

- 3974fb5: Messages of the upload fields, in English and French: those of the file field and the upload list in `fieldsMessages` (`panneau.fields.*`), and those of the media field in a new `mediaMessages` (`panneau.media.*`).

## 5.0.0-alpha.3

### Minor Changes

- 5a2ae0c: Dry runs of actions, so that a list can say how many items of a query selection ("Select all N items") an action will skip before the user confirms it. In the protocol, an action declares `dryRun`, and a request with `"dryRun": true` answers an action result without running anything; the mock backend answers them, and the conformance kit checks them (`action.dry-run`). `@panneau/actions` adds `useActionPreview()` and `previewAction()`, and `ListView` takes a `previewAction`: its confirmation shows that it is checking, then the backend's count, and runs at once when nothing is skipped and the action asks no confirmation.

## 5.0.0-alpha.2

No changes in this release.

## 5.0.0-alpha.1

### Major Changes

- 8d1313a: Add `@panneau/intl`: the messages of `@panneau/ui`, `@panneau/fields` and `@panneau/forms` in one place. `withPanneauMessages(locale, messages)` merges the messages of every package for a locale with an app's (`fr-CA` falls back to `fr`), `getPanneauMessages(locale)` returns them, and `en`, `fr` and `panneauMessages` are the catalogs. It also exports the message descriptors (`uiMessages`, `fieldsMessages`, `formsMessages`), typed with the values each message takes. A test checks that every message has a French translation with the same arguments.

### Minor Changes

- 712dfcb: Add `@panneau/actions`: it runs the actions that lists and forms hand over. `ActionRunnerProvider` asks for the parameters of an action in a dialog (with the forms of `@panneau/forms`, client validation and the `422` errors of the action endpoint), runs it through an adapter (`runAction()`, `getActionRun()`, `cancelActionRun()` of a `DataAdapter`), shows its result (a toast with its message and counts, and the items that didn't succeed), calls `onResult` to refresh, opens downloads, follows redirects, and follows queued runs until they end. `useActionRunner(resource)` is the `onAction` of a list; `ActionRuns` lists the runs with their progress. `link` actions go through `onNavigate`, and `client` actions render the handler that a plugin registers. `@panneau/intl` has its messages, in English and French. In `@panneau/lists`, an `onAction` that gives `false` keeps the selection (the action didn't run), and resource actions show in the toolbar of a list that has no search, filters, sorting or layouts.
- Add the messages of `@panneau/lists` (`listsMessages`), in English and French, to the catalogs.

### Patch Changes

- 9c844ee: Relation fields show the labels of values that are only ids (`"12"`), and can create items from the picker. `RelationSource` has two optional methods: `resolve(resource, ids)`, which gives the references of ids (fields that show the same ids share one request), and `create(resource, text)`, with `canCreate(resource)`, which the picker offers as "Create “…”". `createRelationSource()` resolves ids with the adapter's `get()`, and creates items with its `create()` when given `create: true` (the text becomes the `itemTitle`, in every locale when it is localized) or a function that gives the values. `RelationField` takes `onCreate`, which can open a dialog and resolves with the new reference. `useRelationReferences()` resolves references for other components. In `@panneau/lists`, relation filters resolve the labels of ids that come from the URL, for their chips and picker. `@panneau/intl` has the new messages, in English and French.
