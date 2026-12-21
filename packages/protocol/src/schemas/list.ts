import { z } from 'zod';

import { MAX_PER_PAGE } from '../constants';
import { OptionSchema } from './common';

export const ColumnSchema = z
    .looseObject({
        field: z.string().min(1).optional().meta({ description: 'The field shown in the column.' }),
        id: z
            .string()
            .min(1)
            .optional()
            .meta({ description: 'Id of a column that is not a field.' }),
        label: z.string().optional(),
        display: z.string().optional().meta({ description: 'How the value is displayed.' }),
        sortable: z.boolean().optional(),
        width: z.union([z.number(), z.string()]).optional(),
        align: z.enum(['start', 'center', 'end']).optional(),
        hidden: z.boolean().optional().meta({
            description:
                'Not shown by default: the user can show it from the columns of the list (decision 0042).',
        }),
        hideable: z.boolean().optional().meta({
            description:
                '`false`: always shown, the user can move it but not hide it. Columns are hideable by default.',
        }),
    })
    .refine((column) => column.field !== undefined || column.id !== undefined, {
        message: 'A column needs a `field` or an `id`.',
    });

export const FilterSchema = z.looseObject({
    id: z
        .string()
        .min(1)
        .regex(/^(?!ids$)/, 'The filter id `ids` is reserved for the filter of every list on ids.')
        .meta({
            description:
                'Sent as `filter[id]`. `ids` is reserved: every list has a filter on the ids of its items, `filter[ids][]` (decision 0069).',
        }),
    type: z.string().min(1).meta({
        description:
            'Built-in: `text`, `select`, `toggle`, `date`, `date-range`, `relation`. A `toggle` is on with `filter[id]=true` (clients also read `1`, `on` and `yes` as on) and off without it. A `date-range` value is the bounds of a range: `filter[id][from]` and `filter[id][to]`, days (`2026-01-31`), both inclusive and both optional.',
    }),
    label: z.string().optional(),
    options: z.array(OptionSchema).optional(),
    resource: z.string().optional(),
    multiple: z.boolean().optional(),
    default: z.unknown().optional().meta({
        description:
            'The value the list opens with (decision 0144): a value, values for a `multiple` filter, or the bounds of a `date-range`. It applies to a query without filters or search, in the first request, the control and the chip, and the defaults alone are never written to the URL. A URL or a remembered view with a filter or a search opens as it says. Removing it shows every item, kept in the URL as an empty value (`filter[id]=`) that clients never send.',
    }),
    primary: z.boolean().optional().meta({
        description:
            'Shown first, in the toolbar of the list. The others are behind "More filters". Without any filter that sets it, the first 3 are shown first. `false` always puts a filter behind "More filters". A filter with a value always shows it, as a chip.',
    }),
    control: z.boolean().optional().meta({
        description:
            '`false`: no control in the toolbar of the list, nor behind "More filters". Its value still applies, set by a link or the URL, and shows as a chip that removes it (decision 0129). Defaults to `true`.',
    }),
    column: z.string().min(1).optional().meta({
        description:
            'The id of the column of the list this filter filters: while the filter has a value, the header of that column says so (decision 0127). Defaults to the id of the filter.',
    }),
});

export const ListCalendarSchema = z.looseObject({
    field: z
        .string()
        .min(1)
        .meta({ description: 'The `date` or `datetime` field each item is shown on the day of.' }),
    filter: z.string().min(1).optional().meta({
        description:
            "The id of the list's `date-range` filter on that field, through which the calendar asks for the days around a month. Defaults to the field's name.",
    }),
    perPage: z.number().int().positive().max(MAX_PER_PAGE).optional().meta({
        description:
            'How many items the calendar asks for a month, in one request. Defaults to 100, the most a page has.',
    }),
});

export const ListAggregatesSchema = z
    .looseObject({
        sum: z.array(z.string().min(1)).optional().meta({
            description:
                'Fields that can be summed (`measure=sum:{field}`): `number`, `range` and `duration` fields, and `money` fields of one `currency`.',
        }),
        groupBy: z.array(z.string().min(1)).optional().meta({
            description:
                'Fields whose values the items can be grouped by, in a `breakdown` (`group={field}`).',
        }),
        dates: z.array(z.string().min(1)).optional().meta({
            description:
                '`date` and `datetime` fields whose days, weeks or months the items can be grouped by, in a `series` (`group={period}:{field}`).',
        }),
    })
    .meta({
        description:
            'What `GET /resources/{resource}/aggregate` can count, sum and group by (decision 0084): nothing that is not declared.',
    });

export const ListDefinitionSchema = z.looseObject({
    columns: z.array(ColumnSchema).optional(),
    filters: z.array(FilterSchema).optional(),
    sorts: z
        .array(z.string().min(1))
        .optional()
        .meta({ description: 'Fields the list can be sorted by.' }),
    defaultSort: z
        .string()
        .optional()
        .meta({ description: 'Same format as the `sort` query parameter: `-published_at,title`.' }),
    search: z.boolean().optional().meta({ description: 'Whether the `q` parameter is supported.' }),
    layouts: z.array(z.string().min(1)).optional().meta({
        description:
            'The layouts the list offers, the first being the default. Built in: `table`, `cards`, `gallery` (on the `itemImage` of the resource) and `calendar` (with `calendar`).',
    }),
    perPage: z
        .number()
        .int()
        .positive()
        .max(MAX_PER_PAGE)
        .optional()
        .meta({ description: 'Items per page. At most 100: backends cap `perPage` there.' }),
    perPageOptions: z.array(z.number().int().positive().max(MAX_PER_PAGE)).optional().meta({
        description:
            'The page sizes the user chooses from, with `perPage`. Defaults to 10, 20, 50 and 100. A page size the browser remembers that is no longer offered falls back to `perPage`.',
    }),
    pagination: z.enum(['pages', 'cursor']).optional().meta({
        description:
            "`pages` (the default): numbered pages, with a total. `cursor`: the list follows `nextCursor` of each page with the `cursor` parameter, without page numbers, for large lists that the backend can't count (decision 0039).",
    }),
    inlineEdit: z.array(z.string().min(1)).optional().meta({
        description:
            'Fields that columns edit in place, on items that can be updated: `text`, `number`, `select`, `boolean` and `date`. Each change is a `PATCH` with the one field and `If-Match` (decision 0043).',
    }),
    selectable: z.boolean().optional(),
    calendar: ListCalendarSchema.optional().meta({
        description:
            'The calendar of the list: the items of a month on the days of a date field, asked for through a `date-range` filter instead of pages (decision 0044).',
    }),
    aggregates: ListAggregatesSchema.optional().meta({
        description:
            'The fields that `GET /resources/{resource}/aggregate` sums and groups by (decision 0084). Without it, the resource has no aggregates.',
    }),
});

export type Column = z.infer<typeof ColumnSchema>;
export type Filter = z.infer<typeof FilterSchema>;
export type ListDefinition = z.infer<typeof ListDefinitionSchema>;
export type ListCalendar = z.infer<typeof ListCalendarSchema>;
export type ListAggregates = z.infer<typeof ListAggregatesSchema>;
