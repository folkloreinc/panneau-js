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
        'secret-stats': {
            component: 'dashboard',
            label: 'Secret',
            params: ['content'],
            abilities: { view: false },
        },
        stats: { component: 'dashboard', label: 'Stats' },
    },
};

const item = { id: '7', abilities: { update: true } };
const readOnly = { id: '7', abilities: { update: false } };

describe('getItemPath (decisions 0082 and 0120)', () => {
    it('opens the form, or the show route with the query string of the list', () => {
        expect(getItemPath(resource('edit'), item, '/panneau', '?q=a')).toBe(
            '/panneau/resources/contents/7/edit',
        );
        expect(getItemPath(resource('panel'), item, '/panneau', '?q=a')).toBe(
            '/panneau/resources/contents/7?q=a',
        );
    });

    it('opens a page whose param is the id of the item, with the period of the list only', () => {
        expect(
            getItemPath(
                resource('page:content-stats'),
                item,
                '/panneau/client/4',
                '?period=30d&filter%5Bstatus%5D=draft&sort=-title&page=3',
                definition,
            ),
        ).toBe('/panneau/client/4/pages/content-stats/7?period=30d');
        expect(
            getItemPath(resource('page:content-stats'), item, '/panneau', '?q=a', definition),
        ).toBe('/panneau/pages/content-stats/7');
    });

    it('opens as with `edit` without the page, its param, or the right to view it', () => {
        for (const open of ['page:stats', 'page:gone', 'page:secret-stats']) {
            expect(getItemPath(resource(open), item, '/panneau', '?q=a', definition)).toBe(
                '/panneau/resources/contents/7/edit',
            );
            expect(getItemPath(resource(open), readOnly, '/panneau', '?q=a', definition)).toBe(
                '/panneau/resources/contents/7?q=a',
            );
        }
        // Without the definition
        expect(getItemPath(resource('page:content-stats'), readOnly, '/panneau')).toBe(
            '/panneau/resources/contents/7',
        );
    });

    it('keeps the details of an item that opens a page in the show action', () => {
        expect(
            getBuiltInLinkPath(
                resource('page:content-stats'),
                { id: 'show', kind: 'link' } as never,
                item,
                '/panneau',
            ),
        ).toBe('/panneau/resources/contents/7');
    });

    it('opens the page of the item with `show`, with the period of the list only (decision 0123)', () => {
        const search = '?period=30d&filter%5Bstatus%5D=draft&sort=-title&page=3';
        for (const one of [item, readOnly, { id: '7' }]) {
            expect(getItemPath(resource('show'), one, '/panneau', search)).toBe(
                '/panneau/resources/contents/7?period=30d',
            );
        }
        expect(getItemPath(resource('show'), item, '/panneau', '?q=a')).toBe(
            '/panneau/resources/contents/7',
        );
        // The show action goes there too
        expect(
            getBuiltInLinkPath(
                resource('show'),
                { id: 'show', kind: 'link' } as never,
                readOnly,
                '/panneau',
                search,
            ),
        ).toBe('/panneau/resources/contents/7?period=30d');
        // An item the user can't view opens as with `edit`
        expect(
            getItemPath(
                resource('show'),
                { id: '7', abilities: { view: false, update: true } },
                '/panneau',
            ),
        ).toBe('/panneau/resources/contents/7/edit');
        // Nor update: its page, which is forbidden for them, with the period of the list only
        expect(
            getItemPath(
                resource('show'),
                { id: '7', abilities: { view: false, update: false } },
                '/panneau',
                search,
            ),
        ).toBe('/panneau/resources/contents/7?period=30d');
    });
});
