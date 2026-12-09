import { z } from 'zod';

import { ConditionSchema } from './common';

export const LayoutNodeSchema = z
    .looseObject({
        type: z
            .string()
            .min(1)
            .meta({ description: 'A built-in node type, or a type provided by a plugin.' }),
        name: z.string().min(1).optional().meta({ description: '`field`: the name of the field.' }),
        label: z
            .string()
            .optional()
            .meta({ description: '`section`, `tab`, `sidebar`: the title.' }),
        description: z.string().optional(),
        text: z.string().optional().meta({ description: '`text`: a static paragraph.' }),
        component: z
            .string()
            .optional()
            .meta({ description: '`component`: a component provided by a plugin.' }),
        panel: z.string().min(1).optional().meta({
            description:
                '`sidebar`: the panel it is, by name: a built-in panel (`save`, `errors`, `publication`, `actions`, `usages`) or one provided by a plugin. Without its component, the node renders its children.',
        }),
        props: z.record(z.string(), z.unknown()).optional(),
        width: z
            .number()
            .int()
            .min(1)
            .max(12)
            .optional()
            .meta({ description: 'Width on a 12-column grid, inside a `row`.' }),
        collapsible: z.boolean().optional(),
        collapsed: z.boolean().optional(),
        visibleWhen: ConditionSchema.optional(),
        // The return type is written out so that declaration files keep the recursion.
        get children(): z.ZodOptional<z.ZodArray<typeof LayoutNodeSchema>> {
            return z.array(LayoutNodeSchema).optional();
        },
    })
    .meta({
        description:
            'A node of a form layout. Containers (`row`, `column`, `section`, `tabs`, `tab`, `sidebar`) have `children`. Fields that no node references are appended at the end of the form.',
    });

export type LayoutNode = z.infer<typeof LayoutNodeSchema>;
