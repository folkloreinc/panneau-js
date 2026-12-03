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

    it('names a field of a block by the block type that the rest of the path fits', () => {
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
        expect(describePath(blocks, 'blocks.0.body')).toBe('Blocks › 1 › Quote');
    });

    it('names a field that two block types share by the first type that has it', () => {
        const blocks: Field[] = [
            {
                name: 'blocks',
                type: 'repeater',
                label: 'Blocks',
                localized: true,
                types: [
                    { id: 'quote', label: 'Quote', fields: [{ name: 'body', type: 'text' }] },
                    {
                        id: 'text',
                        label: 'Text',
                        fields: [{ name: 'body', type: 'richtext', label: 'Text' }],
                    },
                ],
            },
        ];
        expect(describePath(blocks, 'blocks.fr.1.body')).toBe('Blocks (fr) › 2 › Body');
        expect(describePath(blocks, 'blocks.fr')).toBe('Blocks (fr)');
        expect(describePath(blocks, 'blocks.fr.1')).toBe('Blocks (fr) › 2');
    });

    it('keeps the path of a part of an address or of a link', () => {
        const fields: Field[] = [
            { name: 'venue', type: 'address', label: 'Venue' },
            { name: 'cta', type: 'link', label: 'Link', localized: true },
        ];
        expect(describePath(fields, 'venue.postalCode')).toBe('venue.postalCode');
        expect(describePath(fields, 'cta.fr.url')).toBe('cta.fr.url');
        expect(describePath(fields, 'cta.fr')).toBe('Link (fr)');
    });
});
