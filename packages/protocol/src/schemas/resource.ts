import { z } from 'zod';

import { ActionSchema } from './action';
import { AbilitiesSchema } from './common';
import { FieldSchema } from './field';
import { LayoutNodeSchema } from './layout';
import { ListDefinitionSchema } from './list';
import { OverviewPeriodSchema, WidgetSchema } from './widget';

export const ResourceFeaturesSchema = z.looseObject({
    drafts: z.boolean().optional(),
    revisions: z.boolean().optional(),
    preview: z
        .union([
            z.null(),
            z.looseObject({
                mode: z.enum(['component', 'iframe']),
                component: z
                    .string()
                    .optional()
                    .meta({ description: '`component`: the plugin preview.' }),
            }),
        ])
        .optional(),
    search: z.boolean().optional().meta({
        description:
            'Whether the resource is in the global search. Defaults to whether its list has a search (`list.search`).',
    }),
});

export const ResourceTypeSchema = z
    .looseObject({
        id: z.string().min(1).meta({
            description: 'The `type` of the items of this type, which the client sends on create.',
        }),
        label: z.string().meta({
            description:
                'The name of the type: the title of its create form and of its choice when creating.',
        }),
        description: z
            .string()
            .optional()
            .meta({ description: 'A line under the label, in the choice of a type.' }),
        icon: z.string().optional(),
        // The return type is written out so that declaration files name `Field`.
        get fields(): z.ZodArray<typeof FieldSchema> {
            return z.array(FieldSchema).meta({
                description:
                    "The type's own fields, after those of the resource. The resource's `form.layout` can name them: forms of the other types leave them out.",
            });
        },
        abilities: AbilitiesSchema.optional().meta({
            description:
                '`create: false`: the type is not offered when creating, and the backend refuses to create one (a singleton such as the home page). Its items can still be edited.',
        }),
    })
    .meta({
        description:
            'A type of the items of a resource (decision 0077): the items of a type have the fields of the resource and its own.',
    });

export const SummaryPeriodSchema = OverviewPeriodSchema.extend({
    filter: z.string().min(1).optional().meta({
        description:
            "The id of the list's `date-range` filter that the period sets. Defaults to the first `date-range` filter of the list.",
    }),
}).meta({
    description:
        "The period of a summary (decision 0084): the list's own `date-range` filter, so choosing it filters the rows too.",
});

export const ResourceSummarySchema = z
    .looseObject({
        widgets: z.array(WidgetSchema).meta({
            description:
                "The widgets of the summary for the user, in order, drawn above the list in the grid of a dashboard. Widgets on this resource get the list's current filters and search, unless `settings.followsList` is `false`. Widgets with data of their own are fed by `GET /dashboard/widgets/{widget}?resource={resource}`, with the filters and the search of the list.",
        }),
        list: z.enum(['collapsed']).optional().meta({
            description:
                '`collapsed`: the resource opens on its summary, with its list folded under it behind "Show the N items". Without it, the list is shown under the summary.',
        }),
        period: SummaryPeriodSchema.optional(),
    })
    .meta({
        description:
            'Widgets above the list of a resource, which follow its filters and its search (decision 0084).',
    });

export const ResourceShowSchema = z
    .looseObject({
        widgets: z.array(WidgetSchema).optional().meta({
            description:
                'The widgets of the page of an item, for the user, in order, in the grid of a dashboard (decision 0123). The same for every item: one that does not apply to an item is hidden for it (`hideEmpty`, or refused with a `404`). Widgets with data of their own are fed by `GET /resources/{resource}/{id}/widgets/{widget}`, with the period of the page; widgets on a resource (`settings.resource`) read it as on any page, not filtered by the item.',
        }),
        period: OverviewPeriodSchema.optional().meta({
            description:
                'The period of the page of an item, chosen in its header and kept in the URL (`?period=30d`), as on a dashboard page (decision 0084). Without it, no period.',
        }),
        fields: z.boolean().optional().meta({
            description:
                "`false` leaves the item's fields out of its page. Without it, the page shows them under its widgets, as the panel of the item does.",
        }),
    })
    .meta({
        description:
            'What the page of an item draws, at the show route, for a resource with `"open": "show"` (decision 0123): its widgets, its period and its fields. Every property is optional: without widgets, it is the read-only page of the item\'s fields. Clients read it only with `"open": "show"`.',
    });

export const ResourceSchema = z
    .looseObject({
        id: z.string().min(1),
        kind: z.string().min(1).optional().meta({
            description:
                "What the resource is. `media`: a library of media (decision 0026), with a `file` field and a `media` on each item. Without it, an ordinary resource. Clients treat a kind they don't know as an ordinary resource.",
        }),
        label: z.looseObject({ singular: z.string(), plural: z.string() }),
        description: z.string().optional().meta({
            description:
                'One sentence that says what the resource holds and when to use it, in the language of the user (decision 0106): for agents, which `describe` answers it to, and for people, where the app shows it.',
        }),
        help: z.string().optional().meta({
            description:
                "How the resource works, for people who use it, in the language of the user (decision 0134): what its items are for, where they come from, and how its types differ, which `description` doesn't say. Plain text: paragraphs separated by a blank line, and lines that start with `- ` as a list. Clients show it behind a help button in the header of the list and of the form, not on the page.",
        }),
        icon: z.string().optional(),
        parent: z.string().min(1).optional().meta({
            description:
                'The page of `pages` that the list of the resource belongs to (decision 0093), such as the dashboard page that a log is reached from: the app shows it above the title of the list and of its items, and keeps it current in the menus when the resource is not in them. Not `home`, nor a page with `params`.',
        }),
        itemTitle: z
            .string()
            .optional()
            .meta({ description: 'The field used as the title of an item, in lists and pickers.' }),
        itemSubtitle: z.string().optional().meta({
            description:
                'The field shown under the title of an item, on one line, in lists, search results, cards and pickers (decision 0140): who or what the item is for, when its title is a number or a code.',
        }),
        itemImage: z.string().optional().meta({
            description:
                "The field that holds the image of an item (a media, a file or a URL), in search results, pickers, the gallery and the thumbnails of the table. Defaults to the item's `media` in a resource of kind `media` (decision 0061).",
        }),
        itemStatus: z.string().optional().meta({
            description:
                "The field that holds the state of an item (Draft, Archived), usually a `select` whose options have tones: its label, in its option's tone, shows as a badge next to the item's title in relation pickers and cards (decision 0103).",
        }),
        open: z
            .union([z.enum(['panel', 'edit', 'show']), z.string().min(1)])
            .optional()
            .meta({
                description:
                    "Where an item's title goes, in its list and wherever the app links to the item (decision 0082). `edit`, the default: its edit form, and the show route redirects there. An item the user can't update still opens in the panel. `panel`: the show route, with the item's details in a panel next to the list, for items read more than edited, or shown with their preview. `page:{page}` (decision 0120): a page of `pages` with one param, which gets the id of the item, with the period of the list; without that page for the user, or with `abilities.view: false`, clients open the item as with `edit`; a backend that knows the user has no such page sends `edit` or `panel` instead. `show` (decision 0123): the show route is the page of the item, full width, with the widgets, the period and the fields of `show`, and every link to the item goes there; the panel is not used. Clients treat a value they don't know as `edit`, so an older client opens the form.",
            }),
        itemActions: z.array(z.string().min(1)).optional().meta({
            description:
                "The built-in item actions the resource shows, in their order (decision 0040): some of `show`, `edit`, `duplicate` and `delete`. Defaults to all four. Each one is shown on the items whose abilities allow it (`view`, `update`, `duplicate`, `delete`). `[]` shows none. Clients ignore ids they don't know.",
        }),
        fields: z.array(FieldSchema),
        form: z
            .looseObject({
                layout: z.array(LayoutNodeSchema).optional(),
                languageSwitch: z.boolean().optional().meta({
                    description:
                        "One language switch above the form's fields, which sets the language of every localized field at once, the user's choice remembered by the browser (decision 0108). Without it, or with `false`, each localized field has its own switch only. Clients show it when the form has localized fields and the definition more than one locale.",
                }),
            })
            .optional(),
        list: ListDefinitionSchema.optional(),
        actions: z.array(ActionSchema).optional(),
        createFlows: z.array(z.string().min(1)).min(1).optional().meta({
            description:
                'Flows that the create button of its list offers, in a menu next to it, in addition to the create page (decision 0132): ids of `flows`, usually flows over one item of the resource. The button still opens the create page.',
        }),
        abilities: AbilitiesSchema.optional(),
        features: ResourceFeaturesSchema.optional(),
        types: z.array(ResourceTypeSchema).optional().meta({
            description:
                "The types of the resource's items, each with fields of its own (decision 0077). Each item has a `type`, set when it is created, among their ids.",
        }),
        show: ResourceShowSchema.optional(),
        summary: ResourceSummarySchema.optional().meta({
            description:
                'Widgets above the list, which follow its filters and its search (decision 0084).',
        }),
        settings: z.record(z.string(), z.unknown()).optional(),
    })
    .meta({ description: 'A set of items managed in the admin.' });

export type ResourceFeatures = z.infer<typeof ResourceFeaturesSchema>;
export type ResourceType = z.infer<typeof ResourceTypeSchema>;
export type SummaryPeriod = z.infer<typeof SummaryPeriodSchema>;
export type ResourceSummary = z.infer<typeof ResourceSummarySchema>;
export type ResourceShow = z.infer<typeof ResourceShowSchema>;
export type Resource = z.infer<typeof ResourceSchema>;
/** A resource as a backend writes it, before defaults are applied. */
export type ResourceInput = z.input<typeof ResourceSchema>;
