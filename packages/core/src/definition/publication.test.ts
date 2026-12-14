import { describe, expect, it } from 'vitest';

import type { Field, LayoutNode } from '@panneau/protocol';

import { type ItemPublication, getItemPublication, isItemLive } from './publication';

const resource = (fields: Field[], layout: LayoutNode[]) => ({ fields, form: { layout } });
const published: Field = { name: 'published', type: 'boolean' };
const publishedAt: Field = { name: 'published_at', type: 'datetime' };
const status: Field = {
    name: 'status',
    type: 'select',
    options: [
        { value: 'draft', label: 'Draft' },
        { value: 'live', label: 'Live' },
    ],
};
const panel: LayoutNode = { type: 'sidebar', panel: 'publication' };
const statusPanel: LayoutNode = {
    type: 'sidebar',
    panel: 'publication',
    props: { publishedStatus: 'live' },
};
const NOW = Date.parse('2027-03-15T12:00:00Z');

function publicationOf(fields: Field[], layout: LayoutNode[]): ItemPublication {
    const publication = getItemPublication(resource(fields, layout));
    if (publication === null) {
        throw new Error('No publication');
    }
    return publication;
}

describe('getItemPublication', () => {
    it('is null without a publication panel or component', () => {
        expect(
            getItemPublication(resource([published], [{ type: 'field', name: 'published' }])),
        ).toBeNull();
    });

    it('reads the published flag of the panel, with its defaults', () => {
        expect(publicationOf([published, publishedAt], [panel])).toEqual({
            by: 'flag',
            published: 'published',
            publishedAt: 'published_at',
            status: 'status',
            publishedStatus: 'published',
        });
    });

    it('reads the status without a published flag, and the names of the panel', () => {
        expect(publicationOf([status], [statusPanel])).toMatchObject({
            by: 'status',
            status: 'status',
            publishedStatus: 'live',
        });
    });

    it('finds the publication component inside the layout, and falls back to the date', () => {
        const layout = [
            {
                type: 'tabs',
                children: [
                    {
                        type: 'tab',
                        label: 'Settings',
                        children: [{ type: 'component', component: 'publication', children: [] }],
                    },
                ],
            },
        ] as LayoutNode[];
        expect(publicationOf([publishedAt], layout)).toMatchObject({ by: 'date' });
        // Nothing says whether an item is published
        expect(getItemPublication(resource([], layout))).toBeNull();
    });
});

describe('isItemLive', () => {
    const byFlag = publicationOf([published, publishedAt], [panel]);

    it('follows the published flag, as backends send it', () => {
        expect(isItemLive({ published: true }, byFlag, NOW)).toBe(true);
        expect(isItemLive({ published: 1 }, byFlag, NOW)).toBe(true);
        expect(isItemLive({ published: false }, byFlag, NOW)).toBe(false);
        expect(isItemLive({}, byFlag, NOW)).toBe(false);
    });

    it('is not live while scheduled for later', () => {
        expect(
            isItemLive({ published: true, published_at: '2027-04-01T00:00:00Z' }, byFlag, NOW),
        ).toBe(false);
        expect(
            isItemLive({ published: true, published_at: '2027-03-01T00:00:00Z' }, byFlag, NOW),
        ).toBe(true);
    });

    it('follows the status, or the date alone', () => {
        const byStatus = publicationOf([status], [statusPanel]);
        expect(isItemLive({ status: 'live' }, byStatus, NOW)).toBe(true);
        expect(isItemLive({ status: 'draft' }, byStatus, NOW)).toBe(false);

        const byDate = publicationOf([publishedAt], [panel]);
        expect(isItemLive({ published_at: '2027-03-01' }, byDate, NOW)).toBe(true);
        expect(isItemLive({ published_at: null }, byDate, NOW)).toBe(false);
    });
});
