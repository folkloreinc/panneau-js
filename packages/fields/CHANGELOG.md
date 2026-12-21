# @panneau/fields

## 5.0.0-alpha.88

### Patch Changes

- Updated dependencies [cc1a224]
- Updated dependencies [61f306a]
  - @panneau/protocol@5.0.0-alpha.88
  - @panneau/intl@5.0.0-alpha.88
  - @panneau/ui@5.0.0-alpha.88

## 5.0.0-alpha.87

### Patch Changes

- 8cc9c6b: Compact and Large now adjust text, icons, form spacing, panel padding and relation thumbnails alongside input sizes. Themes can customize these sizes for each density.
- Updated dependencies [8cc9c6b]
- Updated dependencies [8cc9c6b]
- Updated dependencies [8cc9c6b]
  - @panneau/ui@5.0.0-alpha.87
  - @panneau/intl@5.0.0-alpha.87
  - @panneau/protocol@5.0.0-alpha.87

## 5.0.0-alpha.86

### Minor Changes

- fe5da0d: Lists show the `itemSubtitle` of items under their title (decision 0140): in the table, the cards and the gallery, on one line, smaller and muted. A long subtitle widens the column of titles up to 24rem, then is cut with an ellipsis, its whole text in its tooltip: it never pushes the other columns out of the list. An empty value shows nothing. `ListView` takes `itemSubtitle`, and gives layouts `getItemSubtitle(item)`; `getListFields()` and `useListFields()` take `itemSubtitle`, so that lists ask for its field (not in the calendar). The list of a resource in the app passes its `itemSubtitle`, and a `list` widget on a resource shows it as the description of each item. The cards of related items, the results of "Go to…" and the descriptions that `list` widgets cut on one line give their whole text as a tooltip. A resource whose title is a number or a code (an order, an invoice) should declare a subtitle that says who or what the item is for.

### Patch Changes

- Updated dependencies [fe5da0d]
- Updated dependencies [65b4142]
  - @panneau/ui@5.0.0-alpha.86
  - @panneau/protocol@5.0.0-alpha.86
  - @panneau/intl@5.0.0-alpha.86

## 5.0.0-alpha.85

### Patch Changes

- 57c96fb: MoneyField: the input holds the number only, and a fixed currency shows its symbol next to it, before or after as the locale writes it, so that Backspace at the end erases a digit instead of running into the symbol. NumberInput takes a `prefix`, and in a locale whose decimal separator is `,` (French), the `.` key types it.
- Updated dependencies [bcc612b]
- Updated dependencies [0f2a70e]
- Updated dependencies [f08c2da]
- Updated dependencies [57c96fb]
  - @panneau/ui@5.0.0-alpha.85
  - @panneau/intl@5.0.0-alpha.85
  - @panneau/protocol@5.0.0-alpha.85

## 5.0.0-alpha.84

### Patch Changes

- Updated dependencies [9499e6b]
  - @panneau/ui@5.0.0-alpha.84
  - @panneau/intl@5.0.0-alpha.84
  - @panneau/protocol@5.0.0-alpha.84

## 5.0.0-alpha.83

### Patch Changes

- 6b5058f: Code that loads on first use loads again after a failed load, everywhere: the pages off the path of lists and forms (login, account, dashboards, flows), the calendar layout, the menus and dialogs of lists, the searchable select, the locale tools of forms and the help of the shortcuts. As for the fields in alpha.82, a tab left open across a deploy kept the failure for the life of the page, and "Try again" could do nothing. A page whose code didn't load now says so, with "Try again" and "Reload the page" (`ErrorPage` has the kind `not-loaded`), a field says it couldn't be loaded for a part of it too, and a phone number in a list shows as text when its display doesn't load.
- Updated dependencies [af8749c]
- Updated dependencies [74d2646]
- Updated dependencies [79f622f]
- Updated dependencies [0e25c0b]
- Updated dependencies [6b5058f]
- Updated dependencies [451161f]
- Updated dependencies [0a64893]
- Updated dependencies [c1acf92]
  - @panneau/ui@5.0.0-alpha.83
  - @panneau/intl@5.0.0-alpha.83
  - @panneau/protocol@5.0.0-alpha.83

## 5.0.0-alpha.82

### Patch Changes

- 5469121: A field whose code loads on first use (address, phone, map, link…) can load it again after a failed load. `lazyFieldEntry` kept the failure for good, so the "Try again" of a form could never bring the field back; a failed load is now replaced the next time the field mounts, and throws a `FieldLoadError`. For it, a form says that the field couldn't be loaded, not that it can't be displayed, and offers to reload the page next to "Try again": a page opened before the files of the admin were replaced on the server can only get them by reloading.
- Updated dependencies [683ea20]
- Updated dependencies [5469121]
- Updated dependencies [35b3ac9]
  - @panneau/intl@5.0.0-alpha.82
  - @panneau/ui@5.0.0-alpha.82
  - @panneau/protocol@5.0.0-alpha.82

## 5.0.0-alpha.81

### Patch Changes

- Updated dependencies [f2dd10e]
  - @panneau/ui@5.0.0-alpha.81
  - @panneau/intl@5.0.0-alpha.81
  - @panneau/protocol@5.0.0-alpha.81

## 5.0.0-alpha.80

### Patch Changes

- b40e68d: Read-only fields of every type now look read-only, the same way (decision 0138).
  
  - Dates, date-times, numbers, durations and amounts kept the white box of an editable control when read-only: their box lost its read-only state. They are sunken now, as read-only texts already were.
  - The box of a read-only control also takes the line of a separator, and hovering no longer darkens it. Themes set it with the new `--panneau-input-bg-readonly` and `--panneau-input-border-color-readonly` tokens.
  - A read-only select shows its value at full contrast, without its arrow, instead of the faded look of a disabled one: `Select` takes `isReadOnly`.
  - Read-only checkboxes, switches and radios fade their box, track or circle, and keep their label readable.
- Updated dependencies [b40e68d]
  - @panneau/ui@5.0.0-alpha.80
  - @panneau/intl@5.0.0-alpha.80
  - @panneau/protocol@5.0.0-alpha.80

## 5.0.0-alpha.79

### Patch Changes

- Updated dependencies [09b3809]
  - @panneau/protocol@5.0.0-alpha.79
  - @panneau/intl@5.0.0-alpha.79
  - @panneau/ui@5.0.0-alpha.79

## 5.0.0-alpha.78

### Patch Changes

- 70fa710: Relation fields, relation filters and the cards of related items ask the server only for the fields they show (decision 0136). `createRelationSource()` sends `fields` in its list queries, for its picker and to resolve ids: the resource's `itemTitle`, `itemSubtitle`, image and `itemStatus`. It asks for every field with a `getLabel` option, or for a resource that isn't in the definition. The items it gets with some of their fields go to a new `references` cache, never to `items`, which keeps whole items: a form that opens one of them doesn't show it partial. The app keeps them under the new `queryKeys.itemReference(resource, id)`, under the item's key, and asks again once the item is invalidated.
- @panneau/intl@5.0.0-alpha.78
  - @panneau/protocol@5.0.0-alpha.78
  - @panneau/ui@5.0.0-alpha.78

## 5.0.0-alpha.77

### Patch Changes

- @panneau/intl@5.0.0-alpha.77
  - @panneau/protocol@5.0.0-alpha.77
  - @panneau/ui@5.0.0-alpha.77

## 5.0.0-alpha.76

### Patch Changes

- 4652066: Plainer texts and fewer ornaments in the admin:
  
  - The welcome of the home page follows the time of day, in the browser's time zone: "Good morning, Ada." from 5 to noon, "Good afternoon, Ada." until 6 pm, "Good evening, Ada." until midnight, then "Hello, Ada." (in French, "Bonjour" and "Bonsoir"). It doesn't change while the page stays open. `panneau.app.welcome` takes a new placeholder, `time` (`select`: `morning`, `afternoon`, `evening`, `other`): a project that rewords it can keep `{name}` alone.
  - The home page without widgets lists the resources, each with its icon, title and description, separated by rules, in place of a grid of cards. The links are the same. The `.panneau-pages-resources`, `.panneau-pages-resource`, `.panneau-pages-resource-icon`, `.panneau-pages-resource-title` and `.panneau-pages-resource-text` classes are new.
  - An image of an `image` field has badges only for what stands out. Edits over the library's version, the default, no longer show "Over the library's edits", and a crop no longer shows "Cropped for this use" where the field requires one. Edits over the original file, when the library has its own, show "Without the library's edits" (`panneau.media.image.fromOriginal`, reworded). **Breaking:** the message `panneau.media.image.overLibrary` is removed.
  - What can't be shown says so to the person who edits, and names the missing type in the console, in development: "This page can't be shown.", "This preview can't be shown.", "This part of the page can't be shown." and "This field can't be edited here. Its value is kept." **Breaking:** `panneau.app.missingPage`, `panneau.app.previewMissing`, `panneau.app.missingWidget` and `panneau.fields.missingPlugin` no longer take `component` or `type`.
  - Reworded, in English and French: `panneau.media.picker.stillProcessing` ("Still being processed: you can already use it."), `panneau.editor.html` ("Content that can't be edited here"), `panneau.media.editor.focalIntro` ("Automatic crops keep this point in view:") and `panneau.app.dashboardEmpty` ("This page has nothing to show yet.").
- Updated dependencies [4f63138]
- Updated dependencies [b496ed3]
- Updated dependencies [29cb80f]
- Updated dependencies [3684ae9]
- Updated dependencies [a8e185e]
- Updated dependencies [4652066]
- Updated dependencies [32fbd48]
  - @panneau/intl@5.0.0-alpha.76
  - @panneau/protocol@5.0.0-alpha.76
  - @panneau/ui@5.0.0-alpha.76

## 5.0.0-alpha.75

### Patch Changes

- cc59636: A `number` field takes `settings.grouping: false` to write its value without a thousands separator, in the form and in lists: a year reads `2026`, not `2,026`. The protocol describes it in `NumberSettings`, which `validateDefinition()` checks.
- Updated dependencies [cd22d60]
- Updated dependencies [b6a59fa]
- Updated dependencies [cc59636]
- Updated dependencies [aaf09bd]
  - @panneau/protocol@5.0.0-alpha.75
  - @panneau/intl@5.0.0-alpha.75
  - @panneau/ui@5.0.0-alpha.75

## 5.0.0-alpha.74

### Patch Changes

- 7461e31: A `relation` filter of several items (`multiple`) in the toolbar of a list is one control on one line, as a `select` filter is: its label inside its box (`Editors: Ada Lovelace and Grace Hopper`), as high as the other controls, where it was a fieldset whose legend sat above the picker, two lines high. The picker sums up the chosen items, as a select of several options does, and lists them first among its results, marked "Selected": a press on one removes it. In "More filters" and in forms, nothing changes. `RelationField` takes `inline` for this, with `compact`, and `@panneau/intl` has the new message `panneau.fields.relationSelected`.
- Updated dependencies [7461e31]
  - @panneau/intl@5.0.0-alpha.74
  - @panneau/ui@5.0.0-alpha.74
  - @panneau/protocol@5.0.0-alpha.74

## 5.0.0-alpha.73

### Minor Changes

- 7854a4c: `@panneau/fields` exports `useFieldLocale()` and `useContentLocale()` again, as decision 0108 promises: a localized field type of a plugin with its own locale switch follows the form's language switch with `useFieldLocale(locales)`, and moves it to the locale of an error it reveals (#682).

### Patch Changes

- @panneau/intl@5.0.0-alpha.73
  - @panneau/protocol@5.0.0-alpha.73
  - @panneau/ui@5.0.0-alpha.73

## 5.0.0-alpha.72

### Patch Changes

- Updated dependencies [106f962]
- Updated dependencies [80fdb11]
  - @panneau/protocol@5.0.0-alpha.72
  - @panneau/ui@5.0.0-alpha.72
  - @panneau/intl@5.0.0-alpha.72

## 5.0.0-alpha.71

### Patch Changes

- Updated dependencies [957772b]
  - @panneau/protocol@5.0.0-alpha.71
  - @panneau/intl@5.0.0-alpha.71
  - @panneau/ui@5.0.0-alpha.71

## 5.0.0-alpha.70

### Patch Changes

- 549249c: Wrap the status badges of a chosen item under its title in a narrow card, so that they are never cut and the card's buttons stay inside it
- Updated dependencies [2fbb13f]
  - @panneau/protocol@5.0.0-alpha.70
  - @panneau/intl@5.0.0-alpha.70
  - @panneau/ui@5.0.0-alpha.70

## 5.0.0-alpha.69

### Patch Changes

- Updated dependencies [6674ada]
  - @panneau/ui@5.0.0-alpha.69
  - @panneau/intl@5.0.0-alpha.69
  - @panneau/protocol@5.0.0-alpha.69

## 5.0.0-alpha.68

### Patch Changes

- 3aa090e: Relation pickers and cards show a badge for each status of an item whose `itemStatus` has several values, each in the tone of its option (#659, decision 0126). They showed the first value only, so an item that belonged to two sites read as if it belonged to the first one alone. `RelationReference` keeps `status`, its first state, and gets `statuses` when there are several. `ComboBox` items take `badges`, for several badges in place of `badge`.
- Updated dependencies [22f72fa]
- Updated dependencies [3aa090e]
  - @panneau/protocol@5.0.0-alpha.68
  - @panneau/ui@5.0.0-alpha.68
  - @panneau/intl@5.0.0-alpha.68

## 5.0.0-alpha.67

### Patch Changes

- 1e49394: The card of a selected relation shows the status of its item when the stored reference already has its description. A reference was only completed from the source when it had none of the description, the image and the status of its resource: one stored with its description never got its status or its image. Each of them now counts on its own.
- Updated dependencies [191e0e2]
  - @panneau/ui@5.0.0-alpha.67
  - @panneau/intl@5.0.0-alpha.67
  - @panneau/protocol@5.0.0-alpha.67

## 5.0.0-alpha.66

### Patch Changes

- Updated dependencies [0061cc8]
  - @panneau/ui@5.0.0-alpha.66
  - @panneau/intl@5.0.0-alpha.66
  - @panneau/protocol@5.0.0-alpha.66

## 5.0.0-alpha.65

### Patch Changes

- 5ebc0ae: The results of "Go to…" and the cards of relation fields show the image of items whose `itemImage` names a localized field (an image per locale), as lists already did: the image of the interface's locale in "Go to…", or else of the first locale that has one. The cards of relations, which don't know the locale of the interface, take the first locale that has one.
  
  - `@panneau/protocol`: `getItemImageValue(value, locale?)`, in `@panneau/protocol/runtime`, gives the image of an `itemImage` value to read with `getImageUrl()`: the value itself, or for a localized field the image of the locale, else of the first locale that has one.
  - `@panneau/lists`: `ListView` uses it in place of its own helper.
- Updated dependencies [4b58c09]
- Updated dependencies [5ebc0ae]
  - @panneau/intl@5.0.0-alpha.65
  - @panneau/protocol@5.0.0-alpha.65
  - @panneau/ui@5.0.0-alpha.65

## 5.0.0-alpha.64

### Patch Changes

- Updated dependencies [52a341a]
- Updated dependencies [d7bc15a]
  - @panneau/protocol@5.0.0-alpha.64
  - @panneau/intl@5.0.0-alpha.64
  - @panneau/ui@5.0.0-alpha.64

## 5.0.0-alpha.63

### Patch Changes

- @panneau/intl@5.0.0-alpha.63
  - @panneau/protocol@5.0.0-alpha.63
  - @panneau/ui@5.0.0-alpha.63

## 5.0.0-alpha.62

### Patch Changes

- Updated dependencies [2a4eb8a]
  - @panneau/protocol@5.0.0-alpha.62
  - @panneau/intl@5.0.0-alpha.62
  - @panneau/ui@5.0.0-alpha.62

## 5.0.0-alpha.61

### Patch Changes

- Updated dependencies [26f4a85]
- Updated dependencies [091b2fb]
  - @panneau/ui@5.0.0-alpha.61
  - @panneau/protocol@5.0.0-alpha.61
  - @panneau/intl@5.0.0-alpha.61

## 5.0.0-alpha.60

### Patch Changes

- d96ac37: A file, image or media field is one box (#542). Without a value, its control is one dashed zone, about as tall as the other controls, with its buttons ("Choose media", "Upload a file") and the hint. With a single value, it is the value's card only, which holds the buttons that replace it (choose or upload), edit it and remove it; files dropped anywhere on the field still replace it. With several values, the cards are followed by one compact row to add more. A field that can't upload or pick says that it has no value, as before. `FilePicker` takes `children`, other actions shown before its button, and is about as tall as a control. The class `panneau-media-field-upload` is gone with the row it named.
- 780bada: The help of a field that is one control goes under it, as for a simple control, even when it is drawn in a `Fieldset` (#544): localized fields, relations, files, images and media, links, durations, countries, locations, rich text and a select shown as checkboxes. Groups, repeaters, blocks and addresses keep their help under their label. `Fieldset` takes `descriptionPlacement: 'above' | 'below'` (`above` by default).
- 1b6600d: A multiple relation whose order doesn't matter can say so: with the `sortable: false` setting (`RelationField`'s `sortable={false}`), its cards have no handle and no menu of moves. They keep their link, their "Edit" and their "Remove", and look like those of an ordered relation. Without the setting, a multiple relation reorders, as before.
- 3b75f62: The `itemTitle` of a repeater can name a relation field: the item takes the label of the related item (`->settings(['itemTitle' => 'section'])`). The drop zone of a file or media field has the same space on every side.
- 69fa0b5: The slug of a saved item no longer follows its source: changing the title of a page kept regenerating its slug, and so its URL. A slug follows its source only when it was empty as the field showed (a new item); the button of the field still generates it on demand (#630).
- 8f6592d: In development, the console says when two copies of `@panneau/core` or of `@panneau/fields` are loaded, with their versions: each copy has its own React context, so fields of one copy looked as if their plugin was missing (#629).
- Updated dependencies [02ea02f]
- Updated dependencies [780bada]
- Updated dependencies [dcf2486]
- Updated dependencies [b99fd8e]
- Updated dependencies [c108442]
  - @panneau/ui@5.0.0-alpha.60
  - @panneau/intl@5.0.0-alpha.60
  - @panneau/protocol@5.0.0-alpha.60

## 5.0.0-alpha.59

### Patch Changes

- d5263d8: The title of a block whose `type` isn't one of the `types` of its repeater is no longer read with the `fields` of the repeater: such a block has no fields, in its title as in its body (decision 0122, #557). It only shows in a repeater that has both `types` and `fields`.
- d11e48f: **Breaking:** `getPathSteps()` of `@panneau/protocol/runtime` is the one of the traversal of nested fields (decision 0122, #557). It takes the traversal's options, and the values when they are known: `getPathSteps(fields, path, { locales }, values?)`. It returns one step per segment of the path instead of one per field (`{ kind: 'field', name, field }`, `{ kind: 'locale', locale }`, `{ kind: 'index', index, type? }`, `{ kind: 'part', key }`), and `null` instead of `[]` for a path that names no field. With the values, a block gives the fields of its type; a path into a part of an `address` or of a `link` has steps; an index is no longer optional after a list.
  
  `@panneau/forms` reads the locales to mark on the language switch and whether a form has a localized field through the traversal. Three fixes come with it, in the error summary of a form and in the messages of the rules:
  
  - a field that two block types share is named, and its `min` and `max` worded, by the type of its block, not by the first type that has it. `formatError` of `createForm()` gets the values of the form as a third argument, and the function of `useFormatRuleFailure()` takes them;
  - an error at a part of an `address` or of a `link` is named by its labels (`Venue › Postal code`) instead of its path (`venue.postalCode`);
  - errors are listed in the order of the locales at any depth (`blocks.0.caption.fr` before `blocks.0.caption.en`), not only for a top-level field.
- Updated dependencies [7c8b6c0]
- Updated dependencies [d11e48f]
- Updated dependencies [e47b9ec]
- Updated dependencies [a543922]
  - @panneau/protocol@5.0.0-alpha.59
  - @panneau/intl@5.0.0-alpha.59
  - @panneau/ui@5.0.0-alpha.59

## 5.0.0-alpha.58

### Minor Changes

- 4f86067: **Breaking:** the plumbing that forms and lists share with `@panneau/fields` leaves its public API ([decision 0121](https://github.com/folkloreinc/panneau-js/pull/593)).
  
  - It moves to `@panneau/fields/internal`, one entry point for `@panneau/fields` and every field subpath, for the other `@panneau/*` packages only:
      - from `@panneau/fields`: `RevealContext`, `RevealRegistry`, `createRevealRegistry`, `ContentLocaleContext`, `isWideField`, `summarizeCompound`, `toReferences`, `getFileKind`, `useHold` and `useRejectionMessage`;
      - from the field subpaths: `isAddress` (`/address`), `getSwatchColor` (`/color`), `getCountryFlag` and `isCountryCode` (`/country`), `getBoundDay`, `getDateRangeSettings` and `isDateRangeValue` (`/daterange`), `getDurationUnits` (`/duration`), `isLink` (`/link`), `useLocaleName` (`/localized`), `RegionFlag`, `RegionFlagProps`, `getRegionCountry` and `getRegionName` (`/region`).
  
      They are outside semver and can change in any release.
  
  - `findRule` is no longer exported at all.
  
  The fields, their registry entries, `FieldsProvider`, `getFieldProps()`, `useFormatRuleFailure()` and the documented helpers (`formatAddress()`, `getCountryName()`, `formatDuration()`…) stay public. A project that imported one of the names above can ask for it to be made public again; until then, `FileThumbnail` draws a file's kind, and `RegionField` and `getRegions()` cover the regions.
- 5e480e7: **Breaking:** exports of `@panneau/fields` that no package imports and nothing documents leave its entry points (decision 0121, #613). The fields, their registry entries and the documented helpers stay public.
  
  - `@panneau/fields`: `FileKindIcon`, `MissingFieldEntry`, `extensionOfName`, `kindOfMime`, `isFileValue`, `toFiles`, `getParentPath`, `getRuleNumber`, `useContentLocale`, `useFieldLocale` and `useRevealer`;
  - `/address`: `cleanAddress`, `endsWithRegion`; `/color`: `isHexColor`, `normalizeColor`, `toColorPalette`; `/country`: `COUNTRY_CODES`, `getCountryChoices`, `getLocaleCountry`; `/credits`: `formatCredit`, `getCreditName`, `getCreditRoles`; `/daterange`: `getRangeDays`, `getTimeZones`, `isTimeZone`; `/duration`: `isDurationUnit`, `resolveDurationUnits`, `splitDuration`; `/embed`: `isEmbed`; `/file`: `isFileValue`, `toFiles`; `/link`: `cleanLink`, `getLinkLabel`, `getLinkPage`; `/location`: `LocationMap`, `LocationMapProps`, `OPEN_STREET_MAP_TILES`, `isLocation`; `/money`: `getCurrencyName`, `getMoneyFormatOptions`, `isMoneyValue`, `toMoneyValue`; `/region`: `REGION_COUNTRIES`, `REGION_FLAG_COUNTRIES`, `getRegionFlag`, `loadRegionFlags`, `useRegionFlags`; `/relation`: `useRelationSearch`; `/tel`: `MAX_EXTENSION_LENGTH`, `formatPhoneInput`, `getCallingCode`, `getPhoneCountries`, `joinExtension`, `readExtension`, `readPhone`; `/uppy`: `createUppyUploader`; `/url`: `withScheme`.
  
  A UI primitive component, which stays public, shows one whole value by itself (`FileThumbnail`); `RegionFlag` and `FileKindIcon` are parts of another component's display. A project that needs one of these names can ask for it to be made public again.

### Patch Changes

- de3f3d5: The plumbing of `@panneau/intl` moves to a new `@panneau/intl/internal` entry point (decision 0121): the message descriptors `uiMessages`, `fieldsMessages`, `formsMessages`, `listsMessages`, `actionsMessages`, `appMessages`, `editorMessages` and `mediaMessages`, their types `PanneauMessage` and `PanneauMessageValues`, and `getActionLabel()`. They are internal now, for the `@panneau/*` packages only, and outside semver. `getDefaultMessages()`, which no package imported, leaves the public API.
  
  Message ids stay public API: a project rewords a Panneau message by its id, by spreading its messages after `loadPanneauMessages()` or with `withPanneauMessages()`, not through a descriptor. `en`, `fr`, `panneauMessages`, `getPanneauMessages()`, `withPanneauMessages()`, `loadPanneauMessages()`, `getLoadedPanneauMessages()` and the `MessageCatalog` type don't change. A project that formatted a descriptor of Panneau declares its own message with the same id.
  
  The other packages import the descriptors from `@panneau/intl/internal`.
- Updated dependencies [de3f3d5]
- Updated dependencies [69006fc]
  - @panneau/intl@5.0.0-alpha.58
  - @panneau/ui@5.0.0-alpha.58
  - @panneau/protocol@5.0.0-alpha.58

## 5.0.0-alpha.57

### Patch Changes

- 6ae4e22: A form that creates an item now sets the `default` of the fields inside groups and compound fields, not only of the top-level fields. A localized group keeps its locales as they are. The error summary names a path inside a block by the right field when two block types have a field of the same name. `useUploads()` no longer gives the file itself to `onUploaded` when a file is added before the uploader of its upload source exists: the file waits for the uploader, then uploads.
- @panneau/intl@5.0.0-alpha.57
  - @panneau/protocol@5.0.0-alpha.57
  - @panneau/ui@5.0.0-alpha.57

## 5.0.0-alpha.56

### Patch Changes

- 257945a: A form no longer loses a media still being created, or a file still being uploaded. `form.hold(key)` tells the form that work is pending, and returns the function that releases it: a submit waits for the release, then sends the values as they are; a `reset()` before the release cancels it, and it gives `{ status: 'cancelled' }`. Fields get it as their `hold` prop from the form's binding (`useHold()` holds while a condition is true). `MediaField` holds while it creates a media and `FileField` while it uploads (a paused file counts: `useUploads()` returns `sending` until each file is sent or failed); meanwhile the footer says "Sending a file…" and leaving the page asks for confirmation.
- Updated dependencies [257945a]
  - @panneau/intl@5.0.0-alpha.56
  - @panneau/ui@5.0.0-alpha.56
  - @panneau/protocol@5.0.0-alpha.56

## 5.0.0-alpha.55

### Minor Changes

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

### Patch Changes

- 8fb43dd: Export the types that public signatures use: `JsonObject`, `WidgetLike`, `DashboardsOf` and `SummariesOf` from `@panneau/protocol` (the last three also from `@panneau/protocol/runtime`), `Connection` and `Values` from `@panneau/protocol/mock`, `LineChartSeries` from `@panneau/ui`, `NamedIconLoader` from `@panneau/ui/named-icons`, and `RelationSearchResults` from `@panneau/fields/relation`.
- 86edcae: A field type given to the `components` of a `FieldsProvider` now renders the same inside and outside forms. Forms used to put the built-in entries over those of a parent `FieldsProvider`, so `<FieldsProvider components={{ text: MyText }}>` changed the `text` fields outside forms only. Field entries now resolve in one order everywhere: the `components` of `Form`, then those of the closest `FieldsProvider` and of its parents, then the plugins, then `builtInFields`. A `FieldsProvider` that is given `builtInFields` now replaces the plugins' entries of the same types in forms: pass only your own entries, since `DefinitionField` falls back to the built-in ones.
- 3b7a372: A localized field with `visibleWhen` shows the input of each locale again when its condition holds, at the top of a form as in a group or a block. Each locale's input used to check the condition against the object of the locales, and rendered nothing.
- 2f83888: The server errors of a repeater's items now follow them when items are added, removed, moved or put back: they no longer stay on an index, on another item or on an item that was removed. The form has a new `moveErrors(base, mapping)` method, and the form's binding gives list fields an optional `onMoveItems` callback that `RepeaterField` calls.
- b16ac84: The `required` rule of a localized field can name its locales: `{ "rule": "required", "locales": ["fr"] }`, as laravel-panneau's `requiredLocales()` sends it. The other locales are optional: `checkValues()` doesn't require them, their inputs have no required mark, the language switch doesn't mark them as missing, and an empty one is a translation to add. Without `locales`, every locale is required, as before. New: `getRequiredLocales(rule)` in `@panneau/protocol/runtime`, `isRequired(field, locale)` in `@panneau/fields`, and the `requiredLocales` prop of `LocalizedField`.
- Updated dependencies [701b67c]
- Updated dependencies [8fb43dd]
- Updated dependencies [d4d906c]
- Updated dependencies [62b636f]
- Updated dependencies [665b5b6]
- Updated dependencies [05550b5]
- Updated dependencies [94d89c7]
- Updated dependencies [bcc61ea]
- Updated dependencies [b16ac84]
- Updated dependencies [56fd301]
- Updated dependencies [cb9cfa2]
- Updated dependencies [cb39961]
  - @panneau/protocol@5.0.0-alpha.55
  - @panneau/ui@5.0.0-alpha.55
  - @panneau/intl@5.0.0-alpha.55

## 5.0.0-alpha.54

### Patch Changes

- Updated dependencies [50f8638]
- Updated dependencies [e65232f]
  - @panneau/protocol@5.0.0-alpha.54
  - @panneau/ui@5.0.0-alpha.54
  - @panneau/intl@5.0.0-alpha.54

## 5.0.0-alpha.53

### Patch Changes

- efb2142: Filters that look like the other controls, and actions that show where they fit.
  
  - The filters of a list's toolbar are boxes with the radius, the height and the border of the other controls, not pills. The whole box, label included, is one control: a press on the label opens a select or focuses the input. The clear button is inside the box, at its end, after the value. A switch has no box. `Select` takes `labelInside`, which shows the label in the button, before the value, and keeps it as the accessible name.
  - A searchable select (`ComboBox` with `menuTrigger="focus"`) opens on a press even when its input already has the focus, as after a choice, and selects its text; a press while the list is open places the caret.
  - The actions of a relation card and of an item of a repeater or of blocks are buttons while they fit next to the title, and one "⋯" menu when they don't, measured rather than set at a width (decision 0114). `@panneau/ui` exports `useActionsFit()` for such rows.
- Updated dependencies [efb2142]
  - @panneau/ui@5.0.0-alpha.53
  - @panneau/intl@5.0.0-alpha.53
  - @panneau/protocol@5.0.0-alpha.53

## 5.0.0-alpha.52

### Patch Changes

- fae7983: The location field's map no longer throws when it goes away just after a zoom with the wheel (#503). Leaflet waits 40ms for the wheel to stop before it zooms, and `remove()` left that zoom pending: it then read the panes of the removed map. The map now cancels it before it is removed.
- fb3f8d8: Fields and filters that keep their shape in narrow places.
  
  - The time zone of a date-time and of a range of dates leaves the input (#517): it shows under it, as help text, in short (`UTC−4 · America/Toronto`), with its long name as its tooltip and its description. The input stays on one line, as high as the other controls. `DatePicker` and `DateRangePicker` take a `hint`, shown under the control and describing it.
  - The cards of a relation field give their title the room of the row (#518): "Change" and "Edit" are icon buttons with tooltips, the title keeps a minimum width and shows in full in its tooltip, and a narrow card puts its actions, with its moves, in one "Actions" menu. `@panneau/ui` exports `useReorderMoves()`, the moves of an item of a `ReorderList`, for such a menu.
  - The filter bar of a list keeps a stable layout (#519): its filters are chips with their label inside (`Status: Any`), sized to their content, with their clear button inside. When the search, the filters and the controls of the list don't fit on one line, the search and the controls take the first row and the filters wrap under them. A narrow list doesn't change.
- Updated dependencies [8f02df8]
- Updated dependencies [fb3f8d8]
  - @panneau/intl@5.0.0-alpha.52
  - @panneau/ui@5.0.0-alpha.52
  - @panneau/protocol@5.0.0-alpha.52

## 5.0.0-alpha.51

### Patch Changes

- Updated dependencies [441351f]
  - @panneau/intl@5.0.0-alpha.51
  - @panneau/ui@5.0.0-alpha.51
  - @panneau/protocol@5.0.0-alpha.51

## 5.0.0-alpha.50

### Patch Changes

- 85067b3: Forms on phones (#501). Below 56rem, the sidebar of a form comes before its fields, collapsed to one line that names its panels (`Publication · Files`), with the error badge of its fields; it opens on a revealed field or an error, and has no box of its own, so its fields are as wide as the form's (decision 0075, amended). `AsideLayout` takes `narrow="before"` and `onBeforeChange`, and `Aside` takes `summary`, `summaryEnd`, `isExpanded` and `onExpandedChange`. The switch of a localized field stays on the line of its label: the label wraps first, and "Copy from …" is only its icon in a narrow field. A narrow repeater puts the tools of an item in a menu ("Actions for item 1"), so that its title keeps the room of its header. On a phone, the save bar of the app's form page is fixed at the bottom of the screen, from edge to edge, on the background of the page's card.
- 489d353: Follow-ups of forms on phones (#503). Before a form on a narrow screen, a sidebar whose button names a single panel (`Publication`) no longer repeats the title of that panel, nor collapses it a second time. The legend of a repeater keeps one line: "Expand all" and "Collapse all" are at its end, only an icon in a narrow field (the class `panneau-repeater-field-bar` is gone). What floats in fields (the "+" between two items of a repeater, the toolbar of the rich text editor, the overlay of a file drop zone) stays under the top bar of the app as the page scrolls, and the toolbar of the rich text editor sticks under that bar. The footer of the form in the related item panel goes from edge to edge of the panel, down to its bottom, on its background.
- 687391c: Edit a related item in a panel, without leaving the form (#471, decision 0110): the card of a relation field has "Edit" on the items the user can update, which opens the item's form in the panel over the page that creates related items. Saving updates the item and its card at once, closes the panel and brings the focus back to the card; the form underneath keeps its values and its unsaved changes. In the app's forms, the link of a card opens the item's page in a new tab. `createRelationSource()` takes `editItem` and `linksInNewTab`; `RelationSource` has `edit()`, `canEdit()` and `edited()`; `useRelationReferences()` takes `resolveAll`. New messages: `panneau.fields.edit`, `panneau.fields.editRelation`, `panneau.fields.editRelationFailed`, `panneau.app.itemUpdateForbidden` and `panneau.app.itemGone`, in English and French.
- febe9ba: Fields reorder their items by dragging a handle (#473, decisions 0109 and 0111), with the pointer, touch, or the keyboard, and announce each move:
  
  - Repeaters and blocks: a handle at the start of each item's header. "Move up" and "Move down" stay in the tools. Values, errors, open state and focus follow each item by its key, and "Undo" after a removal still works after a move.
  - Multiple relations: a handle on each card, and a menu of moves ("Move to the start", "Move before…", "Move after…", "Move to the end") before "Remove".
  - Multiple media: a gallery of images reorders as a grid, with the handle and the menu on each image's name; other media reorder as cards. The files of a multiple `file` field reorder too.
  - Read-only and disabled fields have no handle.
  
  `@panneau/ui` adds what they use: `ReorderList` takes `layout="grid"`, lists inside items let the drags of other lists through, `ReorderMenu` is the menu of moves, `TileGroup` reorders its tiles with `onMove` and `itemLabel`, `moveItem()` moves a value of a list, and `isReorderDrag()` lets a drop zone refuse the drags of reorderable items, as the drop zones of files of `@panneau/fields` now do. `@panneau/intl` has the messages of the menu, and `namedItem` for the names of repeater items.
- e310777: The selection as text has its own token (#476, amends decision 0073): `--panneau-selected-strong`, for text and icons of a selection on the page's backgrounds and on `--panneau-selected-subtle`. It defaults to the accent as text (`--panneau-color-accent-strong`), and `checkTheme()` checks it at 4.5:1 on the surface and on `selected-subtle`. The selected ratio of `ImageEditor` reads it instead of the fill `--panneau-selected-bg`, so a light accent or a light selection keeps its label readable.
  
  Two edges of the React Compiler rewrites of #132 behave as before them again (#133): `Select` and `RelationField` use their default placeholder only when `placeholder` is left out, not when it is `null`; and `ListView` ends the pending state of an action even when the toast of its failure throws.
- Updated dependencies [24c9683]
- Updated dependencies [955586a]
- Updated dependencies [85067b3]
- Updated dependencies [489d353]
- Updated dependencies [627a778]
- Updated dependencies [687391c]
- Updated dependencies [febe9ba]
- Updated dependencies [e310777]
  - @panneau/protocol@5.0.0-alpha.50
  - @panneau/ui@5.0.0-alpha.50
  - @panneau/intl@5.0.0-alpha.50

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
- Updated dependencies [da59be7]
- Updated dependencies [8c35edc]
- Updated dependencies [f2c5e9f]
  - @panneau/protocol@5.0.0-alpha.49
  - @panneau/ui@5.0.0-alpha.49
  - @panneau/intl@5.0.0-alpha.49

## 5.0.0-alpha.48

### Patch Changes

- 9298806: "Copy from …" for localized fields, and an optional language switch for a form. An empty language of a localized field can be copied from a filled one, which makes the form dirty like any edit. A form can ask for one language switch above its fields: `form.languageSwitch: true` on a resource in the definition, or `languageSwitch` on `FormView` and `Form`. It sets the language of every localized field at once, says which languages have errors or miss required values, is remembered by the browser for every form with the switch, and moves to the language of an error reached from the summary or after a failed save; a field can still switch on its own until the form's switch changes again. Without the setting, the default, each localized field keeps its own switch only, as before. `@panneau/fields` exports `ContentLocaleContext`, `useContentLocale()` and `useFieldLocale()` (decision 0108).
- 674aeec: Create a related item without leaving the form (decision 0110). In the app, a relation field offers "Create “text”" when the user can create in the related resource: it opens a panel over the page with the whole create form of that resource (its type first, when it has types), with the text as its title. Saving adds the new item to the field, closes the panel and brings the focus back to the field, and the form underneath keeps its unsaved values. Closing the panel with unsaved changes asks first, and ⌘ S saves the panel's form, not the page's. Inside the panel, relation fields don't offer to create, and their cards open in a new tab. `createRelationSource()` takes `createItem`, which creates the item somewhere else (such as that panel) and resolves with it; a source with `linksInNewTab` opens the links of its cards in a new tab; a resource whose types all forbid creation offers no "Create …".
- Updated dependencies [291ac00]
- Updated dependencies [9298806]
- Updated dependencies [54fbe80]
- Updated dependencies [f9ff33d]
- Updated dependencies [2451268]
  - @panneau/intl@5.0.0-alpha.48
  - @panneau/protocol@5.0.0-alpha.48
  - @panneau/ui@5.0.0-alpha.48

## 5.0.0-alpha.47

### Minor Changes

- 060c1e9: Relation fields reach every result, say how many there are, and show where each item stands (#436, decision 0103). The picker loads the next results as its list scrolls to the end, and says "20 of 45 results" when the source counts them: a `RelationSource` can give `searchPage(resource, query, { signal, next })`, which `createRelationSource()` does from the `meta` of the list (page numbers or cursors). A resource can name the field that holds the state of its items with `itemStatus`, a new optional setting of the protocol, usually a `select` with tones: results and cards show its label as a badge in its tone (`RelationReference.status`). The empty single field now takes the width of its column, as its card does, and its list is as wide (#410). `ComboBox` takes a `badge` on its items, `onLoadMore` and `isLoadingMore`, and a `footer`.

### Patch Changes

- 79abfd4: Undo a removal in a field: removing an item of a repeater, a card of a relation or a media of a media field now offers "Undo" in a toast (decision 0063), which puts it back at its place, with its value. Outside a `PanneauRoot`, where there is no toast region, the removal stays immediate. Repeater items now have a stable key, which isn't part of their value: the state of their fields (an editor's history), whether they are expanded and the focus follow them when they move. `@panneau/ui` exports `useUndoToast()`, which offers "Undo" in a toast and is `null` outside a `PanneauRoot`.
- 35b9955: Fields, columns, filters and pages without a `label` show their key made readable instead of the key as written: `published_at` reads "Published at", `author_id` reads "Author", `seo.title` reads "Seo title". The same fallback names fields, list columns, filters and their chips, sort options, the columns menu, the details of an item, the error summary and the conflict dialog of a form, inline editing, the filters of the media picker, and the pages in the navigation and the "Go to…" palette. A label given by the definition is shown as given, an empty one included. `@panneau/protocol/runtime` exports the fallback: `humanizeKey()`, `labelOrKey()` and `getFieldLabel()`.
- b754dda: Media fields take files dropped anywhere on them, their media included, with a visible and announced drop state and the same checks as their button (types, size, one file without `multiple`), and files pasted while the focus is inside them, except in a text input. The search of the media picker, and its text filters, wait for a pause in typing (300 ms), and Enter searches at once. A media uploaded in the picker or the media library now shows first in the library it went to, whatever the sort, until the next search, filter or sort, and once only when the pages that follow have it too. `@panneau/fields` exports `FileDropZone`, the zone that takes these drops and pastes, and `FilePicker` gets `isDroppable`, `false` inside one.
- 3eb376c: Fixes in fields. An invalid `Select` has the red border and focus ring of an invalid text input. The map of a location or an address field no longer zooms when the page scrolls over it: the wheel scrolls the page, with a hint to hold ⌘ (Ctrl elsewhere) or to click the map, which then zooms with the wheel; its buttons, a pinch, a double click and the + and − keys still zoom it. Date-time and date range fields name the time zone they are typed in, in the locale, with its offset on that day (`Eastern Time (UTC−4)`), and lists show ranges in another zone the same way. `DatePicker` takes `end`, content at the end of its control.
- 7e99405: A definition can turn on the shortcuts of a `date` field: `settings.shortcuts` lists `today`, `yesterday`, `tomorrow`, or dates worked out from today or from another date field of the same object (`{ "label": "A year after the start", "from": "starts_on", "years": 1 }`), disabled while that field is empty. A single `select` with more than 10 options, or with `settings.search: true`, is a combo box whose options are filtered as the user types, with the same value; `settings.search: false` keeps the dropdown. The protocol describes both settings (`DateSettings`, `DateShortcut`, `SelectSettings`, `DATE_SHORTCUTS`), and `validateDefinition()` checks them.
- 8ad5274: Rich text: ⌘K (Ctrl+K elsewhere) opens the link dialog on the selection, rather than the app's "Go to…" palette, which still opens outside the editor. The tooltips of the toolbar name the shortcut of their button (⌘B, Ctrl+Shift+8), and buttons have `aria-keyshortcuts`; `RichTextButton` takes a `shortcut`. With a `resource`, a `richtext` field links to items of the site: its link dialog searches them with the relation source, as `page` links of `link` fields do, and still takes a URL (decision 0107). Such a link is `<a href="…" data-page-id="12" data-page-resource="pages">`, and the backend writes the item's URL in `href`. `@panneau/fields/link` exports `PagePicker`. HTML kept as it was written now says what it is ("Embedded video", "Embedded post", "Table", "Image") with its provider and URL, a video of a known provider shows a player drawn in its place, and its element (`figure.media`) is in a tooltip; `HtmlNodeOptions` takes `labels` by `KeptHtmlKind`.
- 4686a26: Repeater and blocks (decision 0109). Each item has "Duplicate", which adds a copy right after it, expanded, with the focus on its header. Between two items, a control that shows on hover and keyboard focus adds an item there, or opens the menu of block types. That menu shows each type's `icon` and its new `description`. A repeater's `settings.itemTitle`, or a block type's `itemTitle`, names the field (`"title"`) or the template (`"{first_name} {last_name}"`) that titles each item; `RepeaterSettings` describes the settings of a repeater, and `validateDefinition()` checks them. The built-in repeater now loads with its first use, as the other heavy field types do: the first page of an app doesn't load it.
- Updated dependencies [2aab034]
- Updated dependencies [79abfd4]
- Updated dependencies [ff56beb]
- Updated dependencies [35b9955]
- Updated dependencies [a55f51b]
- Updated dependencies [ecf96f3]
- Updated dependencies [09cca06]
- Updated dependencies [9e90547]
- Updated dependencies [060c1e9]
- Updated dependencies [b754dda]
- Updated dependencies [3eb376c]
- Updated dependencies [7e99405]
- Updated dependencies [8ad5274]
- Updated dependencies [55eced0]
- Updated dependencies [f8c5d4f]
- Updated dependencies [d256517]
- Updated dependencies [4686a26]
- Updated dependencies [1350d30]
  - @panneau/intl@5.0.0-alpha.47
  - @panneau/ui@5.0.0-alpha.47
  - @panneau/protocol@5.0.0-alpha.47

## 5.0.0-alpha.46

### Patch Changes

- Updated dependencies [f4f816c]
- Updated dependencies [b146a56]
  - @panneau/ui@5.0.0-alpha.46
  - @panneau/intl@5.0.0-alpha.46
  - @panneau/protocol@5.0.0-alpha.46

## 5.0.0-alpha.45

### Minor Changes

- 9dc08d7: Lists ask for the fields they show, and relation fields resolve their ids in one request. `@panneau/lists`: `useListFields()` gives the fields that a `ListView` shows of its items (its columns shown, the title and the image of items, the field of the calendar), and `getListFields()` computes them, for the `fields` of the list query; `undefined` with a column that has `render` or a layout that isn't built in. `@panneau/app`: the list of a resource sends them. `@panneau/fields`: `createRelationSource().resolve()` asks for the ids of every field of a form in one list query on `filter[ids]` (by groups of 100), instead of a `get()` per id, keeps the items in its new `items` option (the item queries of the query client, in the app), and has a new `peek()`, the reference of an item it already has; `useRelationReferences()` no longer keeps a cache of its own, and `RelationListAdapter` no longer has `get()`. `@panneau/data`: lists and items stay fresh for 30 seconds, until a mutation invalidates them. `@panneau/protocol`: `MAX_PER_PAGE` (100), the most items a page has: `perPage`, `perPageOptions` and `calendar.perPage` of a list are at most 100, the mock backend caps `perPage` there and gives the fields of `fields` only, and the conformance checks both (`list.per-page`, `list.fields`, where a backend can also give the values of `itemTitle` and `itemImage`).
- 3117891: Panneau's messages load on first use, in the language the app shows (#346): a minimal app goes from 1600 KB to 1544 KB minified (499 KB to 485 KB gzip). `@panneau/intl`: `loadPanneauMessages(locale)` loads the messages of every package for a locale with an `import()` the first time, and `getLoadedPanneauMessages(locale)` returns them once loaded. `@panneau/ui`: `PanneauRoot` loads them, and renders in English until then, without the English catalog. `@panneau/app`: the app waits for them with the messages of the plugins. `@panneau/fields` and `@panneau/lists`: `locales.fr` of `fieldsPlugin` and `listsPlugin` is a loader. The thumbnails of the embed display, the embed field and the media field load when scrolled to (`loading="lazy"`).
- db712f6: One way to resolve plugin entries (decision 0097).
  
  **Breaking: the ids of the built-in plugins.** `panneau-fields`, `panneau-lists`, `panneau-media` and `panneau-editor` are now `panneau.fields`, `panneau.lists`, `panneau.media` and `panneau.editor`, without aliases. A plugin id is `{vendor}.{name}`. Nothing reads an id but the check that ids are unique, so this only breaks a project that relies on those strings.
  
  **Breaking for types: the props of the definition are unchecked.** The components and panels of form layouts, and pages, get the `props` of the definition as `WithDefinitionProps<…>`. A component that required one of them (`({ label }: { label: string })`) no longer type-checks: declare them optional, beside the props of its kind (`LayoutComponentProps & { label?: string }`).
  
  `@panneau/core`: `PluginKinds` types the entries of each kind, and packages add theirs by declaration merging. `PanneauPlugin` and `PluginRegistry` derive from it, and `definePlugin()` keeps the type of the plugin. `resolveEntry()`, `getEntries()`, `useEntry()` and `useEntries()` read every kind in one order: built-ins, plugins, then the overrides of the component that renders them, with a warning in development when nothing gives an entry (`warnMissingEntry()`). `PageProps` (the id of a page, the definition, the base path and the params) joins `WidgetProps`, which gets the `currency` and the `period` of built-in widgets. `PluginComponent` and `PluginComponentKind` are deprecated.
  
  `@panneau/forms` declares `fields`, `components` and `panels`; `@panneau/lists` `fields`, `displays`, `listLayouts` and the new `filters`, the filter controls of plugins by filter type; `@panneau/actions` `actions`. `@panneau/app`: a plugin can replace a built-in widget type (`stat`), whose data is still checked against the protocol, and the built-in `dashboard` page. `docs/extending.md` describes every kind.
- f8ae53c: The deprecated APIs are removed before the first beta, so that 5.0.0 ships without them. To migrate a project that started on an alpha:
  
  - **Buttons:** `variant="primary"`, `secondary`, `ghost` and `danger` of `Button`, `LinkButton` and `IconButton` are gone, with the `ButtonVariant` type. Run `npx @panneau/codemods@alpha button-variants resources/js` (`--dry` first): it gives each button the `tone` and the `appearance` the alias stood for (`primary` is `tone="accent"`, `ghost` is `appearance="ghost"`, `danger` is `tone="danger"`, `secondary` is the default), and reports what it can't read, such as a `variant` in an object of props. `variant` now only names a variant of the theme.
  - **Tones:** `AlertTone`, `BadgeTone` and `ToastTone` of `@panneau/ui` are gone: use `Tone`.
  - **Messages:** `@panneau/fields/locales`, `@panneau/forms/locales` and `@panneau/ui/locales` are gone: use `en`, `fr` or `withPanneauMessages()` of `@panneau/intl`, which hold the messages of every package.
  - **Pages:** `LinkButton` of `@panneau/app` is gone: use `LinkButton` of `@panneau/ui`, with `tone="accent"` and an icon component (`icon={Plus}`). `back` of `PageHeader` is gone: use `parents={[back]}`.
  
  `@panneau/codemods` has the `button-variants` codemod (`panneau-codemods button-variants <paths>`, or `runCodemods({ codemod: 'button-variants' })`). Inside the packages, every button takes a `tone` and an `appearance`, and a lint rule forbids the aliases.
- 323fdeb: Less JavaScript to load before the first page (#346): a minimal app goes from 2082 KB to 1600 KB minified (609 KB to 499 KB gzip). `@panneau/app`: the auth pages and the account page load on first use, with the skeleton of their shape until then, and the README's setup adds `@react-aria/optimize-locales-plugin` to the Vite config, to keep React Aria's strings to the app's languages. `@panneau/fields`: the entries of `builtInFields` with heavy code (`tel` and the metadata of phone numbers, `location`, `address`, `link`, `embed`, `file`, `country`, `region`, `color`, `json`, `daterange`, `duration`, `money`) load on first use, with the skeleton of the field until then; `lazyFieldEntry()` does the same for the types of plugins. `@panneau/lists`: the `tel` display loads with the first number shown, which shows as it is until then.

### Patch Changes

- 003b237: Relation fields search their source only once their picker is about to be used: when the field gets the focus, when the pointer comes over it, or when the picker opens. A form with many relation fields no longer sends a search for each one as it opens. `useRelationSearch()` searches the empty query at once, debounces typed ones, and isn't loading while it isn't enabled.
- 44ba63b: One copy of the shared helpers. A protocol-relative link (`//example.com`) opens in a new tab from a row and from the header of an item, as it does from the editor: every package decides with `isExternalUrl()` of `@panneau/protocol/runtime`. `@panneau/lists`: `ActionButton` is public, and takes `inHeader` (the color of the action, outlined, with the icon of an external link), which the actions of an item in `@panneau/app` now use. `getActionHref()` is no longer public: use `fillActionUrl()` of `@panneau/core`. `@panneau/ui`: `cx()` is public, the one `cx` of every package. `@panneau/core`: `ruleMessages` holds the English messages of the rules by the keys of `@panneau/intl` (`panneau.forms.rule.<key>`), `crop` included, and `formatRuleFailure()` uses them: numbers are formatted (`1,200`) and lists take a serial comma (`YouTube, Vimeo, or Spotify`). `@panneau/media`: the picker's own `formatDuration` is now `formatPlaybackTime`, apart from `formatDuration()` of `@panneau/fields/duration`.
- Updated dependencies [0bbbeea]
- Updated dependencies [b4d79ec]
- Updated dependencies [e0865af]
- Updated dependencies [9dc08d7]
- Updated dependencies [3117891]
- Updated dependencies [5fcdf58]
- Updated dependencies [9e17345]
- Updated dependencies [f8ae53c]
- Updated dependencies [44ba63b]
- Updated dependencies [0f82abf]
  - @panneau/protocol@5.0.0-alpha.45
  - @panneau/ui@5.0.0-alpha.45
  - @panneau/intl@5.0.0-alpha.45

## 5.0.0-alpha.44

### Minor Changes

- 70ac183: Rows that show one thing are drawn with `Tile` and `TileGroup` (decision 0092): the chosen items of a relation field, the items of the dashboard's list widgets, the passkeys of the account page, and the chosen files of a media field. A row with a link is a link as a whole. Their own stable classes are removed: `.panneau-relation-field-card`, `-card-actions`, `-card-description`, `-card-label`, `-card-text`, `-cards`, `-link` and `-option-thumbnail`; `.panneau-dashboard-item`, `-item-description` and `-item-text`; `.panneau-pages-passkey`, `-passkey-name` and `-passkeys`; `.panneau-media-field-item` and `-thumbnail`. Restyle them with the tile's tokens and its `.panneau-tile` and `.panneau-tile-group` classes.

### Patch Changes

- Updated dependencies [333cb75]
- Updated dependencies [07c2ed8]
  - @panneau/ui@5.0.0-alpha.44
  - @panneau/intl@5.0.0-alpha.44
  - @panneau/protocol@5.0.0-alpha.44

## 5.0.0-alpha.43

### Patch Changes

- Updated dependencies [2136caf]
  - @panneau/protocol@5.0.0-alpha.43
  - @panneau/ui@5.0.0-alpha.43
  - @panneau/intl@5.0.0-alpha.43

## 5.0.0-alpha.42

### Minor Changes

- 019247e: Date shortcuts. `DateField` (and `DatePicker`) take `shortcuts`: small buttons under the control that fill it with a date, such as today, yesterday, or a date the app works out from other values of the form (a year after the start). Each shortcut has a `label` and a `value` (an ISO date for `DateField`, a `DateValue` for `DatePicker`); a `null` value disables its button, for a date that can't be worked out yet. The buttons are a group named "Shortcuts" (`panneau.ui.dateShortcuts`, in English and French), and are disabled with the field.
- 66a1a2a: Scales. `RadioGroup` takes `appearance="scale"`: its options as joined buttons of the same width in one row, the selected one filled, with `startLabel` and `endLabel` under the first and the last option ("Not at all", "Very"), which assistive technologies read with these options. `NumberField` takes `widget="scale"` (setting `widget` of the `number` type): every number from `min` to `max` (1 to 5 by default, by `step`) as such a scale, with `minLabel` and `maxLabel` (settings too), for a rating; a value is `null` until a button is picked. Beyond 11 buttons, it stays a field to type the number in. New tokens: `radio-scale-bg`, `radio-scale-border-color`, `radio-scale-selected-bg` and `radio-scale-selected-text`.

### Patch Changes

- Updated dependencies [019247e]
- Updated dependencies [66a1a2a]
  - @panneau/ui@5.0.0-alpha.42
  - @panneau/intl@5.0.0-alpha.42
  - @panneau/protocol@5.0.0-alpha.42

## 5.0.0-alpha.41

### Patch Changes

- @panneau/intl@5.0.0-alpha.41
  - @panneau/protocol@5.0.0-alpha.41
  - @panneau/ui@5.0.0-alpha.41

## 5.0.0-alpha.40

### Patch Changes

- Updated dependencies [0511341]
  - @panneau/protocol@5.0.0-alpha.40
  - @panneau/ui@5.0.0-alpha.40
  - @panneau/intl@5.0.0-alpha.40

## 5.0.0-alpha.39

### Patch Changes

- @panneau/intl@5.0.0-alpha.39
  - @panneau/protocol@5.0.0-alpha.39
  - @panneau/ui@5.0.0-alpha.39

## 5.0.0-alpha.38

### Patch Changes

- Updated dependencies [6c3dd8d]
  - @panneau/protocol@5.0.0-alpha.38
  - @panneau/ui@5.0.0-alpha.38
  - @panneau/intl@5.0.0-alpha.38

## 5.0.0-alpha.37

### Patch Changes

- Updated dependencies [0d49d7d]
- Updated dependencies [757b4fb]
- Updated dependencies [ddb93fe]
- Updated dependencies [94074cc]
- Updated dependencies [7d7408d]
- Updated dependencies [a339007]
  - @panneau/protocol@5.0.0-alpha.37
  - @panneau/intl@5.0.0-alpha.37
  - @panneau/ui@5.0.0-alpha.37

## 5.0.0-alpha.36

### Patch Changes

- Updated dependencies [c2b7df7]
- Updated dependencies [6441b21]
  - @panneau/protocol@5.0.0-alpha.36
  - @panneau/intl@5.0.0-alpha.36
  - @panneau/ui@5.0.0-alpha.36

## 5.0.0-alpha.35

### Patch Changes

- 1ecdaa8: Add the motion tokens `--panneau-duration-slow`, `--panneau-ease-out` and `--panneau-ease-in`, used by every component in place of easings written by hand. An item that leaves a list (deleted, or out of its filters) now fades out at its place before it goes, in the table, the cards and the gallery (`isLeaving` in the props of a layout).
- Updated dependencies [60b8651]
- Updated dependencies [1ecdaa8]
  - @panneau/ui@5.0.0-alpha.35
  - @panneau/intl@5.0.0-alpha.35
  - @panneau/protocol@5.0.0-alpha.35

## 5.0.0-alpha.34

### Patch Changes

- @panneau/intl@5.0.0-alpha.34
  - @panneau/protocol@5.0.0-alpha.34
  - @panneau/ui@5.0.0-alpha.34

## 5.0.0-alpha.33

### Patch Changes

- Updated dependencies [16fd93b]
  - @panneau/protocol@5.0.0-alpha.33
  - @panneau/ui@5.0.0-alpha.33
  - @panneau/intl@5.0.0-alpha.33

## 5.0.0-alpha.32

### Patch Changes

- Updated dependencies [5de54d2]
  - @panneau/protocol@5.0.0-alpha.32
  - @panneau/ui@5.0.0-alpha.32
  - @panneau/intl@5.0.0-alpha.32

## 5.0.0-alpha.31

### Patch Changes

- Updated dependencies [3044946]
  - @panneau/ui@5.0.0-alpha.31
  - @panneau/intl@5.0.0-alpha.31
  - @panneau/protocol@5.0.0-alpha.31

## 5.0.0-alpha.30

### Patch Changes

- Updated dependencies [8d18be8]
  - @panneau/ui@5.0.0-alpha.30
  - @panneau/intl@5.0.0-alpha.30
  - @panneau/protocol@5.0.0-alpha.30

## 5.0.0-alpha.29

### Patch Changes

- 179efeb: Themes can set selections apart from the accent, and style focus rings and filled buttons (decision 0073). New component tokens: `--panneau-selected-bg`, `--panneau-selected-text` and `--panneau-selected-subtle`, read by checkboxes, radios, switches, the slider, tabs, calendars, selected rows, cards and media, and the rich text toolbar (they default to the accent, so nothing changes without them); `--panneau-input-border-color-focus`, `--panneau-input-focus-ring` and `--panneau-input-focus-ring-invalid`; `--panneau-button-solid-border-color` and `--panneau-button-pressed-scale`; `--panneau-field-required-color`; `--panneau-switch-track-border-color`; `--panneau-segmented-control-segment-color-hover` and `-segment-bg-hover`, so a hovered segment no longer takes the text color of the selected one. `checkTheme()` checks translucent colors over what is under them, explicit tone values that refer to the palette, and the selection against the surface. The active formats of the rich text toolbar are visible again, and the links of the login page use the link color.
- Updated dependencies [b9c9189]
- Updated dependencies [d417492]
- Updated dependencies [51599d6]
- Updated dependencies [44a0ede]
- Updated dependencies [ef36326]
- Updated dependencies [179efeb]
- Updated dependencies [d6800eb]
- Updated dependencies [e3465c2]
  - @panneau/ui@5.0.0-alpha.29
  - @panneau/intl@5.0.0-alpha.29
  - @panneau/protocol@5.0.0-alpha.29

## 5.0.0-alpha.28

### Patch Changes

- Updated dependencies [041732f]
  - @panneau/protocol@5.0.0-alpha.28
  - @panneau/ui@5.0.0-alpha.28
  - @panneau/intl@5.0.0-alpha.28

## 5.0.0-alpha.27

### Patch Changes

- cac1376: The file field shows each file as a card: the thumbnail of an image (or its `thumbnailUrl`, such as the poster of a video), the icon of its type for other files, and its name, type and size. An image just chosen shows before it is saved. Stored files can give a `thumbnailUrl`. The gallery and table thumbnails of lists, and the media picker, show the icon of a file's type (a PDF without a preview), never a broken image. `FileThumbnail`, `getFileKind()` and `kindOfMime()` are exported from `@panneau/fields`.
- Updated dependencies [cac1376]
  - @panneau/protocol@5.0.0-alpha.27
  - @panneau/ui@5.0.0-alpha.27
  - @panneau/intl@5.0.0-alpha.27

## 5.0.0-alpha.26

### Patch Changes

- Updated dependencies [8461e06]
- Updated dependencies [e322361]
- Updated dependencies [d44397d]
  - @panneau/intl@5.0.0-alpha.26
  - @panneau/protocol@5.0.0-alpha.26
  - @panneau/ui@5.0.0-alpha.26

## 5.0.0-alpha.25

### Patch Changes

- f316d86: The address field checks its postal code for Canada and the United States, the countries whose format the `postalCode` rule knows, once the code loses focus and then as it is typed: "Enter a postal code like H2X 1Y4." or "Enter a ZIP code like 12345.", in English and French. It no longer waits for the form to say so. The form's errors, once shown, replace that check.
- f316d86: An embed can say how long its video or sound lasts: `duration`, in seconds, when its provider gives it (Vimeo's oEmbed does). The preview of the embed field shows it over the thumbnail, as players do (`2:14`), or after the provider without a thumbnail, and has a button that opens the embed in a new window ("Open in a new window", in English and French) instead of being a link as a whole.
- 516f777: The slug field shows its URL prefix as the muted start of the address, running into the slug (`example.com/fr/ete-a-montreal`), instead of a grey addon with a divider. A click on the prefix puts the caret at the start of the slug.
- Updated dependencies [f316d86]
- Updated dependencies [f316d86]
- Updated dependencies [f316d86]
- Updated dependencies [f316d86]
- Updated dependencies [f316d86]
- Updated dependencies [f316d86]
  - @panneau/intl@5.0.0-alpha.25
  - @panneau/protocol@5.0.0-alpha.25
  - @panneau/ui@5.0.0-alpha.25

## 5.0.0-alpha.24

### Patch Changes

- @panneau/intl@5.0.0-alpha.24
  - @panneau/protocol@5.0.0-alpha.24
  - @panneau/ui@5.0.0-alpha.24

## 5.0.0-alpha.23

### Minor Changes

- c310e38: Lighter forms (decision 0068):
  
  - **Repeater items collapse under their title.** Each item's header is a button (`aria-expanded`) with its number, its title and, while collapsed, its first text. Items the list had when it showed start collapsed, an added item starts expanded, and the state of each item follows it as items move. "Expand all" and "Collapse all" open or close every item. An item that gets an error expands by itself, and its header says it has errors. `RepeaterField` takes `collapsible` (`false` keeps every item expanded, as the `collapsible: false` setting of the `repeater` type does) and `invalidPaths`, which the `repeater` entry and compound fields pass from the form.
  - **A slug is a permalink.** The start of its URL is an addon in front of the input, without its scheme, cut at its start when it is long, and it stays while the slug is typed. The URL of the page is an icon link that opens it in a new window, in place of the URL under the input. A slug that doesn't apply (the home page) says that its address can't be changed.

### Patch Changes

- Updated dependencies [c310e38]
  - @panneau/intl@5.0.0-alpha.23
  - @panneau/ui@5.0.0-alpha.23
  - @panneau/protocol@5.0.0-alpha.23

## 5.0.0-alpha.22

### Minor Changes

- d8a77d0: Relation fields show their items as cards (decision 0067): the item's image, or its resource's icon, its label, linked to the item, its description, and buttons to change or remove it. "Change" opens the picker in place of the card, Escape or "Cancel" keeps the item, and the focus stays where the user was. Several items are a list of cards above the picker. `compact` keeps the former look (the item as the text of its picker, several items as chips): list filters use it.
  
  - `@panneau/fields`: `RelationReference` has an optional `description` and `imageUrl`, and `RelationSource` optional `describe(resource)` and `getItemHref(resource, id)`. References without the image or the description that the items of their resource have get them from `resolve()`. `createRelationSource()` fills them from the `itemSubtitle` and `itemImage` of the definition, and takes `getItemHref`. The options of the picker show the image and the description.
  - `@panneau/protocol`: `getImageUrl()` moves from `@panneau/lists` to `@panneau/protocol/runtime`. `@panneau/lists` still exports it.
  - `@panneau/app`: the cards of a form link to their items.
  - `@panneau/intl`: "Change", "Change {item}" and "Cancel" of relation fields, in English and French.

### Patch Changes

- Updated dependencies [d8a77d0]
- Updated dependencies [d8a77d0]
  - @panneau/ui@5.0.0-alpha.22
  - @panneau/intl@5.0.0-alpha.22
  - @panneau/protocol@5.0.0-alpha.22

## 5.0.0-alpha.21

### Patch Changes

- Updated dependencies [2a87620]
  - @panneau/ui@5.0.0-alpha.21
  - @panneau/intl@5.0.0-alpha.21
  - @panneau/protocol@5.0.0-alpha.21

## 5.0.0-alpha.20

### Patch Changes

- @panneau/intl@5.0.0-alpha.20
  - @panneau/protocol@5.0.0-alpha.20
  - @panneau/ui@5.0.0-alpha.20

## 5.0.0-alpha.19

### Minor Changes

- b547a0a: Compound fields: field types of plugins made of sub-fields (decision 0065):
  
  - `@panneau/protocol`: a type that isn't built in and has `fields` is a compound field. Its value is an object of them, or a list of objects with `multiple`, and `checkValues()` checks it as a `group` or a `repeater`. `getNestedShape()`, `isCompoundField()` and `isBuiltInFieldType()` in `@panneau/protocol/runtime`. In the JSON Schema, the OpenAPI spec and `docs/protocol.md`.
  - `@panneau/fields`: a compound field without its plugin renders as a group, or as a repeater with `multiple`. `defineCompoundField({ layout, summarize })` makes the entry of a compound type; `summarizeCompound()` and `restParts()` help with it. `GroupField` and `RepeaterField` take `renderFields`, and `RepeaterField` takes `itemTitle`. Two optional plugins: `credits` (`@panneau/fields/credits`: a person or a name, their roles, featured) and `sessions` (`@panneau/fields/sessions`: dates and a venue).
  - `@panneau/forms`: errors, paths and counts of compound fields follow their shape. A `component` node of a layout gets its rendered `children` and the `fields` of the form (`LayoutComponentProps`), and renders its children without its plugin. The `publication` component (`@panneau/forms/publication`) frames the publication fields under the state of the item: published, scheduled or not, or the label and tone of its status.
  - `@panneau/core`: compound fields aren't default columns of a list.
  - `@panneau/lists`: a column of a compound field without a display of its own shows the summaries of its plugin.
  - `@panneau/intl`: the messages of the `publication` component, in English and French.

### Patch Changes

- Updated dependencies [b547a0a]
- Updated dependencies [f07ce4c]
  - @panneau/protocol@5.0.0-alpha.19
  - @panneau/intl@5.0.0-alpha.19
  - @panneau/ui@5.0.0-alpha.19

## 5.0.0-alpha.18

### Patch Changes

- Updated dependencies [b200640]
- Updated dependencies [93223bd]
- Updated dependencies [19d0892]
- Updated dependencies [11bcf36]
- Updated dependencies [aae4bf7]
- Updated dependencies [d46a16d]
  - @panneau/protocol@5.0.0-alpha.18
  - @panneau/ui@5.0.0-alpha.18
  - @panneau/intl@5.0.0-alpha.18

## 5.0.0-alpha.17

### Minor Changes

- 2a1f32d: Flags of regions ([decision 0059](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0059-flags-of-regions.md)).
  
  - **The provinces and territories of Canada and the states, district and territories of the United States have their flags**, as countries do: small images from Wikimedia Commons, which load the first time a region of their country shows. The regions of other countries have none.
  - `@panneau/fields`: `RegionField` shows the flag of the selected region and of each option. `@panneau/fields/region` exports `RegionFlag`, `useRegionFlags()`, `loadRegionFlags()`, `getRegionFlag()` and `REGION_FLAG_COUNTRIES`.
  - `@panneau/lists`: the `region` display shows the flag before the name of the region.
  - The flags are data URLs: a Content Security Policy needs `img-src data:`.

### Patch Changes

- @panneau/intl@5.0.0-alpha.17
  - @panneau/protocol@5.0.0-alpha.17
  - @panneau/ui@5.0.0-alpha.17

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

### Patch Changes

- f41f26f: A `url` field keeps the focus when the link to open the URL appears as it is typed: a `TextInput` whose `prefix` or `suffix` is `null` keeps its input in the same control.
- Updated dependencies [f41f26f]
- Updated dependencies [9278b2c]
- Updated dependencies [8281dc0]
- Updated dependencies [cd47332]
- Updated dependencies [3522797]
- Updated dependencies [f41f26f]
  - @panneau/protocol@5.0.0-alpha.16
  - @panneau/intl@5.0.0-alpha.16
  - @panneau/ui@5.0.0-alpha.16

## 5.0.0-alpha.15

### Patch Changes

- Updated dependencies [658b3d3]
- Updated dependencies [97456b6]
- Updated dependencies [d85d11a]
- Updated dependencies [b05ef33]
- Updated dependencies [acdc6e2]
  - @panneau/protocol@5.0.0-alpha.15
  - @panneau/intl@5.0.0-alpha.15
  - @panneau/ui@5.0.0-alpha.15

## 5.0.0-alpha.14

### Patch Changes

- Updated dependencies [4f141f9]
- Updated dependencies [4f141f9]
  - @panneau/ui@5.0.0-alpha.14
  - @panneau/intl@5.0.0-alpha.14
  - @panneau/protocol@5.0.0-alpha.14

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
- Updated dependencies [f3036ed]
- Updated dependencies [b07c7ab]
- Updated dependencies [7a5a38e]
- Updated dependencies [1e19478]
- Updated dependencies [24c4fa6]
- Updated dependencies [47b7556]
- Updated dependencies [5002faa]
- Updated dependencies [bdd0a17]
  - @panneau/protocol@5.0.0-alpha.13
  - @panneau/intl@5.0.0-alpha.13
  - @panneau/ui@5.0.0-alpha.13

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
  - @panneau/ui@5.0.0-alpha.12
  - @panneau/intl@5.0.0-alpha.12
  - @panneau/protocol@5.0.0-alpha.12

## 5.0.0-alpha.11

### Patch Changes

- Updated dependencies [84bab2b]
  - @panneau/ui@5.0.0-alpha.11
  - @panneau/intl@5.0.0-alpha.11
  - @panneau/protocol@5.0.0-alpha.11

## 5.0.0-alpha.10

### Patch Changes

- 2fcd438: A chosen file counts as filled, and rules can be limited to the create or update mode of a form.
  
  - `@panneau/protocol`: `isFilled()` counts a file chosen in the browser (`File`, `Blob`) as filled, and other collections by their `length` or `size` (an empty `FileList`, `Map` or `Set` isn't filled), so a required `file` field saves without direct uploads, its file sent in `multipart/form-data` (#163). `accept` and `maxSize` read the type and size of such a file. A portable rule takes `"mode": "create"` or `"mode": "update"`, to apply in that mode only: a password required to create a user, optional to edit one (#164). `checkValues()` applies it in the mode of its options, and `checkRules()` takes the mode as a fourth argument; without a mode, such a rule is skipped. The conformance kit checks that a backend doesn't apply a `required` limited to `create` to updates.
  - `@panneau/core`: `resolveFields()` and `resolveForm()` with a mode keep the rules of that mode, without their `mode`, in nested fields too, and drop those of the other. A form has a `mode` (`form.mode`): its `mode` option, or `update` with a version and `create` without. Two different files are no longer equal for `isEqual()`, so choosing another file is a change.
  - `@panneau/fields`: the required mark and the other rules read by fields (`findRule()`, `isRequired()`) ignore a rule limited to a mode until the form resolves it.
  - `@panneau/forms`: `Form` infers its mode as `useForm()` does when it has no `mode` prop, and `FormView` resolves its fields in the mode of its form, so the required mark matches the rules checked on save. In `create` mode, both leave out `updateOnly` fields, as the checks already did.
- Updated dependencies [810fc90]
- Updated dependencies [2fcd438]
- Updated dependencies [68f5322]
  - @panneau/protocol@5.0.0-alpha.10
  - @panneau/intl@5.0.0-alpha.10
  - @panneau/ui@5.0.0-alpha.10

## 5.0.0-alpha.9

### Minor Changes

- ca1aa46: Secret text fields, and options with a tone.
  
  - `text` fields with `"settings": { "secret": true }` hold a secret, such as an access key: the field types it in a password input, with a button that shows it, and keeps the browser from filling it in (`autocomplete="new-password"`). Lists and item details show it as dots. `TextField` takes `secret`.
  - The options of `select` fields take a `tone` (`{ "value": "failed", "label": "Failed", "tone": "danger" }`): a built-in tone or one of the theme. The `select` display of lists and item details shows each option as a badge in its tone.

### Patch Changes

- Updated dependencies [a49284e]
- Updated dependencies [30f227f]
- Updated dependencies [33a2779]
- Updated dependencies [2a6cf2a]
- Updated dependencies [ca1aa46]
  - @panneau/ui@5.0.0-alpha.9
  - @panneau/protocol@5.0.0-alpha.9
  - @panneau/intl@5.0.0-alpha.9

## 5.0.0-alpha.8

### Patch Changes

- 83c82d4: The declaration files work in TypeScript projects on `"module": "NodeNext"`. Their relative specifiers now name their file (`./schemas/index.js`, `./rest.js`), so the types that an entry point re-exports, such as `Definition` of `@panneau/protocol`, are no longer missing under Node's resolution, and the CSS Modules that some declarations imported are declared in place. Nothing changes for projects on the `Bundler` resolution.
- Updated dependencies [6e76c06]
- Updated dependencies [83c82d4]
- Updated dependencies [477d974]
  - @panneau/ui@5.0.0-alpha.8
  - @panneau/intl@5.0.0-alpha.8
  - @panneau/protocol@5.0.0-alpha.8

## 5.0.0-alpha.7

### Patch Changes

- 9c6c087: Every component is memoized by the React Compiler again. The packages were built with Babel 8, on which React Compiler 1.0 skips any component with a default value in its props (`Fieldset`, `Text`, `TextInput` and most others), so they shipped without memoization. The build is back on Babel 7, and the components the compiler still skipped (`Panneau`, `FormView`, `ListView`, `Select`, the file, location, embed, slug and relation fields, `MediaField`, `MediaPicker` and `ImageEditor`) are rewritten so that it compiles them. Nothing changes in their behavior.
- 060e0de: Add `@panneau/editor` (#128, decision 0007): the `richtext` field, on TipTap 3, which stores HTML. `editorPlugin` provides the field type; `createEditorPlugin({ extensions, buttons })` adds the TipTap extensions of a project (an inline logo) and the toolbar buttons that insert them.
  
  - The definition sets the toolbar, the heading levels, block styles (a named class on an element: `<p class="big">`) and which links open in a new tab, in `settings`. `@panneau/protocol` describes them with `RichTextSettings` and `RichTextStyle`, and `validateDefinition()` checks them.
  - HTML written by CKEditor 4 and 5 loads as it was written, and the field gives nothing back until the text is edited. Once edited, it renders the same: the field keeps every heading level, the attributes and classes of blocks and marks, `<b>` and `<i>`, bare list items, and the HTML it doesn't edit (media embeds, iframes, tables, social posts), shown in the editor without rendering it.
  - Nothing that would run a script reaches the admin (decision 0035): HTML the field doesn't edit is shown inert, and the elements it renders lose their event handlers and `javascript:` URLs.
  - Pasted content brings its text, structure, links and marks, not the styles and wrappers of its page (Google Docs, web pages); only content copied from a rich text field of the same page pastes in full.
  - `normalizeRichText()` gives the HTML the field would save for existing content, to check it before a migration.
  - `@panneau/intl` has the messages of the editor, in English and French (`editorMessages`).
- Updated dependencies [9c6c087]
- Updated dependencies [060e0de]
- Updated dependencies [fb534de]
- Updated dependencies [fb534de]
  - @panneau/ui@5.0.0-alpha.7
  - @panneau/protocol@5.0.0-alpha.7
  - @panneau/intl@5.0.0-alpha.7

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

### Patch Changes

- Updated dependencies [75a6496]
- Updated dependencies [48676ff]
- Updated dependencies [75a6496]
- Updated dependencies [4e453d2]
- Updated dependencies [75a6496]
  - @panneau/protocol@5.0.0-alpha.6
  - @panneau/intl@5.0.0-alpha.6
  - @panneau/ui@5.0.0-alpha.6

## 5.0.0-alpha.5

### Minor Changes

- 88a3d09: Fields check their value with the backend, and the slug field does what sites' `PageSlug` did (decision 0032). A field with `check: true` sends `POST /resources/{resource}/fields/{field}/check` as it is typed (`FieldCheckRequest`), and the backend answers whether the value is available, a free suggestion, the URL's `prefix` and `url`, and `disabled` for an item the field doesn't apply to (`FieldCheckResponse`). The mock backend answers it, and the conformance kit checks it (`fields.check`). `DataAdapter.checkField?()` sends it; `createFieldCheckSource(adapter, resource, id)` gives the fields context its `checkSource`, which `FormView` takes too. The `slug` field follows its source in its own locale, or in the default one, shows the backend's URL, and offers the suggestion when the slug is taken. Field entries get the `locale` of the value they edit.

### Patch Changes

- 8372b27: A `media` field can allow several libraries (decision 0027). Its `resource` takes a list of library ids, and without one it allows every library of the definition, instead of being an error when there are several. `MediaReference` gets `resource`, its library: ids are unique only within their library, so a field that allows several needs it in requests, and the mock backend refuses a media without it. `getMediaLibraries(definition, field)` (in `@panneau/protocol/runtime`) gives the libraries a field allows. `lintDefinition()` checks each listed id, and that a `relation` field names one resource. `getLibrary()` of `@panneau/media` takes a list too, and gives the first library: the field uploads to it, the references it makes carry their library, and it reads each media in its own library. The `relation` field ignores a list in `resource`.
- Updated dependencies [bdb1173]
- Updated dependencies [88a3d09]
- Updated dependencies [b86f35e]
- Updated dependencies [eadfc08]
- Updated dependencies [f2c79b5]
- Updated dependencies [81ec6b2]
- Updated dependencies [6d1f1d8]
- Updated dependencies [6d1f1d8]
- Updated dependencies [8372b27]
- Updated dependencies [199a687]
- Updated dependencies [fb33783]
- Updated dependencies [5779047]
- Updated dependencies [5b9aa44]
- Updated dependencies [5b2f3ce]
  - @panneau/intl@5.0.0-alpha.5
  - @panneau/protocol@5.0.0-alpha.5
  - @panneau/ui@5.0.0-alpha.5

## 5.0.0-alpha.4

### Minor Changes

- 3974fb5: The `file` field and uploads to storage (decision 0025). `FileField` (`@panneau/fields/file`, built in as the `file` type) holds files that belong to an item: stored files (`{ name, url, mime, size }`), uploads (`{ upload, name, mime, size }`) or the files themselves, single or a list with `multiple`, with remove and replace, and `accept` and `maxSize` checked before sending. Fields upload through an `UploadSource`, given to `FieldsProvider` as `uploadSource` like the relation source; without one, values hold the files themselves. The upload core is exported for other fields: `useUploads()`, `UploadList` (progress, pause, resume, cancel, retry), `FilePicker` (button and drop zone), `formatSize()`, `matchesMime()`, `getAccept()`, `getMaxSize()`. `@panneau/fields/uppy` adds `createUppyUploadSource()`, on Uppy 6 with the backend's signatures: `@uppy/core` and `@uppy/aws-s3` 6.3 are optional peer dependencies, only for that entry point. `react-aria-components` is now a peer dependency.

### Patch Changes

- Updated dependencies [b9852a0]
- Updated dependencies [ecc77a6]
- Updated dependencies [db1f253]
- Updated dependencies [3974fb5]
  - @panneau/protocol@5.0.0-alpha.4
  - @panneau/intl@5.0.0-alpha.4
  - @panneau/ui@5.0.0-alpha.4

## 5.0.0-alpha.3

### Patch Changes

- Updated dependencies [3af252d]
- Updated dependencies [5a2ae0c]
- Updated dependencies [4ad084e]
- Updated dependencies [2b657fd]
  - @panneau/protocol@5.0.0-alpha.3
  - @panneau/intl@5.0.0-alpha.3
  - @panneau/ui@5.0.0-alpha.3

## 5.0.0-alpha.2

### Minor Changes

- 3befc22: Class names are now stable and readable, without a hash, so that projects can target them like Bootstrap's: `.panneau-card`, `.panneau-card-header`, `.panneau-button-sm` (decision 0024). Each package lists its classes in `api/<package>.classes.md`. They are public API.

### Patch Changes

- f86c757: Global element rules of a site, such as Bootstrap's Reboot, no longer leak into Panneau: a `h5` card title no longer gets `margin-bottom: 0.5rem`, legends no longer float, and dividers are no longer faded. The reset of the root now weighs two element selectors, more than a site's element rules and less than any class, and components reset the elements they render (titles, legends, paragraphs, lists, rules) in their own classes.
- 27a1e08: Typography roles and fonts in themes (decision 0024, step 4). `@panneau/ui` adds the font roles `--panneau-font-family-body`, `-heading` and `-display` (`--panneau-font-family` is now a deprecated alias of the body family), `--panneau-font-numeric`, the `Heading` component with its size tokens (1 to 4, `display-1`, `display-2`), `Text`, and an opt-in `Prose` container for rich content. Themes take `fonts`, font faces or hosted stylesheets, which `PanneauRoot` adds to the page once. `bootstrapTheme` now sets the body family. `@panneau/protocol` adds `fonts` to the `Theme` schema. Numbers in fields and lists use `--panneau-font-numeric`.
- Updated dependencies [deb08a8]
- Updated dependencies [8c15647]
- Updated dependencies [5af1673]
- Updated dependencies [1a76a03]
- Updated dependencies [f86c757]
- Updated dependencies [3befc22]
- Updated dependencies [3b5c39f]
- Updated dependencies [7ee3af3]
- Updated dependencies [e4cb313]
- Updated dependencies [d5cd252]
- Updated dependencies [27a1e08]
  - @panneau/ui@5.0.0-alpha.2
  - @panneau/protocol@5.0.0-alpha.2
  - @panneau/intl@5.0.0-alpha.2

## 5.0.0-alpha.1

### Major Changes

- e5a3533: Add `@panneau/fields`: controlled fields for the protocol's built-in types (text, textarea, number, boolean, date, datetime, time, select, email, url, color, slug, localized values, group, repeater with typed blocks, relation), one subpath per field. Each subpath also exports the registry entry of its type; `builtInFields` and `fieldsPlugin` gather them, and `FieldsProvider` gives nested fields their components, locales, relation source and a binding to a store by path. `createRelationSource()` searches any adapter with a `list()` method, such as `@panneau/data`'s. `richtext` and `media` render a placeholder until their plugins exist.

### Minor Changes

- 8d1313a: The messages of `@panneau/ui`, `@panneau/fields` and `@panneau/forms` now live in `@panneau/intl`. `@panneau/ui/locales`, `@panneau/fields/locales` and `@panneau/forms/locales` still export the `en` and `fr` messages of their package, but are deprecated: use `withPanneauMessages()`, `en` or `fr` from `@panneau/intl`, which have the messages of every package. `fieldsPlugin` now carries the French messages of every package, those of `@panneau/forms` included.
- 9c844ee: Relation fields show the labels of values that are only ids (`"12"`), and can create items from the picker. `RelationSource` has two optional methods: `resolve(resource, ids)`, which gives the references of ids (fields that show the same ids share one request), and `create(resource, text)`, with `canCreate(resource)`, which the picker offers as "Create “…”". `createRelationSource()` resolves ids with the adapter's `get()`, and creates items with its `create()` when given `create: true` (the text becomes the `itemTitle`, in every locale when it is localized) or a function that gives the values. `RelationField` takes `onCreate`, which can open a dialog and resolves with the new reference. `useRelationReferences()` resolves references for other components. In `@panneau/lists`, relation filters resolve the labels of ids that come from the URL, for their chips and picker. `@panneau/intl` has the new messages, in English and French.

### Patch Changes

- 2565d67: Add `@panneau/protocol/runtime`: the constants of the protocol and the helpers that run in the browser (`checkValues()`, `checkRules()`, `evaluateCondition()`, `lintDefinition()`, `getValue()`, `isFilled()`, `isProblem()`, `toSearchParams()`, `fromSearchParams()`), without loading zod. The main entry point still exports everything. `isProblem()` no longer uses the `Problem` schema, and accepts the same values. `@panneau/core` and `@panneau/fields` import the helpers from there, so zod (about 360 KB of source) is no longer in the bundles of products that use the forms and lists.
- Updated dependencies [dbab586]
- Updated dependencies [712dfcb]
- Updated dependencies [8d1313a]
- Updated dependencies
- Updated dependencies [8d1313a]
- Updated dependencies [345e06c]
- Updated dependencies [632b700]
- Updated dependencies [83999da]
- Updated dependencies [2401025]
- Updated dependencies [2565d67]
- Updated dependencies [61da236]
- Updated dependencies [b3c9d6c]
- Updated dependencies [9c844ee]
- Updated dependencies [daf7c87]
- Updated dependencies [56a9917]
- Updated dependencies [10aaed0]
- Updated dependencies [aa02ea8]
  - @panneau/ui@5.0.0-alpha.1
  - @panneau/intl@5.0.0-alpha.1
  - @panneau/protocol@5.0.0-alpha.1
