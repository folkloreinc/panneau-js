import { describe, expect, it } from 'vitest';

import { getPathSteps } from './paths';
import type { Field } from './schemas/field';

const FIELDS: Field[] = [
    { name: 'title', type: 'text', label: 'Title', localized: true },
    {
        name: 'blocks',
        type: 'repeater',
        label: 'Blocks',
        types: [
            {
                id: 'text',
                label: 'Text',
                fields: [{ name: 'body', type: 'richtext', label: 'Body', localized: true }],
            },
        ],
    },
    { name: 'seo', type: 'group', label: 'SEO', fields: [{ name: 'title', type: 'text' }] },
];

describe('paths', () => {
    it('follows localized values, items of repeaters, blocks and groups', () => {
        expect(
            getPathSteps(FIELDS, 'blocks.2.body.fr').map((step) => [
                step.field.name,
                step.index,
                step.locale,
            ]),
        ).toEqual([
            ['blocks', 2, undefined],
            ['body', undefined, 'fr'],
        ]);
        expect(getPathSteps(FIELDS, 'seo.title').at(-1)?.field.type).toBe('text');
        expect(getPathSteps(FIELDS, 'nope')).toEqual([]);
    });

    it('follows the items of compound fields with multiple', () => {
        const credits: Field = {
            name: 'credits',
            type: 'credits',
            multiple: true,
            fields: [{ name: 'name', type: 'text' }],
        };
        expect(
            getPathSteps([credits], 'credits.1.name').map((step) => [step.field.name, step.index]),
        ).toEqual([
            ['credits', 1],
            ['name', undefined],
        ]);
    });
});
