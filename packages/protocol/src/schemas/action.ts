import { z } from 'zod';

import { VISIT_ACTION, isBuiltInItemAction, isBuiltInLink } from '../constants';
import { AbilitiesSchema } from './common';
import { FieldSchema } from './field';
import { actionJsonRules } from './jsonRules';
import { LayoutNodeSchema } from './layout';

export const ActionScopeSchema = z.enum(['item', 'selection', 'resource']);

export const ActionPlacementSchema = z.enum(['row', 'toolbar', 'form', 'menu']);

export const ActionConfirmSchema = z.union([
    z.boolean(),
    z.looseObject({
        title: z.string().optional(),
        message: z
            .string()
            .optional()
            .meta({ description: 'ICU message. `{count}` is the number of items.' }),
        confirmLabel: z.string().optional(),
        cancelLabel: z.string().optional(),
    }),
]);

export const ActionSchema = z
    .looseObject({
        id: z.string().min(1),
        label: z.string().optional().meta({
            description:
                'Required, except for the built-in item actions (`show`, `edit`, `duplicate`, `delete`, `visit`), which the client labels in its locale.',
        }),
        icon: z.string().optional(),
        kind: z.enum(['server', 'link', 'client', 'flow']).default('server').meta({
            description:
                "`server` calls the action endpoint; `link` navigates; `client` runs a plugin handler; `flow` starts the flow of `flow` (decision 0132), or continues the user's open run of it.",
        }),
        scope: z.array(ActionScopeSchema).min(1),
        placement: z.array(ActionPlacementSchema).optional(),
        destructive: z.boolean().optional(),
        tone: z
            .string()
            .regex(/^[a-z0-9-]+$/)
            .optional()
            .meta({
                description:
                    'The color of its icon in rows and of its button in the header of an item (decision 0091): a tone of the theme, such as `info`. An action that destroys is always `danger`.',
            }),
        confirm: ActionConfirmSchema.optional(),
        fields: z
            .array(FieldSchema)
            .optional()
            .meta({ description: 'Parameters, shown in a modal.' }),
        layout: z.array(LayoutNodeSchema).optional(),
        queued: z
            .boolean()
            .optional()
            .meta({ description: 'The action always answers `202` with a run.' }),
        dryRun: z.boolean().optional().meta({
            description:
                'The backend answers dry runs of this action (`dryRun` in the request): lists ask it how many items of a query selection will be skipped. Without it, the UI never sends `dryRun`, since a backend that ignores it would run the action.',
        }),
        review: z.boolean().optional().meta({
            description:
                'The backend answers reviews of this action (`review` in the request, decision 0145): with the values of its parameters, what it will do, as rows in a table, without running it. The parameters dialog shows them between its parameters and its run. Without it, the UI never sends `review`, since a backend that ignores it would run the action.',
        }),
        undoable: z.boolean().optional().meta({
            description:
                'Its runs can be undone: the client runs it without a confirmation (unless it sets `confirm`), and shows "Undo" when its result has an `undo`. Above `UNDO_LIMIT` items (100), and for queued runs, the client confirms it first (decision 0063). The `delete` of a resource with a trash declares it, undone by `restore`.',
        }),
        related: z.boolean().optional().meta({
            description:
                'The action also runs on items that go with its items (decision 0137): its dry run lists them by group, in `related`, the request names the chosen ones, and each runs the action of the same id of its own resource. Only with `dryRun`, which the built-in `delete` has: the `delete` of a resource that declares related groups has it.',
        }),
        url: z
            .string()
            .optional()
            .meta({ description: '`link`: URL template, with `{id}` for the item.' }),
        route: z
            .string()
            .optional()
            .meta({ description: '`link`: name of a route in the definition.' }),
        newTab: z.boolean().optional().meta({
            description:
                '`link`: opens in a new tab, without access to the admin (`target="_blank"`, `rel="noopener noreferrer"`), such as the page of the item on the site.',
        }),
        component: z.string().optional().meta({ description: '`client`: the plugin handler.' }),
        flow: z.string().min(1).optional().meta({
            description:
                '`flow`: the id of a flow of the definition (decision 0132). Its scope is only `resource`, and its `abilities.run` is the `abilities.start` of the flow.',
        }),
        abilities: AbilitiesSchema.optional().meta({
            description: '`run`: whether the current user can run the action on the resource.',
        }),
    })
    .superRefine((action, context) => {
        const builtInLink = isBuiltInLink(action.id);
        if (builtInLink && action.kind !== 'link') {
            context.addIssue({
                code: 'custom',
                path: ['kind'],
                message: `The id \`${action.id}\` is reserved for the built-in link: its \`kind\` must be \`link\`.`,
            });
        }
        if (
            action.label === undefined &&
            !isBuiltInItemAction(action.id) &&
            action.id !== VISIT_ACTION
        ) {
            context.addIssue({
                code: 'custom',
                path: ['label'],
                message: 'An action needs a `label`.',
            });
        }
        if (
            action.kind === 'link' &&
            action.url === undefined &&
            action.route === undefined &&
            !builtInLink
        ) {
            context.addIssue({
                code: 'custom',
                message: 'A `link` action needs a `url` or a `route`.',
            });
        }
        if (action.kind === 'client' && action.component === undefined) {
            context.addIssue({ code: 'custom', message: 'A `client` action needs a `component`.' });
        }
        if (action.kind === 'flow') {
            if (action.flow === undefined) {
                context.addIssue({ code: 'custom', message: 'A `flow` action needs a `flow`.' });
            }
            if (action.scope.some((scope) => scope !== 'resource')) {
                context.addIssue({
                    code: 'custom',
                    path: ['scope'],
                    message: 'A `flow` action is on the whole resource: its scope is `resource`.',
                });
            }
        }
    })
    .meta({
        description: 'An operation on one item, a selection, or the whole resource.',
        ...actionJsonRules,
    });

export type ActionScope = z.infer<typeof ActionScopeSchema>;
export type ActionPlacement = z.infer<typeof ActionPlacementSchema>;
export type ActionConfirm = z.infer<typeof ActionConfirmSchema>;
export type Action = z.infer<typeof ActionSchema>;
/** An action as a backend writes it: `kind` defaults to `server`. */
export type ActionInput = z.input<typeof ActionSchema>;
