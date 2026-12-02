import { describe, expect, it } from 'vitest';

import type { Field } from '@panneau/protocol';

import { describePath } from './describe';
import { getFieldAtPath, getPathSteps } from './paths';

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
        expect(getFieldAtPath(FIELDS, 'seo.title')?.type).toBe('text');
        expect(getFieldAtPath(FIELDS, 'nope')).toBeUndefined();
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

    it('follows the field of the block type that the rest of the path fits', () => {
        const blocks: Field[] = [
            {
                name: 'blocks',
                type: 'repeater',
                label: 'Blocks',
                types: [
                    {
                        id: 'quote',
                        label: 'Quote',
                        fields: [{ name: 'body', type: 'text', label: 'Quote' }],
                    },
                    {
                        id: 'text',
                        label: 'Text',
                        fields: [
                            { name: 'body', type: 'richtext', label: 'Body', localized: true },
                        ],
                    },
                ],
            },
        ];
        expect(describePath(blocks, 'blocks.2.body.fr')).toBe('Blocks › 3 › Body (fr)');
        expect(getFieldAtPath(blocks, 'blocks.2.body.fr')?.type).toBe('richtext');
        expect(describePath(blocks, 'blocks.0.body')).toBe('Blocks › 1 › Quote');
    });

    it('describes paths with labels', () => {
        expect(describePath(FIELDS, 'title.fr')).toBe('Title (fr)');
        expect(describePath(FIELDS, 'blocks.2.body.en')).toBe('Blocks › 3 › Body (en)');
        expect(describePath(FIELDS, 'seo.title')).toBe('SEO › Title');
        expect(describePath(FIELDS, 'other.path')).toBe('other.path');
    });
});
