# @panneau/ui

## 5.0.0-alpha.88

### Patch Changes

- Updated dependencies [cc1a224]
  - @panneau/intl@5.0.0-alpha.88

## 5.0.0-alpha.87

### Minor Changes

- 8cc9c6b: Compact and Large now adjust text, icons, form spacing, panel padding and relation thumbnails alongside input sizes. Themes can customize these sizes for each density.

### Patch Changes

- 8cc9c6b: Line charts now fit dates and peak values to the available space. Monthly dashboards show a shared year once and keep full dates in the accessible table and tooltips.
- Updated dependencies [8cc9c6b]
  - @panneau/intl@5.0.0-alpha.87

## 5.0.0-alpha.86

### Minor Changes

- fe5da0d: Lists show the `itemSubtitle` of items under their title (decision 0140): in the table, the cards and the gallery, on one line, smaller and muted. A long subtitle widens the column of titles up to 24rem, then is cut with an ellipsis, its whole text in its tooltip: it never pushes the other columns out of the list. An empty value shows nothing. `ListView` takes `itemSubtitle`, and gives layouts `getItemSubtitle(item)`; `getListFields()` and `useListFields()` take `itemSubtitle`, so that lists ask for its field (not in the calendar). The list of a resource in the app passes its `itemSubtitle`, and a `list` widget on a resource shows it as the description of each item. The cards of related items, the results of "Go to…" and the descriptions that `list` widgets cut on one line give their whole text as a tooltip. A resource whose title is a number or a code (an order, an invoice) should declare a subtitle that says who or what the item is for.

### Patch Changes

- 65b4142: `TabList`: when the tabs don't fit, on a phone, the side of the row that has more tabs fades out under a button that scrolls it, and the selected tab is scrolled into view, at first and when it changes. A row whose tabs fit is unchanged.
- @panneau/intl@5.0.0-alpha.86

## 5.0.0-alpha.85

### Patch Changes

- bcc612b: A collapsed panel of the aside (Publication, Settings, Used in) keeps no space under its title: the space between the title and the content is now inside the content, which is hidden with it.
- 0f2a70e: Add a Done button to the popover of a date and time picker, to close it once the time is set.
- 57c96fb: MoneyField: the input holds the number only, and a fixed currency shows its symbol next to it, before or after as the locale writes it, so that Backspace at the end erases a digit instead of running into the symbol. NumberInput takes a `prefix`, and in a locale whose decimal separator is `,` (French), the `.` key types it.
- Updated dependencies [0f2a70e]
- Updated dependencies [f08c2da]
  - @panneau/intl@5.0.0-alpha.85

## 5.0.0-alpha.84

### Patch Changes

- 9499e6b: Tabs: the selected tab stands on the line under the list, filled with a tint of the accent, without a second line under it. The line takes a tint of the accent (`--panneau-tabs-border-color`), and goes on under every tab. A hovered tab takes half of the fill of the selected one, so that choosing a tab deepens its fill, even when the accent is a gray. The `--panneau-tabs-indicator-height` and `--panneau-tabs-indicator-color` tokens are removed: a theme that set them can set `--panneau-tabs-border-color` and `--panneau-tabs-tab-bg-selected` instead.
- @panneau/intl@5.0.0-alpha.84

## 5.0.0-alpha.83

### Minor Changes

- af8749c: `Aside` goes through a list without closing: with `onPrevious` or `onNext`, its header has a previous and a next button before the close button, and ↑ and ↓ run them while the focus is on the aside itself, never on a field, a menu or a dialog inside it. The button without its callback is disabled, at the first or the last item, and the aside takes the focus of the button that led there. The aside can take the focus (`tabIndex` -1 by default). Its header also takes `titleEnd`, right after the title, for the state of the item (a `Badge`), and `subtitle`, under it; both wait while `isLoading`. Before the content of a narrow layout, `titleEnd` follows the title on the aside's button. New messages: `panneau.ui.previousItem` and `panneau.ui.nextItem`.
- 74d2646: `fullWidth` of `Button` and `LinkButton` can change by breakpoint, like the props of `Stack` and `Grid`: `fullWidth={{ base: true, md: false }}` is full width on a phone and the width of its content from `md` up. A plain `fullWidth` works as before. `size` stays `sm` or `md`: for one taller button, put it in a `ThemeScope` with `density="touch"`.
- c1acf92: The `action` of a toast takes a link, `{ label, href }`, next to `{ label, onAction }`: "Reload the page", "Open my connections". It looks like the action button, goes through the app's router, and can be opened in a new tab. It closes the toast when it opens in the same tab; a link opened in a new tab (with a modifier key, or `external: true`, which opens it in a new tab without access to the admin, as `LinkButton` does) leaves the toast to its timer. A toast with a link stays as long as one with a button. The new `ToastAction` type names both. An app whose router is its own wraps `PanneauRoot` in its `RouterProvider`, since the toasts render in the root; the app's shell gives its router to the toasts itself.

### Patch Changes

- 79f622f: `Grid` takes a `fit` prop next to `minItemWidth`: `stretch` (the default, as before) grows the cells to fill the row when there are few of them, and `keep` leaves the empty columns, so a cell has the same width whatever the number of cells.
- 0e25c0b: `Stack`, `Inline` and `Grid` rendered as a list (`as="ul"`, `as="ol"`, and `dl` for `Grid`) no longer show bullets, margin or the left padding of the browser.
- 6b5058f: Code that loads on first use loads again after a failed load, everywhere: the pages off the path of lists and forms (login, account, dashboards, flows), the calendar layout, the menus and dialogs of lists, the searchable select, the locale tools of forms and the help of the shortcuts. As for the fields in alpha.82, a tab left open across a deploy kept the failure for the life of the page, and "Try again" could do nothing. A page whose code didn't load now says so, with "Try again" and "Reload the page" (`ErrorPage` has the kind `not-loaded`), a field says it couldn't be loaded for a part of it too, and a phone number in a list shows as text when its display doesn't load.
- 0a64893: The bar of a `Meter` moves to its new value with a short transition on its width, instead of jumping. Nothing moves on the first render, and `prefers-reduced-motion: reduce` turns the transition off.
- Updated dependencies [af8749c]
- Updated dependencies [6b5058f]
- Updated dependencies [451161f]
  - @panneau/intl@5.0.0-alpha.83

## 5.0.0-alpha.82

### Patch Changes

- 35b3ac9: Tabs and the yes/no marks of lists are easier to read. The selected tab is tinted with the accent (`accent-subtle` behind it, the accent as its text, over its indicator), the other tabs are darker than muted text, and a tab under the pointer gets a background: `Tabs` has the tokens `tab-radius`, `tab-color-hover`, `tab-bg-hover` and `tab-bg-selected`, and `tab-color-selected` is now the accent as text. In lists, a `boolean` display shows yes as a bold check in a disc tinted with the success color, and no as a dot instead of a dash.
- Updated dependencies [683ea20]
- Updated dependencies [5469121]
  - @panneau/intl@5.0.0-alpha.82

## 5.0.0-alpha.81

### Patch Changes

- f2dd10e: The selected segment of a `SegmentedControl` is easier to tell from its track, and its corners follow the group.
  
  - The selected segment is outlined by a thin line, in the color of the borders, instead of the small shadow: a flat theme, whose `--panneau-shadow-sm` is `none`, showed a white segment with nothing around it. A theme sets it with `--panneau-segmented-control-segment-shadow-selected`, as before.
  - The corners of the segments took the radius of the group less its padding, and forgot its border: they were 1px too round, which showed as a sliver of the track in each corner when a theme sets `--panneau-segmented-control-padding` to `0`. They now take the border away too.
- @panneau/intl@5.0.0-alpha.81

## 5.0.0-alpha.80

### Patch Changes

- b40e68d: Read-only fields of every type now look read-only, the same way (decision 0138).
  
  - Dates, date-times, numbers, durations and amounts kept the white box of an editable control when read-only: their box lost its read-only state. They are sunken now, as read-only texts already were.
  - The box of a read-only control also takes the line of a separator, and hovering no longer darkens it. Themes set it with the new `--panneau-input-bg-readonly` and `--panneau-input-border-color-readonly` tokens.
  - A read-only select shows its value at full contrast, without its arrow, instead of the faded look of a disabled one: `Select` takes `isReadOnly`.
  - Read-only checkboxes, switches and radios fade their box, track or circle, and keep their label readable.
- @panneau/intl@5.0.0-alpha.80

## 5.0.0-alpha.79

### Patch Changes

- Updated dependencies [09b3809]
  - @panneau/intl@5.0.0-alpha.79

## 5.0.0-alpha.78

### Patch Changes

- @panneau/intl@5.0.0-alpha.78

## 5.0.0-alpha.77

### Patch Changes

- @panneau/intl@5.0.0-alpha.77

## 5.0.0-alpha.76

### Patch Changes

- 29cb80f: The parts of guided flows below the app (decision 0132). `@panneau/ui` has `Steps`, the progress of a task in several steps: every step in order, the current one marked (`aria-current="step"`), those done checked and those skipped marked, and a button on the steps the user can go back to; below 40rem of its container, one line, "Step 2 of 3 · Selection", over a bar. `@panneau/core` has `getFlowState()`, which reads a run of a flow for the UI: the status of each step, the step shown, the step Back goes to, and whether the shown step can be skipped or finishes the run; and the `flowSteps` kind of plugins. `@panneau/forms` has `Flow`, which draws a run: its progress, and the form of the step shown, with Back, Skip and Continue (or the step's `submitLabel`, "Finish" on the last), through a `FlowSource` that the caller implements; a step with a `component` draws a component of the plugins. `@panneau/data` has `startFlow()`, `getFlowRun()`, `getOpenFlowRuns()`, `submitFlowStep()` and `cancelFlowRun()` on the adapter (optional, in the REST adapter), with `useFlowRun()`, `useOpenFlowRuns()`, `useStartFlow()`, `useSubmitFlowStep()` and `useCancelFlowRun()`. `@panneau/intl` has their messages, in English and French.
- Updated dependencies [4f63138]
- Updated dependencies [b496ed3]
- Updated dependencies [29cb80f]
- Updated dependencies [a8e185e]
- Updated dependencies [4652066]
- Updated dependencies [32fbd48]
  - @panneau/intl@5.0.0-alpha.76

## 5.0.0-alpha.75

### Patch Changes

- Updated dependencies [cd22d60]
  - @panneau/intl@5.0.0-alpha.75

## 5.0.0-alpha.74

### Patch Changes

- Updated dependencies [7461e31]
  - @panneau/intl@5.0.0-alpha.74

## 5.0.0-alpha.73

### Patch Changes

- @panneau/intl@5.0.0-alpha.73

## 5.0.0-alpha.72

### Patch Changes

- 80fdb11: A built-in `usages` panel for the sidebar of a form (decision 0130): `{ "type": "sidebar", "label": "Used in", "panel": "usages" }` shows where the item is used. Its sources are the `relation` filters of the other resources that the user can list whose `resource` is the item's; `props.sources` keeps some of them, in order (`articles`, or `articles:author_id`), and ignores unknown names. Once the panel shows, it asks each source for five items filtered on the item, with their titles only, and shows the count, links to the items and "See all N" to the filtered list; a failed source says so with Retry while the others show. Collapsed, while the sidebar is collapsed before the form on a phone or not placed yet, and in a create form, it asks for nothing. It also shows in the panel over a page where a relation field edits its item, with its links in a new tab. `@panneau/ui` has `useAsidePanelShown()`, which says whether the content of an aside panel shows (`false` until an `AsideLayout` with `narrow="before"` knows where its aside goes), and `@panneau/intl` the `usages*` messages in English and French. A client older than this release renders the panel's children. The media picker leaves out the filters with `"control": false`.
- Updated dependencies [80fdb11]
  - @panneau/intl@5.0.0-alpha.72

## 5.0.0-alpha.71

### Patch Changes

- @panneau/intl@5.0.0-alpha.71

## 5.0.0-alpha.70

### Patch Changes

- Updated dependencies [2fbb13f]
  - @panneau/intl@5.0.0-alpha.70

## 5.0.0-alpha.69

### Patch Changes

- 6674ada: `Sparkline` spans its values again, from the lowest to the highest, so that the progression from one point to the next shows even when the change is tiny next to the values.
- @panneau/intl@5.0.0-alpha.69

## 5.0.0-alpha.68

### Patch Changes

- 3aa090e: Relation pickers and cards show a badge for each status of an item whose `itemStatus` has several values, each in the tone of its option (#659, decision 0126). They showed the first value only, so an item that belonged to two sites read as if it belonged to the first one alone. `RelationReference` keeps `status`, its first state, and gets `statuses` when there are several. `ComboBox` items take `badges`, for several badges in place of `badge`.
- @panneau/intl@5.0.0-alpha.68

## 5.0.0-alpha.67

### Patch Changes

- 191e0e2: The options of `Select` and `ComboBox` show the check of the selected option at their end, as the items of `Menu` do. It was in a column before the labels, which every option kept empty: the labels were pushed away from the edge of the list and no longer lined up with the text of the trigger.
- @panneau/intl@5.0.0-alpha.67

## 5.0.0-alpha.66

### Patch Changes

- 0061cc8: `Sparkline` keeps a tiny change close to flat: its scale spans at least 5% of the largest absolute value, centered on the values, so a change under about 1% draws close to flat in the middle instead of climbing from the floor to the ceiling, and a change of 5% or more still fills the height. A `metric` at about 197,000 that moved by 400 now draws an almost flat line; 10 to 40 still fills the height.
- @panneau/intl@5.0.0-alpha.66

## 5.0.0-alpha.65

### Patch Changes

- Updated dependencies [4b58c09]
  - @panneau/intl@5.0.0-alpha.65

## 5.0.0-alpha.64

### Patch Changes

- Updated dependencies [52a341a]
- Updated dependencies [d7bc15a]
  - @panneau/intl@5.0.0-alpha.64

## 5.0.0-alpha.63

### Patch Changes

- @panneau/intl@5.0.0-alpha.63

## 5.0.0-alpha.62

### Patch Changes

- Updated dependencies [2a4eb8a]
  - @panneau/intl@5.0.0-alpha.62

## 5.0.0-alpha.61

### Patch Changes

- 26f4a85: The message of an action result keeps its line breaks (#634), in its toast and in its details: the title and description of toasts keep the `\n` of their text.
- @panneau/intl@5.0.0-alpha.61

## 5.0.0-alpha.60

### Minor Changes

- dcf2486: A theme that sets the accent gets its subtle background (`panneau-color-accent-subtle`) from it, the accent mixed with the surface, unless it sets the token: the subtle buttons of the accent tone, as the Edit button of the rows of a list, and the selected items take the color of the theme instead of the grey of the default one.

### Patch Changes

- 02ea02f: On a narrow screen, the closed sidebar of a form has more weight (#543): its bar has the shadow of the aside's panels, as well as their surface, and a chevron. With a `publication` panel, the bar shows the state of the item with the panel's badges (Published, Draft, Scheduled, and Unsaved changes), then the titles of the other panels, muted, so the state reads without opening the sidebar. The publication badges are separated by a space for screen readers.
- 780bada: The help of a field that is one control goes under it, as for a simple control, even when it is drawn in a `Fieldset` (#544): localized fields, relations, files, images and media, links, durations, countries, locations, rich text and a select shown as checkboxes. Groups, repeaters, blocks and addresses keep their help under their label. `Fieldset` takes `descriptionPlacement: 'above' | 'below'` (`above` by default).
- b99fd8e: The options of a list taller than its popover keep their height, and the list scrolls. In a `Select`, a `ComboBox` (so a relation field) or a `Menu` with more options than the popover has room for, the options shrank to the height of a small control: the description of an option was drawn over the label of the next one. The separators of a long menu keep their line too.
- Updated dependencies [c108442]
  - @panneau/intl@5.0.0-alpha.60

## 5.0.0-alpha.59

### Patch Changes

- @panneau/intl@5.0.0-alpha.59

## 5.0.0-alpha.58

### Minor Changes

- 69006fc: **Breaking:** the hooks and helpers behind the components of `@panneau/ui` leave its public API ([decision 0121](https://github.com/folkloreinc/panneau-js/pull/593)).
  
  - They move to `@panneau/ui/internal`, for the other `@panneau/*` packages only: `useShortcutHelp`, `useFormatShortcut` and `FormattedShortcut`, `usePortalContainer`, `usePreference`, `useUndoToast` and `UndoToastContent`, `useReorderMoves`, `ReorderMove` and `ReorderMoves`, `isReorderDrag`, `useActionsFit` and `ActionsFit`, `prefersReducedMotion` and `cx`. They are outside semver and can change in any release. `cx` was announced as public in 5.0.0-alpha.45 ("`cx()` is public, the one `cx` of every package"): it moves to `./internal` with the rest, and a project keeps its own class-name helper.
  - These are no longer exported at all: `matchCommands`, `normalizeSearch`, `formatShortcut`, `KeyNames`, `isSingleKey`, `matchesKeys`, `isTextInput`, `useRegisteredShortcuts`, `RegisteredShortcut`, `useShortcutLabel`, `REORDER_DRAG_TYPE` and `MAX_VISIBLE_TOASTS`.
  
  The components stay public, with `useShortcut`, `useCommandShortcut` and `isApplePlatform` (documented under "Shortcuts" in the README, for a project that renders its own `CommandPalette`), `useToast`, `useToastOffset`, `usePanneauIntl`, `getNamedIcon`, `moveItem` and the themes. A project that imported one of the names above can ask for it to be made public again; until then, the components cover them: the shortcut help of the app, `Tooltip`'s shortcuts, `ReorderList` and its menu.

### Patch Changes

- de3f3d5: The plumbing of `@panneau/intl` moves to a new `@panneau/intl/internal` entry point (decision 0121): the message descriptors `uiMessages`, `fieldsMessages`, `formsMessages`, `listsMessages`, `actionsMessages`, `appMessages`, `editorMessages` and `mediaMessages`, their types `PanneauMessage` and `PanneauMessageValues`, and `getActionLabel()`. They are internal now, for the `@panneau/*` packages only, and outside semver. `getDefaultMessages()`, which no package imported, leaves the public API.
  
  Message ids stay public API: a project rewords a Panneau message by its id, by spreading its messages after `loadPanneauMessages()` or with `withPanneauMessages()`, not through a descriptor. `en`, `fr`, `panneauMessages`, `getPanneauMessages()`, `withPanneauMessages()`, `loadPanneauMessages()`, `getLoadedPanneauMessages()` and the `MessageCatalog` type don't change. A project that formatted a descriptor of Panneau declares its own message with the same id.
  
  The other packages import the descriptors from `@panneau/intl/internal`.
- Updated dependencies [de3f3d5]
  - @panneau/intl@5.0.0-alpha.58

## 5.0.0-alpha.57

### Patch Changes

- @panneau/intl@5.0.0-alpha.57

## 5.0.0-alpha.56

### Patch Changes

- Updated dependencies [257945a]
  - @panneau/intl@5.0.0-alpha.56

## 5.0.0-alpha.55

### Minor Changes

- cb39961: Text and no data in the built-in dashboard widgets ([decision 0119](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0119-text-and-no-data-in-widgets.md)):
  
  - `settings.wrap: true` on a `list` widget shows the whole description of each item, wrapped, instead of one line cut with an ellipsis. An item whose `url` is on another origin opens in a new tab.
  - A `table` widget takes columns of text: `{ "key", "label", "type": "text" }`, whose cells are strings (or `null`), written as they are and aligned to the start. They count in the 6 columns of a table.
  - The `value` of a `metric` widget can be `null`, for no data: drawn as "—", read "No data", with its help, and without its change, trend, target or parts. A 0 stays a 0.
  - `@panneau/ui`: `Tile` takes `descriptionLines` (`1` by default, a number of lines, or `'all'`), and `Stat` takes `value={null}` for no data.

### Patch Changes

- 8fb43dd: Export the types that public signatures use: `JsonObject`, `WidgetLike`, `DashboardsOf` and `SummariesOf` from `@panneau/protocol` (the last three also from `@panneau/protocol/runtime`), `Connection` and `Values` from `@panneau/protocol/mock`, `LineChartSeries` from `@panneau/ui`, `NamedIconLoader` from `@panneau/ui/named-icons`, and `RelationSearchResults` from `@panneau/fields/relation`.
- 05550b5: Resolve localized values one way, and load Panneau's messages one way (#559).
  
  - `@panneau/protocol/runtime` exports `getLanguage(locale)` (`fr` for `fr-CA`) and `getLocalizedValue(value, locale, filled?)`: the value in the locale, its language, then the first filled one. Lists, the repeater's item headers, link labels and credits use it. **Credits now fall back to the language of a regional locale:** in `fr-CA`, a role `{ en, fr }` shows its `fr` text, not whichever comes first.
  - **Breaking:** `getLocalizedValue` is no longer exported by `@panneau/lists`: import it from `@panneau/protocol/runtime`.
  - **Breaking:** `fieldsPlugin` and `listsPlugin` no longer have `locales`, so `loadMessages(registry, locale)` of `@panneau/core` no longer returns Panneau's catalog as plugin messages. `PanneauRoot` and `createPanneauApp()` already load Panneau's messages. An app with its own `IntlProvider` adds them to its messages with `loadPanneauMessages(locale)` of `@panneau/intl`, which loads only the language shown.
  - `@panneau/intl` now depends on `@panneau/protocol`. The docs recommend `loadPanneauMessages()` for an app with its own `IntlProvider`, and say that `withPanneauMessages()`, `en`, `fr` and `panneauMessages` put every language in the app's bundle.
- cb9cfa2: Declare `@internationalized/date` as a dependency. `DateRangePicker` imports it, and the build bundled its own copy of it next to React Aria's; with a strict package manager (pnpm without hoisting, Yarn PnP), the import failed.
- Updated dependencies [d4d906c]
- Updated dependencies [62b636f]
- Updated dependencies [05550b5]
- Updated dependencies [bcc61ea]
- Updated dependencies [cb39961]
  - @panneau/intl@5.0.0-alpha.55

## 5.0.0-alpha.54

### Patch Changes

- @panneau/intl@5.0.0-alpha.54

## 5.0.0-alpha.53

### Patch Changes

- efb2142: Filters that look like the other controls, and actions that show where they fit.
  
  - The filters of a list's toolbar are boxes with the radius, the height and the border of the other controls, not pills. The whole box, label included, is one control: a press on the label opens a select or focuses the input. The clear button is inside the box, at its end, after the value. A switch has no box. `Select` takes `labelInside`, which shows the label in the button, before the value, and keeps it as the accessible name.
  - A searchable select (`ComboBox` with `menuTrigger="focus"`) opens on a press even when its input already has the focus, as after a choice, and selects its text; a press while the list is open places the caret.
  - The actions of a relation card and of an item of a repeater or of blocks are buttons while they fit next to the title, and one "⋯" menu when they don't, measured rather than set at a width (decision 0114). `@panneau/ui` exports `useActionsFit()` for such rows.
- @panneau/intl@5.0.0-alpha.53

## 5.0.0-alpha.52

### Patch Changes

- fb3f8d8: Fields and filters that keep their shape in narrow places.
  
  - The time zone of a date-time and of a range of dates leaves the input (#517): it shows under it, as help text, in short (`UTC−4 · America/Toronto`), with its long name as its tooltip and its description. The input stays on one line, as high as the other controls. `DatePicker` and `DateRangePicker` take a `hint`, shown under the control and describing it.
  - The cards of a relation field give their title the room of the row (#518): "Change" and "Edit" are icon buttons with tooltips, the title keeps a minimum width and shows in full in its tooltip, and a narrow card puts its actions, with its moves, in one "Actions" menu. `@panneau/ui` exports `useReorderMoves()`, the moves of an item of a `ReorderList`, for such a menu.
  - The filter bar of a list keeps a stable layout (#519): its filters are chips with their label inside (`Status: Any`), sized to their content, with their clear button inside. When the search, the filters and the controls of the list don't fit on one line, the search and the controls take the first row and the filters wrap under them. A narrow list doesn't change.
- Updated dependencies [8f02df8]
- Updated dependencies [fb3f8d8]
  - @panneau/intl@5.0.0-alpha.52

## 5.0.0-alpha.51

### Patch Changes

- Updated dependencies [441351f]
  - @panneau/intl@5.0.0-alpha.51

## 5.0.0-alpha.50

### Minor Changes

- 85067b3: Forms on phones (#501). Below 56rem, the sidebar of a form comes before its fields, collapsed to one line that names its panels (`Publication · Files`), with the error badge of its fields; it opens on a revealed field or an error, and has no box of its own, so its fields are as wide as the form's (decision 0075, amended). `AsideLayout` takes `narrow="before"` and `onBeforeChange`, and `Aside` takes `summary`, `summaryEnd`, `isExpanded` and `onExpandedChange`. The switch of a localized field stays on the line of its label: the label wraps first, and "Copy from …" is only its icon in a narrow field. A narrow repeater puts the tools of an item in a menu ("Actions for item 1"), so that its title keeps the room of its header. On a phone, the save bar of the app's form page is fixed at the bottom of the screen, from edge to edge, on the background of the page's card.

### Patch Changes

- 955586a: `CommandPalette`: an item takes `media`, an app's own glyph in place of its icon or image (such as the icon of a tool in its colour, or an emoji), and `badge`, shown right after its label (such as "Draft"). The badge is part of the item's accessible name, and neither matched by the query nor highlighted.
- 489d353: Follow-ups of forms on phones (#503). Before a form on a narrow screen, a sidebar whose button names a single panel (`Publication`) no longer repeats the title of that panel, nor collapses it a second time. The legend of a repeater keeps one line: "Expand all" and "Collapse all" are at its end, only an icon in a narrow field (the class `panneau-repeater-field-bar` is gone). What floats in fields (the "+" between two items of a repeater, the toolbar of the rich text editor, the overlay of a file drop zone) stays under the top bar of the app as the page scrolls, and the toolbar of the rich text editor sticks under that bar. The footer of the form in the related item panel goes from edge to edge of the panel, down to its bottom, on its background.
- febe9ba: Fields reorder their items by dragging a handle (#473, decisions 0109 and 0111), with the pointer, touch, or the keyboard, and announce each move:
  
  - Repeaters and blocks: a handle at the start of each item's header. "Move up" and "Move down" stay in the tools. Values, errors, open state and focus follow each item by its key, and "Undo" after a removal still works after a move.
  - Multiple relations: a handle on each card, and a menu of moves ("Move to the start", "Move before…", "Move after…", "Move to the end") before "Remove".
  - Multiple media: a gallery of images reorders as a grid, with the handle and the menu on each image's name; other media reorder as cards. The files of a multiple `file` field reorder too.
  - Read-only and disabled fields have no handle.
  
  `@panneau/ui` adds what they use: `ReorderList` takes `layout="grid"`, lists inside items let the drags of other lists through, `ReorderMenu` is the menu of moves, `TileGroup` reorders its tiles with `onMove` and `itemLabel`, `moveItem()` moves a value of a list, and `isReorderDrag()` lets a drop zone refuse the drags of reorderable items, as the drop zones of files of `@panneau/fields` now do. `@panneau/intl` has the messages of the menu, and `namedItem` for the names of repeater items.
- e310777: The selection as text has its own token (#476, amends decision 0073): `--panneau-selected-strong`, for text and icons of a selection on the page's backgrounds and on `--panneau-selected-subtle`. It defaults to the accent as text (`--panneau-color-accent-strong`), and `checkTheme()` checks it at 4.5:1 on the surface and on `selected-subtle`. The selected ratio of `ImageEditor` reads it instead of the fill `--panneau-selected-bg`, so a light accent or a light selection keeps its label readable.
  
  Two edges of the React Compiler rewrites of #132 behave as before them again (#133): `Select` and `RelationField` use their default placeholder only when `placeholder` is left out, not when it is `null`; and `ListView` ends the pending state of an action even when the toast of its failure throws.
- Updated dependencies [85067b3]
- Updated dependencies [687391c]
- Updated dependencies [febe9ba]
  - @panneau/intl@5.0.0-alpha.50

## 5.0.0-alpha.49

### Patch Changes

- 8c35edc: `Dialog` takes `isSuspended`: it hides the dialog for a moment while it stays open, its content keeping its state, and the page around it is no longer inert. A window that a script adds to the page from the dialog, such as a file picker of another site, can then take the focus and the clicks, and the dialog comes back as it was.
- f2c5e9f: Polish of the interface (#487):
  
  - `SegmentedControl`: the highlight slides from one segment to the next (`--panneau-duration-slow`, none when the user prefers reduced motion), keeps its padding in every size and density, and the selected segment is readable in the dark scheme.
  - `Pagination` of lists: buttons for the first and the last pages, and the current page opens "Go to page", a number field (Enter goes there, within the pages; Escape closes it). Messages in English and French.
  - `DatePicker` with a time, and the slug field: in a narrow box, such as the form's sidebar, the date and the time go on two lines, the time zone under them starts on the same edge, and the slug's prefix is cut rather than its input.
  - Hints of keyboard shortcuts (decision 0112): `Tooltip`, `IconButton`, `MenuItem` and the items of `CommandPalette` take a `shortcut`, whose keys show at their end. "Go to…" of the sidebar and the dock no longer shows ⌘K on the button, but in its tooltip; the sidebar's toggle shows ⌘\, "Keyboard shortcuts" shows ?, and the Save button's tooltip names it before its keys.
  - The user's menu, top to bottom: who is logged in, a link to their profile; "Preferences", a section closed at first, one row each with a small label: the appearance and the density as rows of icons named by their tooltips, the language as a select; then "Keyboard shortcuts", and "Log out" alone at the end (decisions 0086 and 0104 amended). `Menu` takes `isInline`, to sit in a popover with other controls, and a `SelectOption` takes the `lang` of its label.
  - Lists: the "Select" button keeps only its icon, with its name in a tooltip. A select filter with a value has its clear button in place of its arrow (`Select` takes `onClear` and `clearLabel`, and `FilterControlProps` gives them to a control that clears itself), and a list sorted by a column tints its sort button as a filter with a value.
  - Forms: the floating save bar keeps clear of the home indicator and the rounded corners of phones (`env(safe-area-inset-*)`), and an empty status no longer pushes its button.
- Updated dependencies [f2c5e9f]
  - @panneau/intl@5.0.0-alpha.49

## 5.0.0-alpha.48

### Minor Changes

- 54fbe80: One registry of keyboard shortcuts, and a "?" help (decision 0112). `PanneauRoot` keeps the registry, with one listener on the document: `useShortcut()` of `@panneau/ui` registers a shortcut while a component is mounted, with its keys (`Mod+K`, ⌘ on Apple platforms and Ctrl elsewhere), a label, a group, a scope and `perform`. The element that holds the focus gets a key first, then the open dialog, then the page; a shortcut of the page never fires under a dialog. Single keys (`?`) never fire while the user types, and users can turn them off in the help, which the browser remembers (`panneau:single-key-shortcuts`). `?` opens the help, a dialog that lists the shortcuts registered now by group, also from the user's menu and "Go to…" (`useShortcutHelp()`); it loads when it first opens. `formatShortcut()`, `useFormatShortcut()` and `useShortcutLabel()` format keys for tooltips and `aria-keyshortcuts`, in the Save button, the sidebar, the dock and the editor's toolbar. ⌘K, ⌘\ and ⌘S / ⌘Enter move to the registry with the same behaviour, except that ⌘\ is ⌘\ only on Apple platforms and no longer works under a dialog; a form shown without a `PanneauRoot` no longer takes ⌘S. Plugins add `shortcuts`, as they add `commands`: an id, keys, a label, a group and `perform` (`Shortcut`, `getShortcuts()` of `@panneau/core`). `@panneau/intl`: `panneau.forms.saveShortcut` is gone (the tooltip of Save comes from the formatter); new messages for the help, `panneau.app.toggleSidebar` and `panneau.forms.shortcutsGroup`.

### Patch Changes

- f9ff33d: `ReorderList`: an item picked up with the keyboard right after a move starts at the place nearest to it, as the items that still slide end at their places first. A list that goes while an item is held with the keyboard puts the item back, instead of leaving the rest of the page inert.
- 2451268: `ReorderList`, `ReorderItem` and `ReorderHandle` reorder the items of a list by dragging a handle (decision 0111): with the pointer and touch through the browser's drag and drop, and with the keyboard and screen readers through React Aria's (Enter or Space picks an item up, Tab or the arrows go from place to place, Enter or Space drops, Escape cancels). Only the handle drags, so the text and fields of an item stay selectable and keep their focus. The list is controlled: it calls `onMove(from, to)` and says the move in a status message. A line shows where the item would go, and items slide to their new places with `--panneau-duration-slow`, not with reduced motion. New messages in `uiMessages`: `reorderItem`, `reorderHandle`, `reorderBefore`, `reorderAfter`, `reorderMoved`.
- Updated dependencies [291ac00]
- Updated dependencies [9298806]
- Updated dependencies [54fbe80]
- Updated dependencies [2451268]
  - @panneau/intl@5.0.0-alpha.48

## 5.0.0-alpha.47

### Minor Changes

- 060c1e9: Relation fields reach every result, say how many there are, and show where each item stands (#436, decision 0103). The picker loads the next results as its list scrolls to the end, and says "20 of 45 results" when the source counts them: a `RelationSource` can give `searchPage(resource, query, { signal, next })`, which `createRelationSource()` does from the `meta` of the list (page numbers or cursors). A resource can name the field that holds the state of its items with `itemStatus`, a new optional setting of the protocol, usually a `select` with tones: results and cards show its label as a badge in its tone (`RelationReference.status`). The empty single field now takes the width of its column, as its card does, and its list is as wide (#410). `ComboBox` takes a `badge` on its items, `onLoadMore` and `isLoadingMore`, and a `footer`.

### Patch Changes

- 79abfd4: Undo a removal in a field: removing an item of a repeater, a card of a relation or a media of a media field now offers "Undo" in a toast (decision 0063), which puts it back at its place, with its value. Outside a `PanneauRoot`, where there is no toast region, the removal stays immediate. Repeater items now have a stable key, which isn't part of their value: the state of their fields (an editor's history), whether they are expanded and the focus follow them when they move. `@panneau/ui` exports `useUndoToast()`, which offers "Undo" in a toast and is `null` outside a `PanneauRoot`.
- 09cca06: A token for the accent as text, for theme authors: `--panneau-color-accent-strong`. The outline, subtle and ghost appearances of the accent tone (the Edit action of each row), the icon of a context page, and links that fall back to the accent now write it instead of the accent itself, which stays the fill of the main action with `--panneau-color-accent-text` on it. A theme that sets `panneau-color-accent` gets a value derived from it: the accent, darkened or lightened until it reaches 4.5:1 on the theme's background, surface and accent subtle background, in each scheme. So a light accent, such as a yellow main action, keeps its accent-toned text readable with tokens only. A theme can set the token itself, and a project that overrides the accent with its own class sets it too. `checkTheme()` checks it on the background, the surface and the accent subtle background, and `bootstrapTheme` maps it to `--bs-primary-text-emphasis`. The default theme is unchanged.
- 9e90547: The "Go to…" palette opens an item where its title opens in its list: its form, or its panel when its resource has `"open": "panel"` or the user can't update the item (decision 0082). Search results and recent items used to always open the form. Recent items now remember whether the user could update the item; those recorded before open the show route, which goes to the form once the item says it can be updated. The palette also highlights, in labels, the first match of each word of the query, ignoring case and accents. `CommandPalette` of `@panneau/ui` takes `highlightMatches` for this, with the `match-bg`, `match-color` and `match-font-weight` tokens; the marks are presentational, so screen readers read labels as before.
- 3eb376c: Fixes in fields. An invalid `Select` has the red border and focus ring of an invalid text input. The map of a location or an address field no longer zooms when the page scrolls over it: the wheel scrolls the page, with a hint to hold ⌘ (Ctrl elsewhere) or to click the map, which then zooms with the wheel; its buttons, a pinch, a double click and the + and − keys still zoom it. Date-time and date range fields name the time zone they are typed in, in the locale, with its offset on that day (`Eastern Time (UTC−4)`), and lists show ranges in another zone the same way. `DatePicker` takes `end`, content at the end of its control.
- f8c5d4f: Lists keep their header and their selection in view, open an item from anywhere on its row, and offer to create the first item (#443). `@panneau/lists`: the header of the table and the selection bar, with its actions, stick under the top of the window while the list scrolls, in every density; a table wider than the list scrolls in its own box, as high as the window, where its header sticks. A click on a row, a card or a tile outside its controls (checkbox, actions, cells edited in place, links) follows the link of its title, so ⌘-click, Ctrl-click and a middle click open it in a new tab; the title stays the only link and tab stop of the row, and text in a row can still be selected. In select mode, a click on a row selects its item. `ListView` takes `emptyAction`, a node or `{ label, href }`, shown in a list without items, filters or search. A selected row of the table reads darker than a hovered one, which still shows over it (#405). `@panneau/ui`: `--panneau-frame-top`, a semantic token (`0px`), the space the frame of the app takes at the top of the window, under which what sticks to the top stays. `@panneau/app`: the top bar of a small screen sets it, and an empty list of a resource the user can create in shows "New …", with the menu of its types.
- Updated dependencies [2aab034]
- Updated dependencies [79abfd4]
- Updated dependencies [ff56beb]
- Updated dependencies [a55f51b]
- Updated dependencies [ecf96f3]
- Updated dependencies [060c1e9]
- Updated dependencies [b754dda]
- Updated dependencies [3eb376c]
- Updated dependencies [7e99405]
- Updated dependencies [8ad5274]
- Updated dependencies [55eced0]
- Updated dependencies [d256517]
- Updated dependencies [4686a26]
- Updated dependencies [1350d30]
  - @panneau/intl@5.0.0-alpha.47

## 5.0.0-alpha.46

### Patch Changes

- f4f816c: Keep the thumb of a checked `Switch` inside its track in right-to-left text, and read `prefers-reduced-motion` with `prefersReducedMotion()` in `ListView`.
- b146a56: Opening an item no longer reflows its list: the item panel of list pages goes over the list, on its right, at every width, so a table stays a table and keeps its columns (#366, decision 0099). `AsideLayout` takes `placement="overlay"` for this; forms keep their aside beside them.
  
  The list page no longer takes the whole width while an item is open, and loses its `panneau-pages-with-panel` class.
- @panneau/intl@5.0.0-alpha.46

## 5.0.0-alpha.45

### Minor Changes

- b4d79ec: Breadcrumbs in the page header (decision 0093). `@panneau/protocol`: resources and pages take an optional `parent`, a page of `pages` (or for a page, a resource: `{ "resource": "jobs" }`), which `lintDefinition()` checks. `@panneau/ui`: a crumb of `Breadcrumbs` whose `label` is `undefined` is a skeleton, and the current page's label is cut before its parents'. `@panneau/app`: `PageHeader` takes `parents`, by default those of the route the app renders; one parent is the link above the title, two or more are breadcrumbs from 48rem of the root and a link to the nearest parent below it, with `crumbLabel` and `isLoading` (a skeleton for the title and its crumb). `back` is deprecated: use `parents={[back]}`. The title of an item's form is a skeleton while the item loads, the title of the tab names the parents, and a resource or a page that isn't in the menus keeps its nearest parent there current.
- 3117891: Panneau's messages load on first use, in the language the app shows (#346): a minimal app goes from 1600 KB to 1544 KB minified (499 KB to 485 KB gzip). `@panneau/intl`: `loadPanneauMessages(locale)` loads the messages of every package for a locale with an `import()` the first time, and `getLoadedPanneauMessages(locale)` returns them once loaded. `@panneau/ui`: `PanneauRoot` loads them, and renders in English until then, without the English catalog. `@panneau/app`: the app waits for them with the messages of the plugins. `@panneau/fields` and `@panneau/lists`: `locales.fr` of `fieldsPlugin` and `listsPlugin` is a loader. The thumbnails of the embed display, the embed field and the media field load when scrolled to (`loading="lazy"`).
- 9e17345: Primitives and tokens used everywhere (#353). `@panneau/ui`: `--panneau-focus-offset`, the gap between an element and its focus ring, which every ring reads; rings outside inputs are outlines, which stay visible in forced colors. `--panneau-frame-bottom` is a semantic token (`0px`), which the dock and the region of toasts set, in place of `--panneau-bottom-offset`: a project that set `--panneau-bottom-offset` sets `--panneau-frame-bottom`. `SegmentedControl` takes `hideLabels`, `Disclosure` takes `headerEnd`, and `prefersReducedMotion()` reads the system's preference. Chevrons that show and hide content point to the end and turn down once it is shown, also in the panels of `Aside`. `@panneau/media`: the empty states of the picker are `EmptyState`s, and the cards of the picker and the stage of the image editor have component tokens (`mediaPickerTokens`, `imageEditorTokens`). `@panneau/lists`: the switch of layouts is a `SegmentedControl`. `@panneau/app`: the runs of `ActionRunsButton` show a `Spinner` and a `Badge`, the summary above a list is a `Disclosure`, and the groups of the sidebar follow the chevrons of `Disclosure`. `@panneau/editor`: paragraphs of the rich text field have the gap of `Prose`.
- f8ae53c: The deprecated APIs are removed before the first beta, so that 5.0.0 ships without them. To migrate a project that started on an alpha:
  
  - **Buttons:** `variant="primary"`, `secondary`, `ghost` and `danger` of `Button`, `LinkButton` and `IconButton` are gone, with the `ButtonVariant` type. Run `npx @panneau/codemods@alpha button-variants resources/js` (`--dry` first): it gives each button the `tone` and the `appearance` the alias stood for (`primary` is `tone="accent"`, `ghost` is `appearance="ghost"`, `danger` is `tone="danger"`, `secondary` is the default), and reports what it can't read, such as a `variant` in an object of props. `variant` now only names a variant of the theme.
  - **Tones:** `AlertTone`, `BadgeTone` and `ToastTone` of `@panneau/ui` are gone: use `Tone`.
  - **Messages:** `@panneau/fields/locales`, `@panneau/forms/locales` and `@panneau/ui/locales` are gone: use `en`, `fr` or `withPanneauMessages()` of `@panneau/intl`, which hold the messages of every package.
  - **Pages:** `LinkButton` of `@panneau/app` is gone: use `LinkButton` of `@panneau/ui`, with `tone="accent"` and an icon component (`icon={Plus}`). `back` of `PageHeader` is gone: use `parents={[back]}`.
  
  `@panneau/codemods` has the `button-variants` codemod (`panneau-codemods button-variants <paths>`, or `runCodemods({ codemod: 'button-variants' })`). Inside the packages, every button takes a `tone` and an `appearance`, and a lint rule forbids the aliases.
- 44ba63b: One copy of the shared helpers. A protocol-relative link (`//example.com`) opens in a new tab from a row and from the header of an item, as it does from the editor: every package decides with `isExternalUrl()` of `@panneau/protocol/runtime`. `@panneau/lists`: `ActionButton` is public, and takes `inHeader` (the color of the action, outlined, with the icon of an external link), which the actions of an item in `@panneau/app` now use. `getActionHref()` is no longer public: use `fillActionUrl()` of `@panneau/core`. `@panneau/ui`: `cx()` is public, the one `cx` of every package. `@panneau/core`: `ruleMessages` holds the English messages of the rules by the keys of `@panneau/intl` (`panneau.forms.rule.<key>`), `crop` included, and `formatRuleFailure()` uses them: numbers are formatted (`1,200`) and lists take a serial comma (`YouTube, Vimeo, or Spotify`). `@panneau/media`: the picker's own `formatDuration` is now `formatPlaybackTime`, apart from `formatDuration()` of `@panneau/fields/duration`.

### Patch Changes

- 5fcdf58: A pending `Button` keeps its accessible name: its label, under the spinner, is hidden with `opacity` instead of `visibility: hidden`, which took it out of the accessibility tree. Screen readers announce which button is busy, and `getByRole('button', { name })` finds it.
- Updated dependencies [e0865af]
- Updated dependencies [3117891]
  - @panneau/intl@5.0.0-alpha.45

## 5.0.0-alpha.44

### Minor Changes

- 333cb75: Empty states, avatars, tiles, button groups and breadcrumbs (decision 0092). `@panneau/ui` exports `EmptyState` (an icon, a title, a description and actions, in two sizes), `Avatar` and `AvatarGroup` (a picture, or initials on a tint of a chart color picked from the name, with a ring in a tone and a status in words for a state of the person), `Tile` and `TileGroup` (a media, a title, a description and actions, and the whole tile a link with `href`), `ButtonGroup` (attached buttons, and split buttons with a `MenuTrigger`) and `Breadcrumbs` (with the middle crumbs folded into a menu by `maxItems`), with their component tokens. `TextArea` takes a `header` and a `footer`, drawn inside its box. `@panneau/intl` has their messages, in English and French. Empty lists and lists without a match, and widgets of the dashboard without data, show an `EmptyState`; the user's menu shows the user's initials in the color of their name.

### Patch Changes

- Updated dependencies [333cb75]
  - @panneau/intl@5.0.0-alpha.44

## 5.0.0-alpha.43

### Patch Changes

- @panneau/intl@5.0.0-alpha.43

## 5.0.0-alpha.42

### Minor Changes

- 019247e: Date shortcuts. `DateField` (and `DatePicker`) take `shortcuts`: small buttons under the control that fill it with a date, such as today, yesterday, or a date the app works out from other values of the form (a year after the start). Each shortcut has a `label` and a `value` (an ISO date for `DateField`, a `DateValue` for `DatePicker`); a `null` value disables its button, for a date that can't be worked out yet. The buttons are a group named "Shortcuts" (`panneau.ui.dateShortcuts`, in English and French), and are disabled with the field.
- 66a1a2a: Scales. `RadioGroup` takes `appearance="scale"`: its options as joined buttons of the same width in one row, the selected one filled, with `startLabel` and `endLabel` under the first and the last option ("Not at all", "Very"), which assistive technologies read with these options. `NumberField` takes `widget="scale"` (setting `widget` of the `number` type): every number from `min` to `max` (1 to 5 by default, by `step`) as such a scale, with `minLabel` and `maxLabel` (settings too), for a rating; a value is `null` until a button is picked. Beyond 11 buttons, it stays a field to type the number in. New tokens: `radio-scale-bg`, `radio-scale-border-color`, `radio-scale-selected-bg` and `radio-scale-selected-text`.

### Patch Changes

- Updated dependencies [019247e]
  - @panneau/intl@5.0.0-alpha.42

## 5.0.0-alpha.41

### Patch Changes

- @panneau/intl@5.0.0-alpha.41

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
  - @panneau/intl@5.0.0-alpha.40

## 5.0.0-alpha.39

### Patch Changes

- @panneau/intl@5.0.0-alpha.39

## 5.0.0-alpha.38

### Patch Changes

- @panneau/intl@5.0.0-alpha.38

## 5.0.0-alpha.37

### Minor Changes

- 94074cc: `LineChart` reads without a pointer: a monotone curve with an area that fades out, a scale of round graduations with lines across the plot, dates at regular steps under it, and the last value at the end of the line. New props: `axisLabel`, `showMax`, `showLast`, `showAxis`, `domain`, `formatTick`, `curve`, and `isInteractive`, which shows the value of the point under the pointer or chosen with the arrow keys. A point can have a `shortLabel` for under the plot. The line draws itself when the chart appears. New tokens `grid-color` and `reveal-duration`; `dot-size` is now 8px and `area-opacity` 0.2. The `series` widget gives full dates to the table and short ones to the axis, is interactive past 31 points, and writes the amounts of a sum of money on its scale too.
- 7d7408d: Widgets can count and sum a resource (decision 0084). A list declares its `aggregates` (`sum`, `groupBy`, `dates`), and `GET /resources/{resource}/aggregate` answers their count or sum, by period or by field, in the shape of a widget, with its schemas, checks, OpenAPI path, mock backend and conformance checks. `breakdown` is a new built-in widget type, drawn by the new `BarChart` of `@panneau/ui`, and a `stat` can have a `target`, drawn by the new `Meter`. On the dashboard, a `series`, a `breakdown` and a `stat` that sums read the aggregates of a resource, through `getResourceAggregate()` and `useResourceAggregate()` of `@panneau/data`.

### Patch Changes

- Updated dependencies [0d49d7d]
- Updated dependencies [757b4fb]
- Updated dependencies [ddb93fe]
- Updated dependencies [94074cc]
- Updated dependencies [7d7408d]
- Updated dependencies [a339007]
  - @panneau/intl@5.0.0-alpha.37

## 5.0.0-alpha.36

### Patch Changes

- Updated dependencies [c2b7df7]
  - @panneau/intl@5.0.0-alpha.36

## 5.0.0-alpha.35

### Minor Changes

- 1ecdaa8: Add the motion tokens `--panneau-duration-slow`, `--panneau-ease-out` and `--panneau-ease-in`, used by every component in place of easings written by hand. An item that leaves a list (deleted, or out of its filters) now fades out at its place before it goes, in the table, the cards and the gallery (`isLeaving` in the props of a layout).

### Patch Changes

- 60b8651: The status of a form's footer fades in when it changes, and a toast that closes fades out while the others move into its place, in a view transition where the browser has them.
- @panneau/intl@5.0.0-alpha.35

## 5.0.0-alpha.34

### Patch Changes

- @panneau/intl@5.0.0-alpha.34

## 5.0.0-alpha.33

### Patch Changes

- @panneau/intl@5.0.0-alpha.33

## 5.0.0-alpha.32

### Patch Changes

- @panneau/intl@5.0.0-alpha.32

## 5.0.0-alpha.31

### Patch Changes

- 3044946: The body of `Card` grows to fill the card, so the footer sits at the bottom of the card. Cards side by side in a `Grid` stretch to the same height, but their footer stayed right under the content, so the footers of cards with less content didn't line up with the others. A project that passed a `bodyClassName` with `flex-grow: 1` as a workaround can remove it.
- @panneau/intl@5.0.0-alpha.31

## 5.0.0-alpha.30

### Patch Changes

- 8d18be8: The app owns its page (decision 0078): while `<Panneau>` is mounted, `body` has no margin, and `html` and `body` take the background and the color scheme of the app's root. The browser's default margin no longer frames the app in white, and a dark scheme no longer shows white under a short page or when the page bounces. The page's own inline styles come back when the app unmounts. `PanneauRoot` takes a `ref` to its element.
- @panneau/intl@5.0.0-alpha.30

## 5.0.0-alpha.29

### Minor Changes

- 44a0ede: The stroke of `Icon` scales with the icon at every size (#274). Icons under 16px (`xs` and `sm`) had a fixed 2px stroke, which made them look bolder than the `md` icons next to them, such as the icon of a small icon-only button beside a menu. The new `--panneau-icon-stroke-width` component token sets the stroke in units of Lucide's 24-unit grid (`2` by default, about 1.33px at 16px), so a theme can choose a lighter or a bolder icon set. A project that set `.panneau-icon { stroke-width: 2; }` as a workaround can remove it.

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
- 179efeb: Themes can set selections apart from the accent, and style focus rings and filled buttons (decision 0073). New component tokens: `--panneau-selected-bg`, `--panneau-selected-text` and `--panneau-selected-subtle`, read by checkboxes, radios, switches, the slider, tabs, calendars, selected rows, cards and media, and the rich text toolbar (they default to the accent, so nothing changes without them); `--panneau-input-border-color-focus`, `--panneau-input-focus-ring` and `--panneau-input-focus-ring-invalid`; `--panneau-button-solid-border-color` and `--panneau-button-pressed-scale`; `--panneau-field-required-color`; `--panneau-switch-track-border-color`; `--panneau-segmented-control-segment-color-hover` and `-segment-bg-hover`, so a hovered segment no longer takes the text color of the selected one. `checkTheme()` checks translucent colors over what is under them, explicit tone values that refer to the palette, and the selection against the surface. The active formats of the rich text toolbar are visible again, and the links of the login page use the link color.
- d6800eb: The app now takes the density of the definition's theme (`theme.density`: `compact`, `comfortable`, `touch` or `auto`), as decision 0024 says: set it to `touch` for larger controls everywhere. The tags input is as tall as other inputs in each density: it was 8px taller.
- e3465c2: Touch targets follow the density (decision 0072). A new density token, `--panneau-target-size` (1.5rem, and 2.75rem in the touch density), sets the smallest size of what a pointer or a finger hits: rows of checkboxes, radios and switches, the slider, the remove button of tags, the sidebar's links, sortable table headers and the "back" link of pages. Checkboxes, radios and switches read it instead of their `pointer: coarse` rules, so the `touch` density makes them larger on any device, and touch screens see no change. The rich text toolbar wraps by groups, never leaving one button alone on a line.
- Updated dependencies [b9c9189]
- Updated dependencies [d417492]
- Updated dependencies [51599d6]
- Updated dependencies [ef36326]
  - @panneau/intl@5.0.0-alpha.29

## 5.0.0-alpha.28

### Patch Changes

- @panneau/intl@5.0.0-alpha.28

## 5.0.0-alpha.27

### Patch Changes

- @panneau/intl@5.0.0-alpha.27

## 5.0.0-alpha.26

### Patch Changes

- d44397d: The indicator of the selected tab takes the width of the tab, not that of its text. A multiple select shows its chosen options as one line, their labels in a list ("Draft, In review, and Published"), cut at its end when it is too long: their whole content, descriptions included, stacked in the trigger.
- Updated dependencies [8461e06]
- Updated dependencies [e322361]
  - @panneau/intl@5.0.0-alpha.26

## 5.0.0-alpha.25

### Patch Changes

- f316d86: The thumb of a slider stays between the edges of its field, as the other fields line up: at its ends, it reached half its width past them. The rail and the fill still take the whole width.
- f316d86: The spinner is a quarter of a circle with rounded ends, turning on a faint ring of the same color, instead of a ring with one quarter cut out.
- f316d86: The indicator of the selected tab covers the line under the tabs again: the list scrolls, which cut the indicator to a thin line above it, with a gap.
- f316d86: Toasts line up their icon, the first line of their text and their buttons on one axis: the text sat a few pixels above the buttons. They are more compact, their action is a ghost button next to the close button, and the colored edge of a warning or an error is a straight band at their start instead of a thick rounded border.
- Updated dependencies [f316d86]
- Updated dependencies [f316d86]
  - @panneau/intl@5.0.0-alpha.25

## 5.0.0-alpha.24

### Patch Changes

- @panneau/intl@5.0.0-alpha.24

## 5.0.0-alpha.23

### Patch Changes

- Updated dependencies [c310e38]
  - @panneau/intl@5.0.0-alpha.23

## 5.0.0-alpha.22

### Patch Changes

- d8a77d0: After a create, the list (decision 0066):
  
  - `@panneau/app`: creating an item goes back to the list of its resource, in place of the create page, instead of opening its edit page with a toast. The list highlights the new item and scrolls it into view. Only a list that doesn't show it (its filters, its sort or its page) says it was created, in a toast with "Open".
  - `@panneau/lists`: `ListView` takes `highlightedItemId`: the item gets a subtle background that fades after about 3 seconds (without the fade when the system asks for less motion), is scrolled into view, and is marked `data-highlighted`. Layouts get `isHighlighted(item)`.
  - `@panneau/ui`: toasts rise above a footer that sticks to the bottom (`useToastOffset()`) only while it covers the bottom of the viewport. The footer of a short form, after its last field, no longer sends them up the screen.
  - `@panneau/intl`: "Open", for the toast of a created item, in English and French.
  - `@panneau/protocol`: the mock backend gives a created or duplicated item an id that none of the items it started with has.
- Updated dependencies [d8a77d0]
- Updated dependencies [d8a77d0]
  - @panneau/intl@5.0.0-alpha.22

## 5.0.0-alpha.21

### Patch Changes

- 2a87620: `LineChart`: no top of the scale when every value is 0, where it showed a `0` over the flat line, and the caption of its hidden table no longer shows over the plot in Chrome, where the visually hidden class on the table itself left its caption visible.
- @panneau/intl@5.0.0-alpha.21

## 5.0.0-alpha.20

### Patch Changes

- @panneau/intl@5.0.0-alpha.20

## 5.0.0-alpha.19

### Patch Changes

- Updated dependencies [b547a0a]
- Updated dependencies [f07ce4c]
  - @panneau/intl@5.0.0-alpha.19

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
- aae4bf7: Tones: what each one means for a state is written once, in the protocol's docs (`neutral` not started, `info` in progress, `success` done, `warning` needs attention soon, `danger` a problem to fix now, `muted` over), and `accent` is never a state. A new built-in tone, `muted`, for what is over (Archived, Cancelled): no fill in its `subtle` appearance, only a grey outline and the muted text. Its semantic tokens (`--panneau-color-muted`, `-subtle`, `-border`, `-solid`, `-solid-hover`, `-solid-text`) are in the default theme for both schemes and in `bootstrapTheme`, and `checkTheme()` checks their contrast. Projects coming from Panneau 4 map Bootstrap's `dark` to `muted`. The `Tones` story shows each tone with its meaning and examples.

### Patch Changes

- Updated dependencies [b200640]
- Updated dependencies [93223bd]
- Updated dependencies [11bcf36]
- Updated dependencies [d46a16d]
  - @panneau/intl@5.0.0-alpha.18

## 5.0.0-alpha.17

### Patch Changes

- @panneau/intl@5.0.0-alpha.17

## 5.0.0-alpha.16

### Minor Changes

- 8281dc0: Date ranges and money ([decision 0053](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0053-date-ranges-and-money.md)).
  
  - **`daterange`:** a new built-in type, `{ start, end }`: days (`2026-11-04`, both inclusive), or date-times with `settings.time`, written in UTC. `settings.allDay` adds an "All day" switch, whose values have days as bounds and `allDay: true`; `settings.open` (`start`, `end` or `both`) lets a bound be `null`; `settings.timeZone` is the zone date-times are shown and typed in, and `settings.chooseTimeZone` keeps a zone the user picks in the value (`timeZone`). `DateRangeField` (`@panneau/fields/daterange`) edits both bounds in one control, with one calendar. Lists show the range in the locale's format (`Nov 4 – 6, 2026`, `From Nov 4, 2026`), sort it by its start, and the calendar layout shows an item on each day of its range.
  - **`money`:** a new built-in type, `{ amount, currency }`, the amount an integer in the minor unit of an ISO 4217 currency. `settings.currency` fixes the currency, `settings.currencies` lists those to pick from. `MoneyField` (`@panneau/fields/money`) types the amount in the currency format of the locale, without floating point errors. Lists show it in that format. `min` and `max` apply to the amount, and forms show them as amounts (`This amount must be at least $1.00.`).
  - `@panneau/protocol`: the `daterange` and `money` portable rules, implied by their types; `DateRangeValue`, `MoneyValue`, `DateRangeSettings` and `MoneySettings`, which `validateDefinition()` checks; `CURRENCY_CODES`, `getCurrencyDigits()`, `toMinorUnits()` and `fromMinorUnits()`. `matchesFilterRange()` and the mock backend keep the date ranges that overlap a `date-range` filter. `lintDefinition()` accepts a `daterange` as the field of a calendar. The conformance kit checks, with `writes`, that a backend refuses a reversed range and an amount in major units (`create.implied-rules`).
  - `@panneau/ui`: `DateRangePicker`, whose bounds can each stay empty.

### Patch Changes

- f41f26f: A `url` field keeps the focus when the link to open the URL appears as it is typed: a `TextInput` whose `prefix` or `suffix` is `null` keeps its input in the same control.
- Updated dependencies [f41f26f]
- Updated dependencies [9278b2c]
- Updated dependencies [8281dc0]
- Updated dependencies [cd47332]
- Updated dependencies [3522797]
  - @panneau/intl@5.0.0-alpha.16

## 5.0.0-alpha.15

### Patch Changes

- Updated dependencies [658b3d3]
- Updated dependencies [97456b6]
- Updated dependencies [d85d11a]
- Updated dependencies [b05ef33]
- Updated dependencies [acdc6e2]
  - @panneau/intl@5.0.0-alpha.15

## 5.0.0-alpha.14

### Patch Changes

- 4f141f9: The chosen option of a `Select` lines up in its trigger again: its label starts at the padding of the trigger, without the room of the check that marks it in the list, and sits in the middle of the trigger rather than a few pixels below. It showed in the per page select of lists and the text style select of the rich text field.
- 4f141f9: Toasts show at the top right, newest first, instead of the bottom right, where they covered the sticky actions of forms (the Save button). On narrow screens, they span the top of the screen.
- @panneau/intl@5.0.0-alpha.14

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

- Updated dependencies [f3036ed]
- Updated dependencies [b07c7ab]
- Updated dependencies [7a5a38e]
- Updated dependencies [1e19478]
- Updated dependencies [24c4fa6]
- Updated dependencies [47b7556]
- Updated dependencies [5002faa]
- Updated dependencies [bdd0a17]
  - @panneau/intl@5.0.0-alpha.13

## 5.0.0-alpha.12

### Patch Changes

- 0a8447e: Localized fields show one locale at a time, as in Panneau 4, and forms use the width they have.
  
  - `@panneau/fields`: a localized field shows the input of one locale under its label, with a switch of the locales (`FR`, `EN`) at the end of the label's line. The switch marks a locale in error with a red dot, and an empty locale with an amber dot when the field is required, or with `+` when it isn't: a translation to add. The first locale shows first; every input stays mounted. `LocalizedField` takes `locale` and `onLocaleChange` to control the locale shown, and `invalidLocales`. The input of a locale has no visible label: `label` of `LocalizedInputProps` is meant for its `aria-label`. Field entries take `hideLabel` (also on `NestedField`), which `getFieldProps()` turns into an `aria-label`, and `invalidPaths`, the paths in error inside the field, which a binding gives to fields that show their nested fields. The fields of a group flow in columns of at least 14rem: short fields share a row, and wide ones take a row of their own. `isWideField()` tells them apart: text areas, groups, repeaters, localized fields, several values, radios and checkboxes, and the types of plugins are wide. `RevealContext`, `createRevealRegistry()` and `useRevealer()` let fields that hide some of their own show the path a form reveals.
  - `@panneau/forms`: the fields that a layout doesn't place, which is every field of a form without a layout, flow in columns of at least 16rem after the layout, and in the form's skeleton too. `Form` gives `FormView` its layout as given. When it focuses the field of an error, a form first shows its locale, as it opens its tab or section. The errors of a localized field are listed, and the first one focused, in the order of the form's locales, not alphabetically. Its reveal registry is the one of `@panneau/fields`.
  - `@panneau/ui`: `Fieldset` takes `legendEnd`, controls at the end of the legend's line. The group is then named by the legend through `aria-labelledby`.
  - `@panneau/app`: the form of an item takes the width of a list (80rem) when its layout has a sidebar.
  - `@panneau/intl`: messages of the locale switch, in English and French.
  
  The `panneau-localized-field-locales` class is removed: the locales of a localized field are in a `panneau-fieldset`.
- Updated dependencies [0a8447e]
  - @panneau/intl@5.0.0-alpha.12

## 5.0.0-alpha.11

### Patch Changes

- 84bab2b: The links of an item's actions look like the buttons beside them, in rows and in the header of the item's panel and form, with room between them.
  
  - `@panneau/ui`: `LinkButton` is a link with the look of a `Button`: the same tones, appearances, sizes, hover and pressed backgrounds and focus ring. It goes through React Aria, so an app's router handles it. With `external`, it opens in a new tab, without access to the admin. `ButtonStyleProps` are the props of that look (tone, appearance, variant, size, icons, full width), shared by both.
  - `@panneau/lists`: the links of a row (`show`, `edit`, and other `link` actions) are `LinkButton`s, ghost and small like the other actions of the row, so their hover background is the one of the `…` menu button, on the same box. A destructive link is `danger`, like a destructive button. A link that leaves the admin (`http://`, `https://`) opens in a new tab. The actions of a row are `--panneau-space-2` apart, up from `--panneau-space-1`, and wrap on several lines in a narrow list or a card rather than overflow it; in a wide table they stay on one line. A link of the toolbar is outlined like the buttons beside it.
  - `@panneau/app`: the links in the header of an item's panel and form are `LinkButton`s, outlined like the buttons beside them, and `danger` when destructive. The `LinkButton` of `@panneau/app` renders the primary `LinkButton` of `@panneau/ui`, and is deprecated: use that one with `variant="primary"`, as the create link of lists, the link home of the not found page and the sign-in providers now do.
  
  Four public classes are removed, as these links have the classes of a button (`panneau-button`): `panneau-actions-link`, `panneau-actions-link-md`, `panneau-pages-action-link` and `panneau-pages-link-button`.
- @panneau/intl@5.0.0-alpha.11

## 5.0.0-alpha.10

### Patch Changes

- Updated dependencies [68f5322]
  - @panneau/intl@5.0.0-alpha.10

## 5.0.0-alpha.9

### Minor Changes

- a49284e: Panneau runs under a Content Security Policy without `'unsafe-inline'` for styles. `PanneauRoot`, `<Panneau>` and `createPanneauApp()` take a `nonce`, which the `<style>` and `<link>` elements of themes and fonts get. Without it, they read the nonce where React Aria does: `<meta property="csp-nonce">`, then `__webpack_nonce__`. The README of `@panneau/ui` explains what a strict policy needs.

### Patch Changes

- 33a2779: Submitting a form in a `Dialog` or a `Popover` no longer submits the form around it. React bubbles events along the component tree, through the portal the overlay renders in, so the dialog's form also submitted the form that opened it (a resource's form, for example). The content of `Dialog` and `Popover` now stops the `submit` events that leave it.
- Updated dependencies [ca1aa46]
  - @panneau/intl@5.0.0-alpha.9

## 5.0.0-alpha.8

### Minor Changes

- 6e76c06: The app loads the messages of its plugins, and its home route follows the definition.
  
  - `<Panneau>` and `createPanneauApp()` load the messages that plugins provide (`locales`) in the locale of the definition, over Panneau's, before they render the shell. A plugin's pages no longer need an `IntlProvider` of their own. Messages that fail to load are left out, with an error in the console.
  - The home route renders `pages.home` of the definition when it has one, as decision 0019 says: the page of a plugin, with its `props`, or the built-in `dashboard` (the cards of the resources until the dashboard has widgets). Without it, the home is the cards of the resources, as before.
  - `PanneauRoot` takes `messages`, added to Panneau's in the `IntlProvider` it provides when there is none above it.

### Patch Changes

- 83c82d4: The declaration files work in TypeScript projects on `"module": "NodeNext"`. Their relative specifiers now name their file (`./schemas/index.js`, `./rest.js`), so the types that an entry point re-exports, such as `Definition` of `@panneau/protocol`, are no longer missing under Node's resolution, and the CSS Modules that some declarations imported are declared in place. Nothing changes for projects on the `Bundler` resolution.
- Updated dependencies [83c82d4]
- Updated dependencies [477d974]
  - @panneau/intl@5.0.0-alpha.8

## 5.0.0-alpha.7

### Minor Changes

- fb534de: `Skeleton` and `LoadingRegion` (#121, decision 0034): content that loads shows a skeleton of its shape instead of a spinner. `Skeleton` is a line of text (`lines` for several, the last one shorter), a `rect` sized by `width`, `height` or `aspectRatio`, or a `circle`. It is `aria-hidden`, has the `panneau-skeleton` class, reads the `skeleton` component tokens (`color`, `radius`, `duration`) and pulses unless the user prefers reduced motion. `LoadingRegion` goes around it, with `aria-busy="true"` and a status message that says once that the content loads.

### Patch Changes

- 9c6c087: Every component is memoized by the React Compiler again. The packages were built with Babel 8, on which React Compiler 1.0 skips any component with a default value in its props (`Fieldset`, `Text`, `TextInput` and most others), so they shipped without memoization. The build is back on Babel 7, and the components the compiler still skipped (`Panneau`, `FormView`, `ListView`, `Select`, the file, location, embed, slug and relation fields, `MediaField`, `MediaPicker` and `ImageEditor`) are rewritten so that it compiles them. Nothing changes in their behavior.
- Updated dependencies [060e0de]
- Updated dependencies [fb534de]
  - @panneau/intl@5.0.0-alpha.7

## 5.0.0-alpha.6

### Minor Changes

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
- 4e453d2: Rich choices, to pick one item among a few rich ones, such as a connected account:
  
  - **`MenuSection`**, a group of menu items with a `title`: a small muted eyebrow that labels the group.
  - **`Menu`** takes a `footer`: a short note under the items, after a line, that describes the menu and can't be focused.
  - **`MenuItem`** takes a leading `media` (an avatar or an image) instead of an `icon`, and, in a menu with a `selectionMode`, shows a check at the end of the selected items, on a sunken background.
  - **`PillTrigger`**, a compact rounded button that shows the current value, with an optional leading media and a chevron, for a `MenuTrigger` or a `PopoverTrigger`.
  - **`RadioGroup`** takes `appearance="cards"`: bordered cards in a grid of `columns` (2 by default) that becomes one column in a narrow container, the selected card with a stronger border. Its options (`RadioGroupOption`) take a leading `media`, in both appearances.
  
  New component tokens: `--panneau-menu-*`, `--panneau-pill-trigger-*`, and `--panneau-radio-media-*` and `--panneau-radio-card-*`.

### Patch Changes

- 75a6496: - **`NumberInput`:** the `suffix` has room on both sides, and the control gets its padding back when it is read-only, without steppers.
  - **`Select`:** the chosen option's description follows its label on one line in the trigger, instead of two lines pressed against its edges.
- Updated dependencies [75a6496]
- Updated dependencies [48676ff]
- Updated dependencies [75a6496]
  - @panneau/intl@5.0.0-alpha.6

## 5.0.0-alpha.5

### Minor Changes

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
- 5b9aa44: `Dialog` gets an `xl` size (`--panneau-dialog-width-xl`, 72rem) for pickers and editors, `fullScreenOnPhone` to take the whole screen on phones instead of opening as a sheet at the bottom, and `headerContent`, shown between the title and the close button (under the title on phones). New `SegmentedControl`: a row of a few choices, one always selected, as a radio group moved through with the arrow keys, with icons, two sizes, `fullWidth`, and its component tokens (`--panneau-segmented-control-*`).

### Patch Changes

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
- Updated dependencies [bdb1173]
- Updated dependencies [88a3d09]
- Updated dependencies [b86f35e]
- Updated dependencies [eadfc08]
- Updated dependencies [f2c79b5]
- Updated dependencies [81ec6b2]
- Updated dependencies [6d1f1d8]
- Updated dependencies [6d1f1d8]
- Updated dependencies [199a687]
- Updated dependencies [fb33783]
- Updated dependencies [5779047]
- Updated dependencies [5b2f3ce]
  - @panneau/intl@5.0.0-alpha.5

## 5.0.0-alpha.4

### Patch Changes

- Updated dependencies [3974fb5]
  - @panneau/intl@5.0.0-alpha.4

## 5.0.0-alpha.3

### Minor Changes

- 2b657fd: Loading icons by name is now opt-in, so that apps that never name icons no longer get one chunk per Lucide icon (about 1,900) and their map in the runtime of every page. `PanneauRoot` takes an `iconLoader`: pass `lucideIconLoader` from the new `@panneau/ui/named-icons` entry point, or a loader of only the icons the app uses. Without one, named icons render an empty space, with a warning. **Breaking:** `loadNamedIcon(name, loader)` takes the loader, and apps whose definitions name icons (actions with `"icon"`) must set `iconLoader`.

### Patch Changes

- 4ad084e: `TextArea`, `Checkbox` and `Switch` no longer style their wrapper with the rules of their inner control. The inner element had the class named after the component (`panneau-text-area`, `panneau-checkbox`, `panneau-switch`), which is also the root class of the component, so a text area's wrapper got the padding of the textarea, and a checkbox's wrapper was laid out and dimmed like the checkbox itself. The inner element is now `panneau-text-area-control`, `panneau-checkbox-control` and `panneau-switch-control`, and the class named after a component only names its root.
- Updated dependencies [5a2ae0c]
  - @panneau/intl@5.0.0-alpha.3

## 5.0.0-alpha.2

### Minor Changes

- deb08a8: Chart colors (decision 0024, point 9): tokens for 8 categorical colors, a 5-step sequential ramp and a diverging pair, in both schemes, and `chartColors` to use them as CSS variables. The default categorical colors reach 3:1 against the surface and stay distinct with protanopia, deuteranopia and tritanopia. `checkTheme()` checks the chart colors a theme sets and reports similar categorical colors in `colorDifferences`, and `checkColorDifferences()` checks any palette.
- 8c15647: Add component tokens (decision 0024): every component reads its own `--panneau-<component>-<token>` variables (`--panneau-button-radius`, `--panneau-badge-radius`, `--panneau-card-padding-x`…), which default to the semantic tokens. They can be set by a theme, on the root, or on any element around the components, to restyle one component without touching the others. `componentTokens` lists them with their defaults, and `defineComponentTokens()` declares the tokens of a component. The root of every component also has a `panneau-<component>` class, and the switch's thumb follows the size of its track.
- 5af1673: Densities (decision 0024, step 6). `PanneauRoot` takes `density`: `compact`, `comfortable`, `touch`, or `auto` (the default, as before: touch on touch screens). New density tokens `--panneau-control-padding-x` and `--panneau-row-padding-y`. The paddings of buttons, inputs, list box options and list tables now follow the density. Themes redefine each density in `densities`, and `bootstrapTheme` sets Bootstrap's control sizes for the comfortable density only. `@panneau/protocol` adds `densities` to the `Theme` schema and `density` to the definition's theme. Storybook has a density switcher.
- 1a76a03: Layout primitives and breakpoints (decision 0024, step 5): `Stack`, `Inline`, `Grid` and `GridItem`, `Container` and `Divider`, with their component tokens. `gap`, `align`, `justify`, `columns` and `span` are responsive (`columns={{ base: 1, md: 2 }}`), at the breakpoints of `BREAKPOINTS` (`sm` 40rem, `md` 48rem, `lg` 64rem, `xl` 80rem), which are widths of the nearest size container. `PanneauRoot` is now a size container: in a flex row or a float, give it a width.
- 3befc22: Class names are now stable and readable, without a hash, so that projects can target them like Bootstrap's: `.panneau-card`, `.panneau-card-header`, `.panneau-button-sm` (decision 0024). Each package lists its classes in `api/<package>.classes.md`. They are public API.
- 3b5c39f: `ThemeScope` (decision 0024, step 7) applies a theme, a color scheme or a density to a subtree, without a new root: a dark sidebar in a light app, a compact list, a preview in another brand's colors. What it doesn't set comes from around it, and overlays opened inside it render in its own container, so that they keep its tokens.
- 7ee3af3: Theme tooling (decision 0024).
  
  - **New entry point:** `@panneau/ui/theme` exports the theme functions without components or CSS, for Node.
  - **New command:** `panneau-check-theme` runs `checkTheme()` on a JSON theme or on a module export, and exits with 1 when a check fails.
  - **Bootstrap:**
      - `bootstrapTone()` turns a Bootstrap theme color into a tone;
      - `bootstrapTheme` now maps Bootstrap's theme colors to tones (`accent` reads `--bs-primary-text-emphasis` on subtle backgrounds, which fixes its contrast) and its root variables to component tokens.
  - **Tones derived from one color** are readable on the theme's own surfaces.
  - **Prose:** code no longer takes the color of a site's global `code` rule.
- e4cb313: Add open tones and appearances (decision 0024, step 2).
  
  - **Tones:** `Button`, `Badge`, `Alert` and toasts take any tone: the built-in ones (`neutral`, `accent`, `success`, `warning`, `danger`, `info`) or one added by a theme (`theme.tones`). A theme tone is one color, from which Panneau derives a readable text color, the hover, the subtle background and the border, or every value. Declare added tones in `PanneauTones` so that `tone="signal"` type-checks.
  - **Appearances:** `Button` takes `appearance` (`solid`, `outline`, `subtle`, `ghost`), and `Badge` and `Alert` take `solid`, `outline` and `subtle`. The `variant` values of `Button` are deprecated aliases: `primary` is accent solid, `secondary` neutral outline, `ghost` neutral ghost, `danger` danger solid.
  - **Named variants:** `theme.components.<component>.variants` registers token overrides, applied with `variant` on `Button`, `Badge` and `Alert`. Declare them in `ButtonVariants`, `BadgeVariants` and `AlertVariants`.
  - **Contrast report:** `checkTheme()` reports the colors of a theme that miss their contrast ratio.
  - **New semantic tokens:** `--panneau-color-success-solid`, `-warning-solid` and `-info-solid`, with their `-hover` and `-text` tokens. `bootstrapTheme` maps them.
  - **Breaking:**
    - a badge with the `accent` tone is now subtle by default; use `appearance="solid"` for the previous look;
    - the icon of a neutral alert takes the text color;
    - `AlertTone`, `BadgeTone` and `ToastTone` are deprecated aliases of `Tone`.
- d5cd252: Typed, composable themes (decision 0024, step 3). `@panneau/ui` adds `defineTheme()`, which type-checks token names, builds on other themes with `extends` and reports unknown tokens, a `palette` for themes (`--panneau-palette-<name>`), `mergeThemes()`, `findUnknownTokens()`, `SEMANTIC_TOKENS` and `PanneauTokens` for a project's own tokens. `@panneau/protocol` adds the `Theme` schema, `theme.schema.json` and `mergeThemes()`, and `definition.theme` now carries a theme that extends themes of plugins by id. The `Theme` of `@panneau/core` plugins is now that of the protocol, and `resolveTheme()` merges the theme of a definition.
- 27a1e08: Typography roles and fonts in themes (decision 0024, step 4). `@panneau/ui` adds the font roles `--panneau-font-family-body`, `-heading` and `-display` (`--panneau-font-family` is now a deprecated alias of the body family), `--panneau-font-numeric`, the `Heading` component with its size tokens (1 to 4, `display-1`, `display-2`), `Text`, and an opt-in `Prose` container for rich content. Themes take `fonts`, font faces or hosted stylesheets, which `PanneauRoot` adds to the page once. `bootstrapTheme` now sets the body family. `@panneau/protocol` adds `fonts` to the `Theme` schema. Numbers in fields and lists use `--panneau-font-numeric`.

### Patch Changes

- f86c757: Global element rules of a site, such as Bootstrap's Reboot, no longer leak into Panneau: a `h5` card title no longer gets `margin-bottom: 0.5rem`, legends no longer float, and dividers are no longer faded. The reset of the root now weighs two element selectors, more than a site's element rules and less than any class, and components reset the elements they render (titles, legends, paragraphs, lists, rules) in their own classes.
- @panneau/intl@5.0.0-alpha.2

## 5.0.0-alpha.1

### Major Changes

- 10aaed0: Add `@panneau/ui`: the design tokens (`--panneau-*` CSS variables), a sober default theme in light and dark, a Bootstrap-compatible theme, `PanneauRoot`, and accessible primitives on React Aria Components (buttons, text, number, select, combo box, checkbox, switch, radio, date and time inputs, dialog, popover, menu, tabs, tooltip, toasts, alert, badge, spinner, card, disclosure), with Lucide icons and English and French messages.

### Minor Changes

- dbab586: Icons by name. `getNamedIcon(name)` of `@panneau/ui` turns a Lucide icon name (`"send"`) into an icon component, which loads that icon the first time it renders (one dynamic import per icon), with an empty space of the same size until then. `loadNamedIcon(name)` loads one ahead of time. `@panneau/lists` shows the icon an action names (`"icon": "send"`), and takes icon components by action id for actions written in code (`actionIcons={{ archive: Archive }}` on `ListView` and `List`), which win over names. `getActionIcon()` and `ActionIcons` are exported.
- 8d1313a: The messages of `@panneau/ui`, `@panneau/fields` and `@panneau/forms` now live in `@panneau/intl`. `@panneau/ui/locales`, `@panneau/fields/locales` and `@panneau/forms/locales` still export the `en` and `fr` messages of their package, but are deprecated: use `withPanneauMessages()`, `en` or `fr` from `@panneau/intl`, which have the messages of every package. `fieldsPlugin` now carries the French messages of every package, those of `@panneau/forms` included.
- daf7c87: `PanneauRoot` provides an `IntlProvider` when there is none above it, with the messages of every Panneau package (from `@panneau/intl`) in its `locale`: `<PanneauRoot locale="fr">` renders in French without any react-intl setup. Without a `locale`, or with one Panneau doesn't translate, it renders in English, as before. An app's own `IntlProvider` is kept as is.

### Patch Changes

- 56a9917: Document how Vite apps keep `getNamedIcon()` from splitting `lucide-react` into one chunk per icon in development: exclude `lucide-react/dynamicIconImports.mjs` from `optimizeDeps`. Panneau's Storybook does it, and named icon stories wait longer for their first icon.
- Updated dependencies [712dfcb]
- Updated dependencies
- Updated dependencies [8d1313a]
- Updated dependencies [9c844ee]
  - @panneau/intl@5.0.0-alpha.1
