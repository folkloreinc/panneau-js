import { QueryClient } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createRestAdapter } from '@panneau/data';
import { type DefinitionInput, type ResourceInput, validateBootConfig } from '@panneau/protocol';
import { createMockBackend } from '@panneau/protocol/mock';

import { Panneau } from '../Panneau';
import { createBootConfig } from '../__fixtures__/definition';
import { getUsageQuery, getUsageSources } from './UsagesPanel';

const people: ResourceInput = {
    id: 'people',
    label: { singular: 'person', plural: 'people' },
    itemTitle: 'name',
    fields: [{ name: 'name', type: 'text', label: 'Name' }],
    form: {
        layout: [
            { type: 'field', name: 'name' },
            { type: 'sidebar', label: 'Used in', panel: 'usages', collapsed: true },
        ],
    },
    list: { columns: [{ field: 'name' }] },
    abilities: { viewAny: true, create: true, update: true },
};

const articles: ResourceInput = {
    id: 'articles',
    label: { singular: 'article', plural: 'articles' },
    itemTitle: 'title',
    fields: [
        { name: 'title', type: 'text', label: 'Title' },
        { name: 'author_id', type: 'relation', resource: 'people', label: 'Author' },
    ],
    list: {
        columns: [{ field: 'title' }],
        filters: [
            {
                id: 'author_id',
                type: 'relation',
                resource: 'people',
                label: 'Author',
                control: false,
            },
        ],
    },
    abilities: { viewAny: true, update: true },
};

const events: ResourceInput = {
    id: 'events',
    label: { singular: 'event', plural: 'events' },
    itemTitle: 'title',
    fields: [
        { name: 'title', type: 'text', label: 'Title' },
        { name: 'speakers', type: 'text', label: 'Speakers' },
    ],
    list: {
        columns: [{ field: 'title' }],
        filters: [
            {
                id: 'speakers',
                type: 'relation',
                resource: 'people',
                multiple: true,
                label: 'Speakers',
            },
        ],
    },
    abilities: { viewAny: true, update: true },
};

/** A resource the user can't list: never a source. */
const payroll: ResourceInput = {
    id: 'payroll',
    label: { singular: 'pay slip', plural: 'pay slips' },
    fields: [{ name: 'person_id', type: 'text', label: 'Person' }],
    list: { filters: [{ id: 'person_id', type: 'relation', resource: 'people' }] },
    abilities: { viewAny: false },
};

const ITEMS = {
    people: [
        { id: '1', name: 'Ada Lovelace' },
        { id: '2', name: 'Grace Hopper' },
    ],
    articles: Array.from({ length: 7 }, (_, index) => ({
        id: String(index + 1),
        title: `Article ${String(index + 1)}`,
        author_id: '1',
    })),
    events: [{ id: '1', title: 'Spring talk', speakers: ['1', '2'] }],
    payroll: [{ id: '1', person_id: '1' }],
};

const isList = (url: string) => /\/resources\/(articles|events|payroll)\?/.test(url);

function renderApp({
    requests = [],
    fail = () => false,
    withPanel = true,
}: {
    requests?: string[];
    /** Answers a request with a server error. */
    fail?: (url: string) => boolean;
    /** `false`: the form of a person without the panel. */
    withPanel?: boolean;
} = {}) {
    const definition: DefinitionInput = {
        protocol: 1,
        name: 'Test site',
        locale: 'en',
        locales: ['en'],
        api: { baseUrl: '/panneau/api' },
        resources: [
            withPanel ? people : { ...people, form: { layout: [{ type: 'field', name: 'name' }] } },
            articles,
            events,
            payroll,
        ],
        menus: { main: [{ type: 'resources' }] },
    };
    const backend = createMockBackend({ definition, items: ITEMS });
    const result = validateBootConfig(createBootConfig({ definition }));
    if (!result.success) {
        throw new Error(JSON.stringify(result.issues));
    }
    return render(
        <Panneau
            config={result.data}
            adapter={createRestAdapter({
                baseUrl: '/panneau/api',
                fetch: (input, init) => {
                    const url = decodeURIComponent(String(input));
                    requests.push(url);
                    return fail(url)
                        ? Promise.resolve(new Response(null, { status: 500 }))
                        : backend.fetch(input, init);
                },
            })}
            queryClient={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
            iconLoader={null}
            onUnauthorized={vi.fn()}
        />,
    );
}

describe('getUsageSources', () => {
    const definition = { resources: [people, articles, events, payroll] } as never;

    it('finds the relation filters of the other resources the user can list', () => {
        expect(
            getUsageSources(definition, 'people').map(
                ({ resource, filter }) => `${resource.id}:${filter.id}`,
            ),
        ).toEqual(['articles:author_id', 'events:speakers']);
    });

    it('keeps the sources it is given, in their order, and ignores unknown ones', () => {
        expect(
            getUsageSources(definition, 'people', [
                'events',
                'unknown',
                'payroll',
                'articles:other',
                'articles:author_id',
            ]).map(({ resource }) => resource.id),
        ).toEqual(['events', 'articles']);
    });

    it('asks for five items with their titles, the item in an array for a multiple filter', () => {
        const [first, second] = getUsageSources(definition, 'people');
        expect(first && getUsageQuery(first, '1')).toEqual({
            filter: { author_id: '1' },
            perPage: 5,
            fields: ['title'],
        });
        expect(second && getUsageQuery(second, '1').filter).toEqual({ speakers: ['1'] });
    });
});

describe('the usages panel', () => {
    beforeEach(() => {
        window.history.replaceState(null, '', '/panneau');
        window.localStorage.clear();
        window.sessionStorage.clear();
    });

    it('asks for nothing while collapsed, then one list per source, and links to the items', async () => {
        const user = userEvent.setup();
        const requests: string[] = [];
        window.history.replaceState(null, '', '/panneau/resources/people/1/edit');
        renderApp({ requests });
        const trigger = await screen.findByRole('button', { name: 'Used in' });
        expect(await screen.findByRole('textbox', { name: 'Name' })).toHaveValue('Ada Lovelace');
        expect(trigger).toHaveAttribute('aria-expanded', 'false');
        expect(requests.filter(isList)).toEqual([]);

        await user.click(trigger);
        const panel = await screen.findByRole('region', { name: 'Articles' });
        expect(requests.filter(isList).sort()).toEqual([
            '/panneau/api/resources/articles?perPage=5&filter[author_id]=1&fields=title',
            '/panneau/api/resources/events?perPage=5&filter[speakers][]=1&fields=title',
        ]);
        const links = within(panel).getAllByRole('link');
        expect(links.slice(0, 5).map((link) => link.textContent)).toEqual([
            'Article 1',
            'Article 2',
            'Article 3',
            'Article 4',
            'Article 5',
        ]);
        expect(links[0]).toHaveAttribute('href', '/panneau/resources/articles/1/edit');
        expect(within(panel).getByText('7')).toBeInTheDocument();
        expect(within(panel).getByRole('link', { name: 'See all 7 articles' })).toHaveAttribute(
            'href',
            '/panneau/resources/articles?filter%5Bauthor_id%5D=1',
        );
        // Everything shows: no link to more
        const speakers = screen.getByRole('region', { name: 'Events' });
        expect(within(speakers).getByRole('link', { name: 'Spring talk' })).toBeInTheDocument();
        expect(within(speakers).queryByRole('link', { name: /^See all/ })).toBeNull();
    });

    it('sends the same requests as a form without it, while collapsed', async () => {
        const opened = async (withPanel: boolean) => {
            const requests: string[] = [];
            window.history.replaceState(null, '', '/panneau/resources/people/1/edit');
            const { unmount } = renderApp({ requests, withPanel });
            expect(await screen.findByRole('textbox', { name: 'Name' })).toHaveValue(
                'Ada Lovelace',
            );
            // Whatever the page asks for after it shows, too
            await new Promise((resolve) => setTimeout(resolve, 100));
            unmount();
            return requests.sort();
        };
        const without = await opened(false);
        expect(await opened(true)).toEqual(without);
    });

    it('says when the item is used nowhere', async () => {
        const user = userEvent.setup();
        window.history.replaceState(null, '', '/panneau/resources/people/3/edit');
        ITEMS.people.push({ id: '3', name: 'Mary Shelley' });
        try {
            renderApp();
            await user.click(await screen.findByRole('button', { name: 'Used in' }));
            expect(await screen.findByText('Not used anywhere')).toBeInTheDocument();
        } finally {
            ITEMS.people.pop();
        }
    });

    it('says a source failed without hiding the others, and tries it again', async () => {
        const user = userEvent.setup();
        let failing = true;
        window.history.replaceState(null, '', '/panneau/resources/people/1/edit');
        renderApp({ fail: (url) => failing && url.includes('/resources/events?') });
        await user.click(await screen.findByRole('button', { name: 'Used in' }));
        expect(await screen.findByText('Events couldn’t be loaded.')).toBeInTheDocument();
        expect(screen.getByRole('region', { name: 'Articles' })).toBeInTheDocument();
        failing = false;
        await user.click(screen.getByRole('button', { name: 'Retry' }));
        expect(await screen.findByRole('region', { name: 'Events' })).toBeInTheDocument();
    });

    it('asks for nothing for an item that isn’t created yet', async () => {
        const user = userEvent.setup();
        const requests: string[] = [];
        window.history.replaceState(null, '', '/panneau/resources/people/create');
        renderApp({ requests });
        await user.click(await screen.findByRole('button', { name: 'Used in' }));
        expect(await screen.findByText('Where it is used shows once it is created.')).toBeVisible();
        expect(requests.filter(isList)).toEqual([]);
    });

    it('shows in the panel over a page, with its links in a new tab', async () => {
        const user = userEvent.setup();
        window.history.replaceState(null, '', '/panneau/resources/articles/1/edit');
        renderApp();
        await user.click(await screen.findByRole('button', { name: 'Edit Ada Lovelace' }));
        const dialog = within(await screen.findByRole('dialog', { name: 'Edit the person' }));
        await user.click(await dialog.findByRole('button', { name: 'Used in' }));
        const panel = within(await dialog.findByRole('region', { name: 'Articles' }));
        // Not the page under the panel, which it would leave
        expect(panel.getByRole('link', { name: 'Article 1' })).toHaveAttribute('target', '_blank');
        expect(panel.getByRole('link', { name: 'See all 7 articles' })).toHaveAttribute(
            'target',
            '_blank',
        );
    });
});
