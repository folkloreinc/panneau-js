# @panneau/fields

Controlled field components for the protocol's built-in field types, built on [`@panneau/ui`](../ui). They work without a definition, a router or a network: a product can use them directly in its own screens.

```bash
npm install @panneau/fields@^5.0.0-alpha.0 @panneau/ui@^5.0.0-alpha.0 react-aria-components react-intl
npm install @uppy/core@^6.3.0 @uppy/aws-s3@^6.3.0   # only for @panneau/fields/uppy
```

```tsx
import { TextField } from '@panneau/fields/text';
import { PanneauRoot } from '@panneau/ui';

<PanneauRoot>
    <TextField label="Title" value={title} onChange={setTitle} errors={errors.title} required />
</PanneauRoot>;
```

## Fields

Every field takes `value`, `onChange`, `onBlur`, `errors`, `disabled`, `readOnly`, `required`, `label` and `description`, plus `className` and `xxxClassName` props for its inner elements. Fields keep no value of their own, and an empty value is `null`.

| Import                      | Components                                   | Value                                                               |
| --------------------------- | -------------------------------------------- | ------------------------------------------------------------------- |
| `@panneau/fields/text`      | `TextField`                                  | `string`                                                            |
| `@panneau/fields/textarea`  | `TextAreaField`                              | `string`                                                            |
| `@panneau/fields/number`    | `NumberField`, or a scale (`widget="scale"`) | `number`                                                            |
| `@panneau/fields/boolean`   | `BooleanField` (checkbox, switch)            | `boolean`                                                           |
| `@panneau/fields/date`      | `DateField`, with `shortcuts` under it       | `'2026-10-15'`                                                      |
| `@panneau/fields/datetime`  | `DateTimeField`                              | `'2026-10-15T13:30:00Z'`, or without an offset                      |
| `@panneau/fields/time`      | `TimeField`                                  | `'09:30'`                                                           |
| `@panneau/fields/select`    | `SelectField` (dropdown, radios, checkboxes) | an option's value, or a list with `multiple`                        |
| `@panneau/fields/email`     | `EmailField`                                 | `string`                                                            |
| `@panneau/fields/url`       | `UrlField`                                   | `string`, with `https://` added on blur                             |
| `@panneau/fields/color`     | `ColorField`, `getColorPalette()`            | `'#1d4ed8'`, or a `value` of its `palette`                          |
| `@panneau/fields/slug`      | `SlugField`, `slugify()`, `sourceText()`     | `string`, following a `source` until edited, checked with `onCheck` |
| `@panneau/fields/tel`       | `TelField`, `parsePhone()`                   | E.164, `'+15145550199'`; the text until the number is complete      |
| `@panneau/fields/country`   | `CountryField`, `getCountryName()`           | `'CA'`, ISO 3166-1 alpha-2, or a list with `multiple`               |
| `@panneau/fields/region`    | `RegionField`, `getRegions()`                | `'QC'`, the region of its country; the text for other countries     |
| `@panneau/fields/address`   | `AddressField`, `formatAddress()`            | `{ street, unit, city, region, postalCode, country, point }`        |
| `@panneau/fields/link`      | `LinkField`, `getLinkText()`                 | `{ type, url, page, file, label, newTab }`                          |
| `@panneau/fields/daterange` | `DateRangeField`, `formatDateRange()`        | `{ start, end }`, days or date-times, either `null` when open       |
| `@panneau/fields/money`     | `MoneyField`, `formatMoney()`                | `{ amount, currency }`, the amount in minor units (`1250`)          |
| `@panneau/fields/range`     | `RangeField` (a slider)                      | `number`, `null` until moved                                        |
| `@panneau/fields/duration`  | `DurationField`, `formatDuration()`          | a whole number of its `unit`, seconds by default                    |
| `@panneau/fields/json`      | `JsonField`, `parseJson()`                   | an object or an array; the text while it doesn't parse              |
| `@panneau/fields/tags`      | `TagsField`                                  | a list of strings, free or among suggestions                        |
| `@panneau/fields/embed`     | `EmbedField`                                 | `{ url, title, thumbnailUrl, … }`, from the backend (below)         |
| `@panneau/fields/location`  | `LocationField`, `createNominatimSource()`   | `{ lat, lng, address }`, on a map (below)                           |
| `@panneau/fields/localized` | `LocalizedField`                             | `{ fr: …, en: … }`                                                  |
| `@panneau/fields/group`     | `GroupField`                                 | an object                                                           |
| `@panneau/fields/repeater`  | `RepeaterField` (items or typed blocks)      | a list of objects; blocks have a `type`                             |
| `@panneau/fields/relation`  | `RelationField`, `createRelationSource()`    | `{ id, label }`, or a list with `multiple`                          |
| `@panneau/fields/file`      | `FileField`                                  | a file, or a list with `multiple` (below)                           |
| `@panneau/fields/uppy`      | `createUppyUploadSource()`                   | the upload source on Uppy 6 (below)                                 |

## From a definition

Each subpath also exports the **registry entry** of its type (`TextFieldEntry`…): a component that renders a protocol `Field`. `@panneau/fields` exports them all as `builtInFields`, and as `fieldsPlugin` for `@panneau/core`. `DefinitionField` uses them without a provider; the `components` of `FieldsProvider` add or replace entries, over those of a parent provider. Don't pass `builtInFields` to it: they are the fallback, and an entry given there replaces the type of a plugin in forms too. Field entries resolve in one order, the first that gives the type wins: the `components` of a `Form`, of the closest `FieldsProvider` and of its parents, the plugins (in forms, which read `@panneau/core`), then `builtInFields`. A type given to a `FieldsProvider` renders the same inside and outside forms.

```tsx
import { DefinitionField, FieldsProvider, createRelationSource } from '@panneau/fields';

<FieldsProvider
    locales={['fr', 'en']}
    relationSource={createRelationSource(adapter, { definition })}
>
    <DefinitionField field={field} path={field.name} value={value} onChange={setValue} />
</FieldsProvider>;
```

- **Localized fields** (`localized: true`) render the field of their type for each locale of the provider, at `title.fr`, `title.en`.
    - **The language of the form.** In a form with a language switch (`languageSwitch`, [decision 0108](../../docs/decisions/0108-the-content-language-of-a-form.md)), a localized field shows the form's locale until it is switched on its own. A field type of a plugin with its own locale switch does the same with `useFieldLocale(locales)`: it gives the `locale` to show, `select(locale)` for the field's switch, and `reveal(locale)` for an error, which moves the form's switch. `useContentLocale()` gives the form's `{ locale, setLocale, changes }`, or `null` outside a form with a switch.
- **Groups and repeaters** render their nested fields with `NestedField`, at paths like `blocks.2.body`. A `binding` in `FieldsProvider` can bind every nested field to a store by path: `@panneau/forms` binds them to its form state. Without one, the group or repeater sets its whole value.
- **Relations** search a `RelationSource`. `createRelationSource()` makes one from any adapter with a `list()` method, such as the `DataAdapter` of `@panneau/data`. Labels come from the resource's `itemTitle`. Its list queries ask only for the fields that references show (`fields`: the title, subtitle, image and status of items), and it keeps those partial items apart from whole items, in its `references` cache (decision 0136). Without a source, a relation field shows its references, read-only.
    - **Plain ids.** Values can be ids (`"12"`, `["12", "13"]`), as a product's own API gives them. The field shows their labels once the source's optional `resolve(resource, ids)` gives them (`createRelationSource()` implements it with the adapter's `get()`), and their ids until then. Fields that show the same ids share one request. `useRelationReferences()` does the same for other components.
    - **Creating from the picker.** When the source has `create(resource, text)`, the picker offers "Create “…”" for a text that matches no item, and adds the new item. `createRelationSource(adapter, { create: true })` creates it with the adapter's `create()`, with the text as its `itemTitle` (in every locale when it is localized), on the resources that allow `create`; a function gives other values. With `createItem(resource, values)`, the source creates the item somewhere else, such as the panel with the resource's full form that `@panneau/app` opens over the page (decision 0110): it resolves with the new item, or `null`. A field's `onCreate` prop replaces the source's, and can open a dialog with a full form: it resolves with the new reference, or `null`. The focus comes back to the field once it settles. `onCreate={null}` turns creating off.
    - **Editing from a card.** When the source has `edit(resource, id)`, the card of each item that `canEdit(resource, id)` allows has "Edit", in a field that can change. `createRelationSource(adapter, { editItem })` edits the item somewhere else, such as the panel with the resource's form that `@panneau/app` opens over the page (decision 0110): it resolves with the saved item, or `null`, and allows the items whose `abilities.update` is `true`, which the field then asks `resolve()` for. The card shows the item as saved (`edited()`), and the focus comes back to its "Edit". The value of the field doesn't change.
    - **Links in a new tab.** A source with `linksInNewTab` (an option of `createRelationSource()`) opens the links of its cards in a new tab, for fields in a form or a panel over it, which a link would leave.
- **Files** upload through the `uploadSource` of the provider (below). Without one, the value holds the files themselves.
- **Plugin slot:** a type without an entry, such as `richtext` and `media` without their plugins (`@panneau/editor`, `@panneau/media`), renders a placeholder that names it. A plugin that provides the type replaces it.
- **Loaded on first use.** The entries of `builtInFields` with heavy code (`tel` and the metadata of phone numbers, `location`, `address`, `link`, `embed`, `file`, `country`, `region`, `color`, `json`, `daterange`, `duration`, `money`, `repeater`) load it the first time a form shows one, with the skeleton of the field until then. `lazyFieldEntry()` does the same for the type of a plugin: `lazyFieldEntry(async () => (await import('./ChartField')).ChartFieldEntry)`. The entries of the subpaths (`TelFieldEntry`…) are the components themselves.

### Compound fields

A compound field (decision 0065) is a type of a plugin that carries its sub-fields in `fields`: an object of them, or a list with `multiple`. Without its plugin, it renders as a group, or as a repeater. `defineCompoundField()` makes the entry of such a type: `layout` places the rendered sub-fields of one value by name, and `summarize` gives one value as text, for the title of an item and for lists and details.

```tsx
import { defineCompoundField, restParts } from '@panneau/fields';

export const TeamFieldEntry = defineCompoundField({
    layout: ({ parts }) => (
        <div className={styles.row}>
            {parts.person}
            {parts.role}
            {restParts(parts, ['person', 'role'])}
        </div>
    ),
    summarize: (member) => (typeof member.role === 'string' ? member.role : null),
});

const teamPlugin = { id: 'team', fields: { team: TeamFieldEntry } };
```

Two are ready to load: `creditsPlugin` (`@panneau/fields/credits`: `person`, `name`, `roles`, `featured`) and `sessionsPlugin` (`@panneau/fields/sessions`: `dates`, `venue`). The definition gives the sub-fields: those a site adds come after.

## Files and uploads

`FileField` (the `file` type) holds files that belong to an item, outside the media library: an attachment, a PDF, a CSV ([decision 0025](../../docs/decisions/0025-presigned-uploads.md)). Its value is a file, or a list of them with `multiple`:

- a **stored file**, `{ name, url, mime, size }`, as items give it: the field shows it with a link;
- an **uploaded file**, `{ upload, name, mime, size }`, once the browser sent the file to storage: requests send its `upload`;
- the **`File` itself**, without an upload source: the adapter sends it in `multipart/form-data`.

A new file replaces the file of a single value, and is added to a multiple one. `accept` and `maxSize` (from the field's `accept`, its `accept` rule and its `maxSize` rule) refuse files before they are sent. A read-only field only shows its files.

**Upload sources.** An `UploadSource` makes an uploader for each field, which reports each file's progress and gives its upload once it is done. `createUppyUploadSource()` of `@panneau/fields/uppy` makes one on Uppy 6: files go to S3-compatible storage with URLs that the backend signs, in parts when they are large (they can pause and resume), and each upload is completed with the backend. `@uppy/core` and `@uppy/aws-s3` 6 are optional peer dependencies, only for that entry point: nothing else in the package imports Uppy. Make the source once, and pass it as `uploadSource` to `FieldsProvider`, or to `FormView` of `@panneau/forms`, when the definition announces direct uploads:

```tsx
import { createUppyUploadSource } from '@panneau/fields/uppy';

const uploadSource =
    definition.uploads?.mode === 'presigned' && adapter.presignedUploads !== undefined
        ? createUppyUploadSource(
              adapter.presignedUploads({ endpoint: definition.uploads.endpoint }),
          )
        : null;

<FieldsProvider uploadSource={uploadSource}>…</FieldsProvider>;
```

`adapter.presignedUploads()` comes from `@panneau/data`; `createUppyUploadSource()` only needs an object with its `signRequest()` and `complete()` (`PresignedUploadsLike`), so fields don't depend on `@panneau/data`. A field's `uploadSource` prop overrides the provider's, and `null` turns uploads off.

**Building blocks.** `@panneau/fields` also exports what the file field is made of, for other fields that take files (the media field of `@panneau/media`): `useUploads()` (checks files, uploads them through a source, and gives their state), `UploadList` (a progress bar per file, with pause, resume, cancel and retry), `FilePicker` (a button and a drop zone), and `formatSize()`, `matchesMime()`, `getAccept()`, `getMaxSize()`.

## Messages

Strings go through react-intl, with English defaults. Without an `IntlProvider`, `PanneauRoot` loads the messages of every Panneau package in its `locale`. An app with its own adds them to its messages with `loadPanneauMessages()` from [`@panneau/intl`](../intl).

The package layout, scripts and API reports are explained in [`docs/packages.md`](../../docs/packages.md).

## Checking a value

A field with `check` in the definition, such as a `slug`, checks its value with the backend as it is typed ([decision 0032](../../docs/decisions/0032-field-checks-and-slugs.md)). The slug field then shows the URL the backend gives, says when the slug is taken with a free one to use, and is read-only when the backend says the field doesn't apply to the item. Give forms a check source for the item they edit:

```tsx
import { createFieldCheckSource } from '@panneau/fields';

<FormView form={form} checkSource={createFieldCheckSource(adapter, 'pages', item?.id ?? null)} />;
```

Without one, fields don't check, and the slug shows its fixed `settings.prefix`.

## Embeds and places

An `embed` field shows the title and the thumbnail of a URL's video, sound or post. It gets them from the backend (`GET /embeds`), through the embed source of the provider; without one, it keeps the URL alone:

```tsx
import { createEmbedSource } from '@panneau/fields';

<FieldsProvider embedSource={createEmbedSource(adapter)}>…</FieldsProvider>;
```

`providers` (the `providers` rule of a definition) lists the providers an embed may come from, `['YouTube', 'Vimeo']`: the field names them under its help, and refuses an embed of another provider as soon as its preview comes back ([decision 0058](../../docs/decisions/0058-multiple-countries-embed-providers-color-palettes.md)).

A `tel` field shows the country of the number, its flag and calling code, in a menu at the start of its input, and formats the number as it is typed. Its value is in E.164 once the number is complete, and the text as typed until then, which the `tel` rule refuses. `country` (`settings.country`) is the country of a new number, the region of the user's locale without it. Formats come from `libphonenumber-js`, with its smallest metadata.

With `extension` (`settings.extension`), an input after the number takes the digits of an extension, kept with the number after `;ext=`: `+15145550199;ext=123`. An extension typed or pasted after the number (`ext. 123`, `x123`, `poste 123`) moves to that input when the field is left. To send a number to a service that has no extensions, such as SMS, take the `number` of `splitExtension(value)` ([decision 0057](../../docs/decisions/0057-phone-extensions.md)).

A `duration` field keeps a whole number of its `unit` (`settings.unit`: `seconds` by default, `minutes`, `hours` or `days`), typed in parts from `largestUnit` (hours by default, or `days`) down to `precision` (the unit by default). The largest part has no upper bound; hours stop at 23 below days. `formatDuration(value, { unit, precision, largestUnit })` writes it as lists show it, `2 d 4 h` ([decision 0056](../../docs/decisions/0056-duration-units.md)).

A `country` field picks a country by its name in the user's locale, with its flag; `countries` limits the choices and `preferred` puts some first. A `region` field picks a state, a province or a territory of its `country` (a field's `from`, or `settings.country`): for Argentina, Australia, Brazil, Canada, China, India, Japan, Mexico and the United States, among their regions, named in English or French, and its value is the code without the country (`QC`); for other countries, it is a text ([decision 0047](../../docs/decisions/0047-countries-regions-and-phone-numbers.md)).

```tsx
<CountryField label="Country" preferred={['CA', 'US']} value={country} onChange={setCountry} />
<RegionField label="Province" country={country} value={province} onChange={setProvince} />
<TelField label="Phone" country="CA" value={phone} onChange={setPhone} />
```

With `multiple`, a `country` field holds several countries, in the order they were chosen: each one shows with its flag and a button that removes it, and the combo box adds another. A `color` field with a `palette` only offers its colors, in a select with their swatches: `value` is what it stores, `color` draws the swatch, and `label` names it ([decision 0058](../../docs/decisions/0058-multiple-countries-embed-providers-color-palettes.md)).

```tsx
<CountryField multiple label="Countries" value={countries} onChange={setCountries} />
<ColorField
    label="Background"
    palette={[
        { value: 'white', label: 'White', color: '#ffffff' },
        { value: 'purple', label: 'Purple', color: '#6b21a8' },
    ]}
    value={background}
    onChange={setBackground}
/>
```

An `address` field edits the parts of a postal address: the country first, which sets the labels (_Province_, _State_), the order (the postal code last in Canada and the United States, first elsewhere) and the regions of the others, then the street, the unit, the city, the region and the postal code, normalized for its country when it loses focus (`H2X 1Y4`). `country` is the country of a new address; with one country in `countries`, the field doesn't show it. With the address search of the `FieldsProvider`'s maps, a place found fills every part, when the source gives them (`createNominatimSource()` does); with `point`, a map places the address ([decision 0054](../../docs/decisions/0054-addresses.md)).

A `link` field picks the type of a link, then its URL (`https://…`), its page (searched in the resources of `pages` with the relation source), its email address (`mailto:…`), its phone number (`tel:+…`), its file (with the `media` entry of the fields context), or the text of a type of the site, with a label per locale and whether it opens in a new tab ([decision 0055](../../docs/decisions/0055-links.md)). In a form, the parts of both fields show the errors of their own paths (`address.postalCode`, `link.url`).

```tsx
<AddressField label="Address" country="CA" preferred={['CA', 'US']} value={address} onChange={setAddress} />
<LinkField
    label="Button"
    types={[{ id: 'page' }, { id: 'url' }, { id: 'email' }]}
    pages={['pages', 'events']}
    newTab="external"
    value={link}
    onChange={setLink}
/>
```

A `daterange` field edits a start and an end in one control, with one calendar for both ([decision 0053](../../docs/decisions/0053-date-ranges-and-money.md)). Its bounds are days (`2026-11-04`, both inclusive), or date-times with `time`, shown in the zone of the value, then `timeZone`, then the browser's, and written in UTC. `allDay` adds an "All day" switch, whose ranges have days as bounds and `allDay: true`; `chooseTimeZone` adds a menu of zones, kept in the value as `timeZone`. A bound left empty is `null`, which the `daterange` rule refuses unless the field's `open` allows it.

A `money` field types an amount in the currency format of the locale, with the digits of its currency in ISO 4217, and keeps it in minor units, without floating point errors: `{ amount: 1250, currency: 'CAD' }` is 12.50 $. `currency` fixes the currency; `currencies` lists those a menu after the amount offers, every currency without either.

```tsx
<DateRangeField label="Dates" time allDay timeZone="America/Toronto" value={dates} onChange={setDates} />
<MoneyField label="Price" currency="CAD" min={0} value={price} onChange={setPrice} />
```

A `location` field places a point on a Leaflet map, loaded when the field is first shown. The tiles are OpenStreetMap's by default. `maps` sets other tiles and an address search, a `GeocodingSource`: `createNominatimSource()` searches OpenStreetMap's Nominatim, whose [usage policy](https://operations.osmfoundation.org/policies/nominatim/) suits small volumes; a product with more uses its own service. Without a geocoding source, the field has no address search, and the latitude and longitude are typed or picked on the map.

```tsx
import { createNominatimSource } from '@panneau/fields';

<FieldsProvider
    maps={{
        tiles: { url: 'https://tiles.example.com/{z}/{x}/{y}.png', attribution: '© Example' },
        geocoding: createNominatimSource({ email: 'dev@example.com', countryCodes: ['ca'] }),
    }}
>
    …
</FieldsProvider>;
```

`<Panneau>` and `createPanneauApp()` give the embed source of their adapter, and take `maps`.
