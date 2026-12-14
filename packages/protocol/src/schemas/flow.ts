import { z } from 'zod';

import { AbilitiesSchema, IdSchema, RouteReferenceSchema } from './common';
import { FieldSchema } from './field';
import { flowStepJsonRules } from './jsonRules';
import { LayoutNodeSchema } from './layout';

export const FlowStepSchema = z
    .looseObject({
        id: z
            .string()
            .min(1)
            .meta({ description: 'Unique in its flow: the `{step}` of its routes.' }),
        label: z.string().meta({ description: 'Its name in the progress, and its title.' }),
        description: z.string().optional().meta({ description: 'A line under its title.' }),
        fields: z.array(FieldSchema).optional().meta({
            description:
                'The fields of its form, drawn by the form engine with their client validation. Not with `component`.',
        }),
        layout: z.array(LayoutNodeSchema).optional(),
        component: z.string().min(1).optional().meta({
            description:
                "A step that is not a form, drawn by a component of the app's plugins, which submits the step or skips it (an explanation, a connection to another service, a wait). Not with `fields`.",
        }),
        optional: z.boolean().optional().meta({
            description:
                'The user can skip it ("Skip"). A required step can only be passed over by the server.',
        }),
        submitLabel: z.string().optional().meta({
            description:
                'The label of the button that submits it: "Create the edition". Defaults to Continue, and Finish on the last step.',
        }),
    })
    .superRefine((step, context) => {
        if (step.fields !== undefined && step.component !== undefined) {
            context.addIssue({
                code: 'custom',
                path: ['component'],
                message: 'A step has `fields` or a `component`, not both.',
            });
        }
        if (step.fields === undefined && step.component === undefined) {
            context.addIssue({
                code: 'custom',
                path: ['fields'],
                message: 'A step needs `fields` or a `component`.',
            });
        }
    })
    .meta({
        description: 'A step of a flow (decision 0132): a form, or a component of a plugin.',
        ...flowStepJsonRules,
    });

export const FlowSchema = z
    .looseObject({
        id: z
            .string()
            .min(1)
            .meta({ description: 'Unique in the definition: the `{flow}` of its routes.' }),
        label: z.string().meta({
            description:
                'The name of the task, in the places that start it and as the title of its page: "New edition".',
        }),
        icon: z.string().optional(),
        description: z.string().optional(),
        steps: z.array(FlowStepSchema).min(1).meta({
            description:
                'Every step, in order: the progress shows them all from the start. Their values come from the run.',
        }),
        resumable: z.boolean().optional().meta({
            description:
                'Whether a run left open can be continued later (the default). With `false`, leaving the flow cancels its run, keeping what it saved.',
        }),
        abilities: AbilitiesSchema.optional().meta({
            description:
                "`start`: whether the user can start the flow. The backend sets it to `false` when a required step saves into a resource the user can't create in or update.",
        }),
    })
    .superRefine((flow, context) => {
        const ids = new Set<string>();
        flow.steps.forEach((step, index) => {
            if (ids.has(step.id)) {
                context.addIssue({
                    code: 'custom',
                    path: ['steps', index, 'id'],
                    message: `Duplicate step id \`${step.id}\`.`,
                });
            }
            ids.add(step.id);
        });
    })
    .meta({
        description:
            'A guided flow (decision 0132): a task in several steps, each a form that the backend saves when it is submitted, into one or several resources.',
    });

export const FlowRunItemSchema = z
    .looseObject({
        resource: z.string().min(1),
        id: IdSchema,
        title: z.string().nullable().optional().meta({
            description: 'The title of the item, as its `itemTitle` gives it, for its card.',
        }),
    })
    .meta({ description: 'An item that a step of a run saved.' });

export const FlowRunStepSchema = z
    .looseObject({
        id: z.string().min(1).meta({ description: 'The id of a step of the flow.' }),
        status: z.enum(['done', 'skipped']).nullable().meta({
            description: '`done`, `skipped`, or `null` while it is to do.',
        }),
        reason: z.enum(['user', 'forbidden', 'done']).optional().meta({
            description:
                "Why a step is `skipped`: the user skipped it (`user`), the user can't do it (`forbidden`), or the server passed over it because it has nothing to do (`done`). The user can only go back to a step they skipped.",
        }),
        values: z.record(z.string(), z.unknown()).optional().meta({
            description:
                'The values of its form: the starting values the server computes for the current step and those after it that it reached, the values the run holds for a step already done (read again from its item when it saved one).',
        }),
        items: z.array(FlowRunItemSchema).optional().meta({ description: 'The items it saved.' }),
    })
    .meta({ description: 'Where a step of a run stands.' });

export const FlowLinkSchema = z
    .looseObject({
        label: z.string(),
        to: z.union([z.string(), RouteReferenceSchema]).meta({
            description: 'A URL, or a route of the definition.',
        }),
    })
    .meta({ description: 'A link of the end screen of a flow: "Open the selection".' });

export const FlowResultSchema = z
    .looseObject({
        message: z
            .string()
            .optional()
            .meta({ description: 'What the end screen says, translated.' }),
        links: z.array(FlowLinkSchema).optional(),
    })
    .meta({
        description: 'What the end screen of a finished run shows, besides the items it saved.',
    });

export const FlowRunStatusSchema = z.enum(['open', 'finished', 'cancelled']);

export const FlowRunSummarySchema = z
    .looseObject({
        id: IdSchema,
        flow: z.string().min(1),
        status: FlowRunStatusSchema,
        step: z.string().min(1).nullable().meta({
            description:
                'The id of the current step, or `null` once the run is finished or cancelled.',
        }),
        createdAt: z.string().optional(),
        updatedAt: z.string().optional(),
        expiresAt: z.string().nullable().optional().meta({
            description:
                'When an open run is cancelled if it is left, keeping what it saved, and how long a finished one is kept. `null`: never.',
        }),
    })
    .meta({
        description:
            'A run of a flow, without its steps: for the places that offer to continue it ("Continue · Step 2 of 3").',
    });

export const FlowRunSchema = FlowRunSummarySchema.extend({
    steps: z.array(FlowRunStepSchema).meta({
        description: 'Every step of the flow, in its order.',
    }),
    discardable: z.boolean().optional().meta({
        description:
            'Whether cancelling it can delete what its steps saved (`DELETE …?discard=1`): something was saved, and every step that saved something can undo it. Cancel then offers "Delete them" next to "Keep them".',
    }),
    result: FlowResultSchema.optional().meta({ description: 'Set once the run is finished.' }),
}).meta({
    description:
        "A user's run of a flow (decision 0132): the server's record of where they stand, what each step saved, and the values of its steps. It belongs to the user who started it.",
});

export const FlowRunResponseSchema = z.looseObject({ run: FlowRunSchema });

export const FlowRunsResponseSchema = z.looseObject({
    data: z.array(FlowRunSummarySchema).meta({ description: 'The newest first.' }),
});

export const FlowStepRequestSchema = z
    .looseObject({
        values: z.record(z.string(), z.unknown()).optional().meta({
            description: 'The values of the form of the step.',
        }),
        skip: z.boolean().optional().meta({
            description: 'Skips an `optional` step instead of submitting it.',
        }),
    })
    .meta({ description: 'Submits a step of a run, or skips it.' });

export type FlowStep = z.infer<typeof FlowStepSchema>;
export type Flow = z.infer<typeof FlowSchema>;
export type FlowRunItem = z.infer<typeof FlowRunItemSchema>;
export type FlowRunStep = z.infer<typeof FlowRunStepSchema>;
export type FlowLink = z.infer<typeof FlowLinkSchema>;
export type FlowResult = z.infer<typeof FlowResultSchema>;
export type FlowRunStatus = z.infer<typeof FlowRunStatusSchema>;
export type FlowRunSummary = z.infer<typeof FlowRunSummarySchema>;
export type FlowRun = z.infer<typeof FlowRunSchema>;
export type FlowRunResponse = z.infer<typeof FlowRunResponseSchema>;
export type FlowRunsResponse = z.infer<typeof FlowRunsResponseSchema>;
export type FlowStepRequest = z.infer<typeof FlowStepRequestSchema>;
