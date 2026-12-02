import { describe, expect, it } from 'vitest';

import type { Definition, Resource } from '@panneau/protocol';

import { getBuiltInLinkPath, getItemPath } from './itemLinks';

const resource = (open: Resource['open']): Resource =>
    ({
        id: 'contents',
        label: { singular: 'Content', plural: 'Contents' },
        fields: [],
        open,
    }) as Resource;

const definition: Pick<Definition, 'pages'> = {
    pages: {
        'content-stats': { component: 'dashboard', label: 'Content', params: ['content'] },
        stats: { component: 'dashboard', label: 'Stats' },
    },
};

const item = { id: '7', abilities: { update: true } };

describe('getItemPath (decisions 0082 and 0118)', () => {
    it('opens the form, or the show route with the query string of the list', () => {
        expect(getItemPath(resource('edit'), item, '/panneau', '?q=a')).toBe(
            '/panneau/resources/contents/7/edit',
        );
        expect(getItemPath(resource('panel'), item, '/panneau', '?q=a')).toBe(
            '/panneau/resources/contents/7?q=a',
        );
    });

    it('opens a page whose param is the id of the item, with the query string', () => {
        expect(
            getItemPath(
                resource({ page: 'content-stats' }),
                item,
                '/panneau/client/4',
                '?period=30d',
                definition,
            ),
        ).toBe('/panneau/client/4/pages/content-stats/7?period=30d');
    });

    it('falls back on the show route without the page, its param, or the definition', () => {
        expect(getItemPath(resource({ page: 'stats' }), item, '/panneau', '', definition)).toBe(
            '/panneau/resources/contents/7',
        );
        expect(getItemPath(resource({ page: 'gone' }), item, '/panneau', '', definition)).toBe(
            '/panneau/resources/contents/7',
        );
        expect(getItemPath(resource({ page: 'content-stats' }), item, '/panneau')).toBe(
            '/panneau/resources/contents/7',
        );
    });

    it('keeps the details of an item that opens a page in the show action', () => {
        expect(
            getBuiltInLinkPath(
                resource({ page: 'content-stats' }),
                { id: 'show', kind: 'link' } as never,
                item,
                '/panneau',
            ),
        ).toBe('/panneau/resources/contents/7');
    });
});
