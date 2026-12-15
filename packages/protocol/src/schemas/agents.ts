// The tools that agents work through, as their user (decisions 0090, 0106 and 0115).
import { z } from 'zod';

import { SEARCH_MAX_LIMIT } from '../search';
import { ActionScopeSchema } from './action';
import {
    ActionResultSchema,
    ItemSchema,
    ListResponseSchema,
    RelatedItemsSchema,
    SearchResponseSchema,
    SelectionSchema,
} from './api';
import { AbilitiesSchema, IdSchema, OptionSchema } from './common';
import { DefinitionContextSchema } from './definition';
import { FilterSchema } from './list';

/** The tools of an MCP server of Panneau, and whether each one writes (decisions 0106 and 0115). */
export const AGENT_TOOLS = {
    describe: { writes: false },
    find_items: { writes: false },
    get_item: { writes: false },
    save_item: { writes: true },
    run_action: { writes: true },
    upload_file: { writes: true },
} as const;
export type AgentToolName = keyof typeof AGENT_TOOLS;

/** The most items a page of `find_items` holds. */
export const AGENT_MAX_PER_PAGE = 50;

export const AgentDescribePartSchema = z.enum(['fields', 'list', 'actions']);

export const AgentFieldSchema = z
    .looseObject({
        name: z.string().min(1),
        type: z.string().min(1),
        label: z.string().optional(),
        help: z.string().optional(),
        localized: z.boolean().optional().meta({
            description: 'The value is an object keyed by locale, one per locale of the content.',
        }),
        required: z
            .union([z.boolean(), z.enum(['create', 'update'])])
            .optional()
            .meta({
                description:
                    '`create` or `update`: the value is required only when the item is created, or only when it is changed.',
            }),
        multiple: z.boolean().optional().meta({ description: 'The value is a list.' }),
        createOnly: z
            .boolean()
            .optional()
            .meta({ description: 'Only set when the item is created: changes ignore it.' }),
        updateOnly: z
            .boolean()
            .optional()
            .meta({ description: 'Only set when the item is changed: creating ignores it.' }),
        readOnly: z.boolean().optional().meta({
            description: '`save_item` ignores its value: read-only, or not editable by the user.',
        }),
        options: z.array(OptionSchema).optional(),
        resource: z
            .union([z.string().min(1), z.array(z.string().min(1))])
            .optional()
            .meta({ description: 'The resource of a relation, whose item ids the value holds.' }),
        example: z.unknown().optional().meta({
            description:
                'An example of the value `save_item` takes, given by the fields whose value is not a plain scalar (a `money`, a `daterange`, an `address`, a `link`).',
        }),
        // The return types are written out so that declaration files keep the recursion.
        get fields(): z.ZodOptional<z.ZodArray<typeof AgentFieldSchema>> {
            return z.array(AgentFieldSchema).optional().meta({
                description: 'The fields of the value of a group, or of each item of a repeater.',
            });
        },
        get types(): z.ZodOptional<z.ZodArray<typeof AgentBlockTypeSchema>> {
            return z.array(AgentBlockTypeSchema).optional().meta({
                description:
                    'A repeater of blocks: the types of block it takes. Each block of its value has the `type` of one of their ids.',
            });
        },
    })
    .meta({ description: 'A field, as an agent reads it: what it takes, not how it is shown.' });

export const AgentBlockTypeSchema = z.looseObject({
    id: z.string().min(1),
    label: z.string(),
    get fields(): z.ZodArray<typeof AgentFieldSchema> {
        return z.array(AgentFieldSchema);
    },
});

export const AgentActionSchema = z
    .looseObject({
        id: z.string().min(1),
        label: z.string(),
        scope: z.array(ActionScopeSchema).min(1),
        fields: z
            .array(AgentFieldSchema)
            .optional()
            .meta({ description: 'The `values` it takes.' }),
        destructive: z.boolean().optional(),
        undoable: z.boolean().optional(),
        dryRun: z.boolean().optional().meta({ description: '`run_action` takes `dryRun`.' }),
        related: z.boolean().optional().meta({
            description:
                'Its dry run lists the items that go with the selection, and `run_action` takes the chosen ones in `related` (decision 0137). A call whose dry run finds some answers `confirmation_required`.',
        }),
        confirmation: z.boolean().optional().meta({
            description:
                'A first call answers `confirmation_required` whatever its selection: the action has a `confirm`, or destroys and can not be undone.',
        }),
    })
    .meta({
        description:
            'An action the user can run, declared or built in (`delete`, `restore`, `duplicate`).',
    });

export const AgentResourceDescriptionSchema = z
    .looseObject({
        id: z.string().min(1),
        label: z.looseObject({ singular: z.string(), plural: z.string() }),
        description: z.string().optional(),
        fields: z.array(AgentFieldSchema).optional(),
        types: z
            .array(
                z.looseObject({
                    id: z.string().min(1),
                    label: z.string(),
                    description: z.string().optional(),
                    fields: z.array(AgentFieldSchema),
                }),
            )
            .optional()
            .meta({
                description:
                    'With `fields`, for a resource with types: the `type` an item is created with, and its own fields.',
            }),
        list: z
            .looseObject({
                filters: z.array(FilterSchema).optional(),
                sorts: z.array(z.string().min(1)).optional(),
                defaultSort: z.string().optional().meta({
                    description: 'The `sort` of `find_items` without one: `-published_at`.',
                }),
                search: z.boolean().optional().meta({ description: '`find_items` takes `q`.' }),
            })
            .optional(),
        actions: z.array(AgentActionSchema).optional(),
        abilities: z.record(z.string(), z.boolean()).optional().meta({
            description:
                'What the user can do with the resource, by ability (`viewAny`, `create`).',
        }),
    })
    .meta({
        description:
            'A resource, as `describe` answers it to an agent (decision 0106): no layout, columns, icons or placements. Only the `parts` asked for, all of them by default.',
    });

export const AgentResourceSummarySchema = z.looseObject({
    id: z.string().min(1),
    label: z.looseObject({ singular: z.string(), plural: z.string() }),
    description: z.string().optional(),
    abilities: z.looseObject({ viewAny: z.boolean(), create: z.boolean() }),
});

const issue = (context: z.core.$RefinementCtx, path: string, message: string) =>
    context.addIssue({ code: 'custom', path: [path], message });

const values = z.record(z.string(), z.unknown());

export const AgentDescribeArgumentsSchema = z
    .strictObject({
        resource: z.string().min(1).optional(),
        parts: z.array(AgentDescribePartSchema).min(1).optional(),
    })
    .superRefine((args, context) => {
        if (args.parts !== undefined && args.resource === undefined) {
            issue(context, 'parts', '`parts` describes a resource: it needs a `resource`.');
        }
    });

export const AgentResourceListSchema = z.looseObject({
    resources: z.array(AgentResourceSummarySchema),
    context: DefinitionContextSchema.optional().meta({
        description: 'The context the connection was made for (decision 0045).',
    }),
});

export const AgentDescribeResultSchema = z.union([
    AgentResourceListSchema,
    AgentResourceDescriptionSchema,
]);

export const AgentFindItemsArgumentsSchema = z
    .strictObject({
        resource: z.string().min(1).optional(),
        q: z.string().optional(),
        limit: z.number().int().positive().max(SEARCH_MAX_LIMIT).optional(),
        filter: values.optional().meta({ description: 'By filter id, as `filter` of the list.' }),
        sort: z.string().min(1).optional().meta({ description: 'As `sort`: `-published_at`.' }),
        page: z.number().int().positive().optional(),
        cursor: z.string().min(1).optional(),
        perPage: z.number().int().positive().max(AGENT_MAX_PER_PAGE).optional(),
        fields: z.array(z.string().min(1)).min(1).optional().meta({
            description: "The fields of each item. Defaults to those of the list's columns.",
        }),
    })
    .superRefine((args, context) => {
        if (args.resource === undefined) {
            if (args.q === undefined) {
                issue(context, 'q', 'The global search needs `q`.');
            }
            (['filter', 'sort', 'page', 'cursor', 'perPage', 'fields'] as const).forEach((key) => {
                if (args[key] !== undefined) {
                    issue(context, key, `\`${key}\` lists a resource: it needs a \`resource\`.`);
                }
            });
            return;
        }
        if (args.limit !== undefined) {
            issue(context, 'limit', '`limit` is for the global search: use `perPage`.');
        }
        if (args.page !== undefined && args.cursor !== undefined) {
            issue(context, 'cursor', 'A page is asked by `page` or by `cursor`, not both.');
        }
    });

export const AgentListItemSchema = ItemSchema.extend({
    abilities: AbilitiesSchema.optional().meta({
        description: 'Left out by `find_items`, to keep lists light: `get_item` gives them.',
    }),
}).meta({
    description:
        'An item, as `find_items` answers it: its `id`, `version` and the fields asked for, without its abilities.',
});

export const AgentFindItemsResultSchema = z.union([
    ListResponseSchema.extend({ data: z.array(AgentListItemSchema) }),
    SearchResponseSchema.extend({
        data: z.array(
            SearchResponseSchema.shape.data.element.extend({ items: z.array(AgentListItemSchema) }),
        ),
    }),
]);

export const AgentGetItemArgumentsSchema = z.strictObject({
    resource: z.string().min(1),
    id: IdSchema,
    fields: z.array(z.string().min(1)).min(1).optional(),
});

export const AgentSaveItemArgumentsSchema = z
    .strictObject({
        resource: z.string().min(1),
        id: IdSchema.optional().meta({
            description: 'The item to change. Without it, creates one.',
        }),
        version: z.string().nullable().optional().meta({
            description: 'With `id`, required: the `version` of the item the agent read.',
        }),
        type: z.string().min(1).optional().meta({
            description: 'Without `id`, in a resource with types: the type of the new item.',
        }),
        values: values.meta({
            description:
                'By field. Each value replaces the whole value of its field, a group or a repeater too: the fields left out keep theirs.',
        }),
    })
    .superRefine((args, context) => {
        if (args.id !== undefined && args.version === undefined) {
            issue(context, 'version', 'Changing an item needs the `version` it was read at.');
        }
        if (args.id === undefined && args.version !== undefined) {
            issue(context, 'version', '`version` is for changing an item: it needs an `id`.');
        }
        if (args.id !== undefined && args.type !== undefined) {
            issue(context, 'type', 'The type of an item is set when it is created.');
        }
    });

export const AgentRunActionArgumentsSchema = z.strictObject({
    resource: z.string().min(1),
    action: z.string().min(1),
    selection: SelectionSchema.optional().meta({
        description: 'Omitted for actions on the whole resource.',
    }),
    values: values.optional(),
    dryRun: z.boolean().optional(),
    related: RelatedItemsSchema.optional().meta({
        description:
            'For an action with `related`: the items that go with the selection to run it on too, by group, among those of its dry run (decision 0137).',
    }),
    confirmation: z.string().min(1).optional().meta({
        description:
            'The `confirmation` of a `confirmation_required` answer: runs what it previewed, with the same arguments, within 5 minutes.',
    }),
});

export const AgentConfirmationRequiredSchema = z
    .looseObject({
        status: z.literal('confirmation_required'),
        message: z.string(),
        preview: ActionResultSchema.extend({
            count: z.number().int().nonnegative().optional().meta({
                description: 'Without a dry run: how many items the selection holds.',
            }),
        }).meta({ description: 'The result of the dry run, or the count of the selection.' }),
        confirmation: z.string().min(1),
    })
    .meta({
        description:
            'The action did not run: the agent shows `message` and `preview` to its user, then calls again with `confirmation`.',
    });

export const AgentRunActionResultSchema = z.union([
    AgentConfirmationRequiredSchema,
    ActionResultSchema.extend({
        item: ItemSchema.optional().meta({ description: '`duplicate`: the copy.' }),
    }),
]);

export const AgentUploadFileArgumentsSchema = z
    .strictObject({
        resource: z.string().min(1).optional().meta({
            description:
                'The id of the media library, a resource of kind `media`. Not needed when the user can add files to one library only.',
        }),
        name: z.string().min(1).max(255).meta({
            description: 'The name of the file, with its extension: `cover.png`.',
        }),
        values: values.optional().meta({
            description:
                'The other fields of the media, by field, as in `save_item`. Not its `file`: it is the body of the `PUT`.',
        }),
    })
    .superRefine((args, context) => {
        if (args.values !== undefined && Object.hasOwn(args.values, 'file')) {
            issue(context, 'values', 'The file is the body of the `PUT`, not a value.');
        }
    });

export const AgentUploadFileResultSchema = z
    .looseObject({
        resource: z.string().min(1).meta({ description: 'The media library the file goes to.' }),
        name: z.string().min(1),
        method: z.literal('PUT'),
        url: z.string().min(1).meta({
            description:
                'A temporary signed URL of the backend, which needs no token. Each `PUT` to it makes a media, until it expires.',
        }),
        expiresIn: z.number().int().positive().meta({
            description: 'How long the `url` is valid, in seconds.',
        }),
    })
    .meta({
        description:
            'Where to send the file (decision 0115): the agent sends it as the body of one `PUT` to `url`, which answers `201` with the new media as `get_item` gives it, or a `Problem`. The `id` of the media is the value of a `media` field in `save_item`.',
    });

/** The schemas of each tool, which `createAgentsJsonSchema` writes to `agents.schema.json`. */
export const agentToolSchemas = {
    describe: { arguments: AgentDescribeArgumentsSchema, result: AgentDescribeResultSchema },
    find_items: { arguments: AgentFindItemsArgumentsSchema, result: AgentFindItemsResultSchema },
    get_item: { arguments: AgentGetItemArgumentsSchema, result: ItemSchema },
    save_item: { arguments: AgentSaveItemArgumentsSchema, result: ItemSchema },
    run_action: { arguments: AgentRunActionArgumentsSchema, result: AgentRunActionResultSchema },
    upload_file: { arguments: AgentUploadFileArgumentsSchema, result: AgentUploadFileResultSchema },
} satisfies Record<AgentToolName, { arguments: z.ZodType; result: z.ZodType }>;

export type AgentDescribePart = z.infer<typeof AgentDescribePartSchema>;
export type AgentField = z.infer<typeof AgentFieldSchema>;
export type AgentBlockType = z.infer<typeof AgentBlockTypeSchema>;
export type AgentAction = z.infer<typeof AgentActionSchema>;
export type AgentResourceDescription = z.infer<typeof AgentResourceDescriptionSchema>;
export type AgentResourceSummary = z.infer<typeof AgentResourceSummarySchema>;
export type AgentResourceList = z.infer<typeof AgentResourceListSchema>;
export type AgentDescribeArguments = z.infer<typeof AgentDescribeArgumentsSchema>;
export type AgentDescribeResult = z.infer<typeof AgentDescribeResultSchema>;
export type AgentFindItemsArguments = z.infer<typeof AgentFindItemsArgumentsSchema>;
export type AgentListItem = z.infer<typeof AgentListItemSchema>;
export type AgentFindItemsResult = z.infer<typeof AgentFindItemsResultSchema>;
export type AgentGetItemArguments = z.infer<typeof AgentGetItemArgumentsSchema>;
export type AgentSaveItemArguments = z.infer<typeof AgentSaveItemArgumentsSchema>;
export type AgentRunActionArguments = z.infer<typeof AgentRunActionArgumentsSchema>;
export type AgentConfirmationRequired = z.infer<typeof AgentConfirmationRequiredSchema>;
export type AgentRunActionResult = z.infer<typeof AgentRunActionResultSchema>;
export type AgentUploadFileArguments = z.infer<typeof AgentUploadFileArgumentsSchema>;
export type AgentUploadFileResult = z.infer<typeof AgentUploadFileResultSchema>;
