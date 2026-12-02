import { describe, expect, it } from 'vitest';

import type { Field } from '@panneau/protocol';

import { describePath } from './describe';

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

describe('describePath', () => {
    it('describes paths with labels', () => {
        expect(describePath(FIELDS, 'title.fr')).toBe('Title (fr)');
        expect(describePath(FIELDS, 'blocks.2.body.en')).toBe('Blocks › 3 › Body (en)');
        expect(describePath(FIELDS, 'seo.title')).toBe('SEO › Title');
        expect(describePath(FIELDS, 'other.path')).toBe('other.path');
    });
});
