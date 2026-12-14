import { z } from 'zod';

import {
    ADDRESS_PARTS,
    BUILT_IN_LINK_TYPES,
    DATE_RANGE_OPEN_BOUNDS,
    DATE_SHORTCUTS,
    DURATION_UNITS,
    PORTABLE_RULES,
    RICH_TEXT_STYLE_ELEMENTS,
} from '../constants';
import { AbilitiesSchema, ConditionSchema, OptionSchema } from './common';

const message = z
    .string()
    .optional()
    .meta({ description: 'Message shown when the rule fails, instead of the default one.' });

const mode = z.enum(['create', 'update']).optional().meta({
    description:
        'The rule only applies when the item is created (`create`) or updated (`update`): a password required to create a user, optional to edit one. Without it, the rule applies in both modes.',
});

const Ratio = z
    .string()
    .regex(/^[1-9][0-9]*:[1-9][0-9]*$/)
    .meta({ description: 'An aspect ratio, as `width:height`: `16:9`.' });

const CountryCode = z
    .string()
    .regex(/^[A-Z]{2}$/)
    .meta({ description: 'An ISO 3166-1 alpha-2 code, in capitals: `CA`.' });
const CurrencyCode = z
    .string()
    .regex(/^[A-Z]{3}$/)
    .meta({ description: 'An ISO 4217 currency code, in capitals: `CAD`.' });

const DateRangeOpen = z.enum(DATE_RANGE_OPEN_BOUNDS).meta({
    description: 'Which bounds of the range can be `null`: `start`, `end` or `both`.',
});

const DateBound = z.union([
    z.string().meta({ description: 'An ISO 8601 date or date-time.' }),
    z.looseObject({ field: z.string().min(1) }).meta({ description: 'Another field of the form.' }),
]);

export const RuleSchema = z
    .union([
        z.looseObject({
            rule: z.literal('required'),
            locales: z.array(z.string().min(1)).optional().meta({
                description:
                    'The locales a `localized` field must be filled in: `["fr"]` requires French only, and leaves the other locales optional. Without it, every locale is required.',
            }),
            message,
            mode,
        }),
        z.looseObject({ rule: z.enum(['min', 'max']), value: z.number(), message, mode }),
        z.looseObject({
            rule: z.literal('pattern'),
            value: z.string(),
            flags: z.string().optional(),
            message,
            mode,
        }),
        z.looseObject({ rule: z.enum(['email', 'url', 'json']), message, mode }),
        z.looseObject({
            rule: z.literal('tel'),
            extension: z.boolean().optional().meta({
                description:
                    'The number can have an extension, after `;ext=` as in a `tel:` URI (RFC 3966): `+15145550199;ext=123`, 1 to 10 digits. Without it, a value with an extension fails.',
            }),
            message,
            mode,
        }),
        z.looseObject({
            rule: z.literal('daterange'),
            open: DateRangeOpen.optional(),
            message,
            mode,
        }),
        z.looseObject({
            rule: z.literal('money'),
            currencies: z.array(CurrencyCode).optional().meta({
                description: 'The currencies allowed. Without them, any ISO 4217 currency.',
            }),
            message,
            mode,
        }),
        z.looseObject({
            rule: z.literal('in'),
            value: z.array(z.union([z.string(), z.number(), z.boolean()])),
            message,
            mode,
        }),
        z.looseObject({
            rule: z.literal('accept'),
            value: z.array(z.string().min(1)),
            message,
            mode,
        }),
        z.looseObject({
            rule: z.literal('maxSize'),
            value: z.number().int().positive(),
            message,
            mode,
        }),
        z.looseObject({ rule: z.enum(['before', 'after']), value: DateBound, message, mode }),
        z.looseObject({
            rule: z.literal('postalCode'),
            value: z
                .union([
                    CountryCode,
                    z.looseObject({ field: z.string().min(1) }).meta({
                        description: 'Another field of the form, which holds the country.',
                    }),
                ])
                .optional()
                .meta({
                    description:
                        'The country of the postal code. Without it, or without a country, any postal code passes. An `address` value has its own country.',
                }),
            message,
            mode,
        }),
        z.looseObject({
            rule: z.literal('crop'),
            value: z.looseObject({
                ratios: z.array(Ratio).optional().meta({
                    description:
                        'A crop must have one of them: its height is within one pixel of its width divided by the ratio, after its rotation.',
                }),
                required: z
                    .boolean()
                    .optional()
                    .meta({ description: 'Each image needs a crop for this use.' }),
            }),
            message,
            mode,
        }),
        z
            .looseObject({
                rule: z.literal('providers'),
                value: z.array(z.string().min(1)).min(1),
                message,
                mode,
            })
            .meta({
                description:
                    'The providers an `embed` value may come from: the `provider_name` of their oEmbed (`YouTube`), compared without case (decision 0058).',
            }),
        z
            .looseObject({
                rule: z
                    .string()
                    .refine((rule) => !(PORTABLE_RULES as readonly string[]).includes(rule)),
                message,
                mode,
            })
            .meta({
                description:
                    "A rule added in a later version of the protocol. Clients that don't know it ignore it; the server still enforces it.",
            }),
    ])
    .meta({
        description:
            'A portable validation rule. `min` and `max` apply to numbers, to the amount of `money` values (in minor units), and to the length of text and arrays. `daterange` and `money` are implied by their types, with the `open` bounds and the `currencies` of the field (decision 0053). `accept` lists MIME types (`image/*`). `maxSize` is in bytes. `tel` checks an E.164 number, with an extension when `extension` is `true`. `crop` checks the transform of each image of an `image` or `media` value (decision 0031). `postalCode` checks a postal code against the format of its country, for the countries whose format Panneau knows: Canada and the United States (decision 0054). `providers` lists the providers of an `embed` value (decision 0058).',
    });

export const BlockTypeSchema = z.looseObject({
    id: z.string().min(1),
    label: z.string(),
    icon: z.string().optional().meta({
        description:
            'The name of a Lucide icon (`quote`, `image`), shown before the label in the menu of types.',
    }),
    description: z.string().optional().meta({
        description: 'What the block is for, under its label in the menu of types.',
    }),
    itemTitle: z.string().min(1).optional().meta({
        description:
            "The title of a block of this type in its collapsed header, in place of the repeater's `settings.itemTitle`: a field name (`heading`), or a template of field names in braces (`{name} ({role})`).",
    }),
    // Return types are written out so that declaration files keep the recursion.
    get fields(): z.ZodArray<typeof FieldSchema> {
        return z.array(FieldSchema);
    },
});

export const FieldSchema = z
    .looseObject({
        name: z.string().min(1),
        type: z
            .string()
            .min(1)
            .meta({ description: 'A built-in field type, or a type provided by a plugin.' }),
        label: z.string().optional(),
        help: z.string().optional(),
        placeholder: z.string().optional(),
        default: z.unknown().optional(),
        localized: z
            .boolean()
            .optional()
            .meta({ description: 'The value is an object keyed by locale.' }),
        readOnly: z.boolean().optional().meta({
            description:
                "Nobody edits the field (a computed value). For a field the current user can't edit, use `abilities.update: false`.",
        }),
        abilities: AbilitiesSchema.optional().meta({
            description:
                "What the current user can do with the field (decision 0046). Only `false` restricts: `view: false` leaves the field out of forms, details and lists, and items don't carry its value; `update: false` makes it read-only, and the backend ignores its value. For the fields at the top of a resource and of its types.",
        }),
        createOnly: z.boolean().optional(),
        updateOnly: z.boolean().optional(),
        notInForm: z.boolean().optional().meta({
            description:
                'Forms leave the field out, even when their layout names it, and never add it at the end. Items still give its value, which lists, details, item panels and references read: the URL of a page, shown under its title (decision 0071). The backend ignores its value on create and update, as it ignores `readOnly` fields, and the field is not edited inline. For the fields at the top of a resource and of its types.',
        }),
        rules: z.array(RuleSchema).optional(),
        visibleWhen: ConditionSchema.optional(),
        options: z.array(OptionSchema).optional().meta({ description: '`select`: the choices.' }),
        multiple: z.boolean().optional().meta({
            description:
                '`select`, `relation`, `media`, `image`, `file`, `country`, and compound fields: the value is an array.',
        }),
        resource: z
            .union([z.string().min(1), z.array(z.string().min(1)).min(1)])
            .optional()
            .meta({
                description:
                    '`relation`: id of the related resource. `media`, `image`: id of a resource of kind `media`, or a list of them; without it, every library of the definition (decision 0027). `link`: the resources of its `page` links (decision 0055). `richtext`: the resources whose items its links can point to (decision 0107).',
            }),
        accept: z.array(z.string()).optional().meta({
            description:
                '`media`, `image`, `file`: accepted MIME types. `image` defaults to `image/*`.',
        }),
        ratios: z.array(Ratio).optional().meta({
            description:
                '`image`: ratios the editor suggests. The `crop` rule enforces ratios (decision 0031).',
        }),
        rotate: z.boolean().optional().meta({
            description: '`image`: whether the editor offers rotation and flips. Defaults to true.',
        }),
        focalPoint: z.boolean().optional().meta({
            description: '`image`: whether the editor offers the focal point. Defaults to true.',
        }),
        transformBase: z.enum(['media', 'original', 'choose']).optional().meta({
            description:
                "`image`: what a transform for one use starts from: the media's own transform (`media`, the default), the original file, or the user's choice in the editor (decision 0031).",
        }),
        transforms: z.boolean().optional().meta({
            description:
                "`media`, `image`: whether values keep a transform for one use. Defaults to true. With `false`, the backend ignores the `transform` of values and items give none, clients send none, and an `image` field has no editor; it can't have `ratios` or the `crop` rule (decision 0087).",
        }),
        from: z.string().optional().meta({
            description:
                '`slug`: the field the slug is generated from. `region`: the field of the same object that holds its country.',
        }),
        check: z.boolean().optional().meta({
            description:
                'The client checks the value with the backend as it is typed, with `POST /resources/{resource}/fields/{field}/check`: whether a `slug` is available, and its URL. A field at the top of the resource only.',
        }),
        display: z.string().optional().meta({
            description: 'Display used in lists, when it differs from the default one of the type.',
        }),
        get fields(): z.ZodOptional<z.ZodArray<typeof FieldSchema>> {
            return z.array(FieldSchema).optional().meta({
                description:
                    "`group` and `repeater`: the nested fields. On a type that isn't built in, they make it a compound field (decision 0065): its value is an object of them, or a list of objects with `multiple`, and a client without the type's plugin renders it as a `group` or a `repeater`.",
            });
        },
        get types(): z.ZodOptional<z.ZodArray<typeof BlockTypeSchema>> {
            return z
                .array(BlockTypeSchema)
                .optional()
                .meta({ description: '`repeater`: typed blocks, each with its own fields.' });
        },
        typeSet: z.string().min(1).optional().meta({
            description:
                "`repeater`: the key of its block types in the definition's `blockTypeSets`, in place of `types` (decision 0094). Clients resolve it into `types` when they read the definition.",
        }),
        settings: z.record(z.string(), z.unknown()).optional(),
    })
    .meta({ description: 'A field of a form.' });

/** A block style of a `richtext` field: a named class on an element (`<p class="big">`). */
export const RichTextStyleSchema = z
    .looseObject({
        label: z.string().meta({ description: 'The name of the style in the toolbar.' }),
        class: z.string().min(1).meta({
            description:
                'The class the style puts on the element: `big`. Several classes are separated by spaces.',
        }),
        element: z.enum(RICH_TEXT_STYLE_ELEMENTS).optional().meta({
            description:
                'The element the style applies to: `p` (the default), `h1` to `h6`, `blockquote`, `ul`, `ol` or `li`.',
        }),
    })
    .meta({
        description:
            'A block style of a `richtext` field: a named class on a paragraph, a heading, a quote or a list (`<p class="big">`).',
    });

/**
 * The `settings` of a `richtext` field: its toolbar, heading levels, block styles and which links
 * open in a new tab. `validateDefinition()` checks them.
 */
export const RichTextSettingsSchema = z
    .looseObject({
        toolbar: z.array(z.string().min(1)).optional().meta({
            description:
                "The toolbar, in order: `heading`, `style`, `bold`, `italic`, `underline`, `strike`, `superscript`, `subscript`, `code`, `link`, `bulletList`, `orderedList`, `blockquote`, `horizontalRule`, `clear`, `undo`, `redo`, `|` between groups, and the buttons of plugins. Clients skip the names they don't know.",
        }),
        headings: z.array(z.number().int().min(1).max(6)).optional().meta({
            description: 'The heading levels the toolbar offers. Defaults to 2, 3 and 4.',
        }),
        styles: z.array(RichTextStyleSchema).optional().meta({ description: 'The block styles.' }),
        links: z
            .looseObject({
                newTab: z.enum(['choose', 'external', 'never']).optional().meta({
                    description:
                        'Which links open in a new tab (`target="_blank" rel="noopener noreferrer"`): as the user chooses (the default), every link to another site, or none.',
                }),
            })
            .optional(),
    })
    .meta({
        description:
            'The `settings` of a `richtext` field. Its value is HTML. The toolbar only limits what users add: content that the field stores keeps its elements and attributes.',
    });

/**
 * The `settings` of a `duration` field: the unit of its value, and the parts its input shows.
 * `validateDefinition()` checks them.
 */
export const DurationSettingsSchema = z
    .looseObject({
        unit: z.enum(DURATION_UNITS).optional().meta({
            description:
                'The unit of the value, a whole number: `seconds` (the default), `minutes`, `hours` or `days`. The `min` and `max` rules are in it too.',
        }),
        precision: z.enum(DURATION_UNITS).optional().meta({
            description:
                'The smallest part the input shows. Defaults to `unit`; a precision finer than `unit` is raised to it.',
        }),
        largestUnit: z.enum(DURATION_UNITS).optional().meta({
            description:
                'The largest part the input shows, which has no upper bound: `days` shows days, and hours from 0 to 23. Defaults to the larger of `hours` and `precision`; a largest unit smaller than `precision` is raised to it.',
        }),
    })
    .meta({
        description:
            'The `settings` of a `duration` field. Its value is a whole number of `unit`, zero or more. A day is 24 hours.',
    });

/** A type of link that a site adds to a `link` field, in its `settings.types`. */
export const LinkTypeSettingSchema = z
    .looseObject({
        id: z
            .string()
            .min(1)
            .refine((id) => !(BUILT_IN_LINK_TYPES as readonly string[]).includes(id), {
                message: "A type of a site can't have the id of a built-in type.",
            })
            .meta({ description: 'The id of the type, in the `type` of values: `anchor`.' }),
        label: z.string().meta({ description: 'The name of the type, in the field.' }),
        pattern: z.string().optional().meta({
            description: 'The pattern that the `url` of its links matches: `^#[\\w-]+$`.',
        }),
        placeholder: z.string().optional(),
    })
    .meta({
        description:
            'A type of link that a site adds: its `url` is the text typed, checked against its `pattern`.',
    });

/** The `settings` of a `link` field (decision 0055). `validateDefinition()` checks them. */
export const LinkSettingsSchema = z
    .looseObject({
        types: z
            .array(z.union([z.enum(BUILT_IN_LINK_TYPES), LinkTypeSettingSchema]))
            .min(1)
            .optional()
            .meta({
                description:
                    'The types the field offers, in order: `url`, `page`, `email`, `tel`, `file`, and the types of the site. Defaults to `url`, `email` and `tel`, after `page` when the field has a `resource`.',
            }),
        newTab: z.enum(['choose', 'external', 'never']).optional().meta({
            description:
                'Which links open in a new tab: as the user chooses (the default), by their type (`url` and `file` links), or none.',
        }),
        label: z.enum(['optional', 'required', 'none']).optional().meta({
            description: 'Whether links have a label: optional (the default), required, or none.',
        }),
        libraries: z.array(z.string().min(1)).optional().meta({
            description:
                'The media libraries of `file` links. Defaults to every library of the definition.',
        }),
    })
    .meta({
        description:
            'The `settings` of a `link` field. Its value is `{ "type", "url", "page", "file", "label", "newTab" }` (`LinkValue`).',
    });

/** The `settings` of an `address` field (decision 0054). `validateDefinition()` checks them. */
export const AddressSettingsSchema = z
    .looseObject({
        country: CountryCode.optional().meta({
            description: 'The country of a new address. The field sets it once a part is typed.',
        }),
        countries: z.array(CountryCode).optional().meta({
            description:
                "The countries the field allows. With one, the field doesn't show the country, and sets it.",
        }),
        preferred: z
            .array(CountryCode)
            .optional()
            .meta({ description: 'The countries shown first.' }),
        required: z.array(z.enum(ADDRESS_PARTS)).optional().meta({
            description:
                'The parts a filled address must have. Defaults to `street`, `city` and `country`.',
        }),
        point: z.boolean().optional().meta({
            description: 'Adds a map, and the point of the address to the value.',
        }),
    })
    .meta({
        description:
            'The `settings` of an `address` field. Its value is `{ "street", "unit", "city", "region", "postalCode", "country", "point" }` (`AddressValue`).',
    });

/** The `settings` of a `daterange` field (decision 0053). `validateDefinition()` checks them. */
export const DateRangeSettingsSchema = z
    .looseObject({
        time: z.boolean().optional().meta({
            description:
                'The bounds are date-times, with an offset (`2026-11-04T23:30:00Z`). Without it, they are days (`2026-11-04`), both inclusive.',
        }),
        allDay: z.boolean().optional().meta({
            description:
                'With `time`: an "All day" switch. An all-day value has days as bounds, and `"allDay": true`.',
        }),
        open: DateRangeOpen.optional(),
        timeZone: z.string().min(1).optional().meta({
            description:
                "The IANA time zone the date-times are shown and typed in (`America/Toronto`), when the value has none. Without it, the browser's.",
        }),
        chooseTimeZone: z.boolean().optional().meta({
            description:
                'With `time`: the field has a menu of time zones, and keeps the choice in the value (`timeZone`).',
        }),
    })
    .meta({
        description:
            'The `settings` of a `daterange` field: days or date-times, an "All day" switch, open bounds and the time zone of its date-times.',
    });

const shortcutOffset = (unit: string) =>
    z
        .int()
        .optional()
        .meta({ description: `${unit} added to the date it starts from; negative to go back.` });

/** A shortcut of a `date` field: a date worked out from today, or from another date field. */
export const DateShortcutSchema = z
    .union([
        z.enum(DATE_SHORTCUTS).meta({
            description: 'Today, yesterday or tomorrow, in the zone of the user, with its label.',
        }),
        z
            .strictObject({
                label: z.string().min(1).meta({ description: 'The text of the button.' }),
                from: z.string().min(1).optional().meta({
                    description:
                        'The name of a `date` or `datetime` field of the same object (the form, a group or a block) the date starts from: "a year after the start". The button is disabled while that field is empty. Without it, the date starts from today.',
                }),
                days: shortcutOffset('Days'),
                weeks: shortcutOffset('Weeks'),
                months: shortcutOffset('Months'),
                years: shortcutOffset('Years'),
            })
            .meta({
                description:
                    'A date worked out from today, or from the field that `from` names: its `years`, `months`, `weeks` and `days` added in that order. A month added to January 31 gives the last day of February.',
            }),
    ])
    .meta({ description: 'A button under a `date` field that fills it with a date.' });

/** The `settings` of a `date` field. `validateDefinition()` checks them. */
export const DateSettingsSchema = z
    .looseObject({
        shortcuts: z.array(DateShortcutSchema).optional().meta({
            description:
                'Buttons under the field that fill it with a date, in this order: `["today", { "label": "A year after the start", "from": "starts_on", "years": 1 }]`.',
        }),
    })
    .meta({ description: 'The `settings` of a `date` field: shortcuts to fill it.' });

/** The `settings` of a `select` field. `validateDefinition()` checks them. */
export const SelectSettingsSchema = z
    .looseObject({
        search: z.boolean().optional().meta({
            description:
                'With `true`, the dropdown is a combo box whose options are filtered as the user types; with `false`, never. Without it, clients choose: a select with many options is searchable (Panneau: more than 10). Radios and checkboxes (`widget`) have no search.',
        }),
    })
    .meta({ description: 'The `settings` of a `select` field.' });

/** The `settings` of a `number` field. `validateDefinition()` checks them. */
export const NumberSettingsSchema = z
    .looseObject({
        grouping: z.boolean().optional().meta({
            description:
                "With `false`, the number has no thousands separator, in the form and in lists: a year reads `2026`, not `2,026`. Defaults to `true`, the grouping of the user's locale.",
        }),
    })
    .meta({ description: 'The `settings` of a `number` field: how its value is written.' });

/** The `settings` of a `repeater` field. `validateDefinition()` checks them. */
export const RepeaterSettingsSchema = z
    .looseObject({
        collapsible: z.boolean().optional().meta({
            description:
                'With `false`, every item stays expanded. Items collapse under their title by default (decision 0068).',
        }),
        itemTitle: z.string().min(1).optional().meta({
            description:
                "The title of an item in its header: a field name (`title`), or a template of field names in braces (`{first_name} {last_name}`). A localized value gives the text of the interface's locale, or the first one; a rich text gives its text without tags. When the item has no such value, the label of its type, or `Item 2`, with an excerpt of its first text. A block type's `itemTitle` takes its place for blocks of that type.",
        }),
    })
    .meta({
        description: 'The `settings` of a `repeater` field: how its items collapse and are titled.',
    });

/** The `settings` of a `money` field (decision 0053). `validateDefinition()` checks them. */
export const MoneySettingsSchema = z
    .looseObject({
        currency: CurrencyCode.optional().meta({
            description: 'The currency of every amount: the field shows it and cannot change it.',
        }),
        currencies: z.array(CurrencyCode).min(1).optional().meta({
            description:
                'The currencies the user picks from, the first one for a new amount. Without `currency` or `currencies`, every currency.',
        }),
    })
    .meta({
        description:
            'The `settings` of a `money` field: its currency, or the currencies to pick from. `min` and `max` rules apply to the amount, in minor units.',
    });

export type Rule = z.infer<typeof RuleSchema>;
export type BlockType = z.infer<typeof BlockTypeSchema>;
export type Field = z.infer<typeof FieldSchema>;
/** A block style of a `richtext` field. */
export type RichTextStyle = z.infer<typeof RichTextStyleSchema>;
/** The `settings` of a `richtext` field. */
export type RichTextSettings = z.infer<typeof RichTextSettingsSchema>;
/** A type of link that a site adds to a `link` field. */
export type LinkTypeSetting = z.infer<typeof LinkTypeSettingSchema>;
/** The `settings` of a `link` field. */
export type LinkSettings = z.infer<typeof LinkSettingsSchema>;
/** The `settings` of an `address` field. */
export type AddressSettings = z.infer<typeof AddressSettingsSchema>;
/** A shortcut of a `date` field. */
export type DateShortcut = z.infer<typeof DateShortcutSchema>;
/** The `settings` of a `date` field. */
export type DateSettings = z.infer<typeof DateSettingsSchema>;
/** The `settings` of a `repeater` field. */
export type RepeaterSettings = z.infer<typeof RepeaterSettingsSchema>;
/** The `settings` of a `select` field. */
export type SelectSettings = z.infer<typeof SelectSettingsSchema>;
/** The `settings` of a `number` field. */
export type NumberSettings = z.infer<typeof NumberSettingsSchema>;
/** The `settings` of a `daterange` field. */
export type DateRangeSettings = z.infer<typeof DateRangeSettingsSchema>;
/** The `settings` of a `money` field. */
export type MoneySettings = z.infer<typeof MoneySettingsSchema>;
/** The `settings` of a `duration` field. */
export type DurationSettings = z.infer<typeof DurationSettingsSchema>;
