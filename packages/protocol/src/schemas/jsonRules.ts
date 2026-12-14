import { BUILT_IN_ITEM_ACTIONS, BUILT_IN_LINK_ACTIONS, VISIT_ACTION } from '../constants';

/**
 * The checks of `Action` that its `superRefine` makes in Zod, as JSON Schema keywords, so that the
 * generated files check them too: backends validate their definitions against those files.
 */
export const actionJsonRules = {
    allOf: [
        {
            // The built-in item actions need no label: the client labels them.
            if: {
                properties: { id: { enum: [...BUILT_IN_ITEM_ACTIONS, VISIT_ACTION] } },
                required: ['id'],
            },
            else: { required: ['label'] },
        },
        {
            // The ids of the built-in links are only for links.
            if: { properties: { id: { enum: [...BUILT_IN_LINK_ACTIONS] } }, required: ['id'] },
            then: { properties: { kind: { const: 'link' } }, required: ['kind'] },
        },
        {
            if: {
                properties: {
                    kind: { const: 'link' },
                    id: { not: { enum: [...BUILT_IN_LINK_ACTIONS] } },
                },
                required: ['kind', 'id'],
            },
            then: { anyOf: [{ required: ['url'] }, { required: ['route'] }] },
        },
        {
            if: { properties: { kind: { const: 'client' } }, required: ['kind'] },
            then: { required: ['component'] },
        },
        {
            // A `flow` action starts a flow, on the whole resource only (decision 0132).
            if: { properties: { kind: { const: 'flow' } }, required: ['kind'] },
            then: {
                required: ['flow'],
                properties: { scope: { items: { const: 'resource' } } },
            },
        },
    ],
};

/**
 * The check of `FlowStep` that its `superRefine` makes in Zod: `fields` or a `component`, not both
 * (decision 0132).
 */
export const flowStepJsonRules = {
    oneOf: [{ required: ['fields'] }, { required: ['component'] }],
};
