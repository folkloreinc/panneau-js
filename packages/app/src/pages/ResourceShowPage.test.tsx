import { QueryClient } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createRestAdapter } from '@panneau/data';
import { type DefinitionInput, type ResourceInput, validateBootConfig } from '@panneau/protocol';
import { type MockWidget, createMockBackend } from '@panneau/protocol/mock';

import { Panneau } from '../Panneau';
import { createBootConfig, createDefinition } from '../__fixtures__/definition';

/** A resource whose items are read rather than edited, which opens them in their page. */
/** `null`: without `show`, which is the page of the item's fields. */
function contents(
    show: ResourceInput['show'] | null = SHOW,
    overrides: Partial<ResourceInput> = {},
) {
    return {
        id: 'contents',
        label: { singular: 'content', plural: 'contents' },
        itemTitle: 'title',
        open: 'show',
        ...(show !== null && { show }),
        fields: [
            { name: 'title', type: 'text', label: 'Title' },
            { name: 'author', type: 'text', label: 'Author' },
            { name: 'published_at', type: 'date', label: 'Published' },
        ],
        list: {
            columns: [{ field: 'title' }],
            filters: [{ id: 'published_at', type: 'date-range', label: 'Published' }],
        },
        summary: {
            widgets: [{ id: 'total', type: 'stat', label: 'Total' }],
            period: { options: ['7d', '30d', '90d'], default: '30d' },
        },
        abilities: { viewAny: true },
        ...overrides,
    } satisfies ResourceInput;
}

const SHOW = {
    widgets: [
        { id: 'views', type: 'stat', label: 'Views' },
        { id: 'sources', type: 'stat', label: 'Sources' },
    ],
    period: { options: ['7d', '30d', '90d'], default: '30d' },
} satisfies ResourceInput['show'];

// Published today: in the period of the summary of the list, which filters it
const today = new Date().toISOString().slice(0, 10);
const ITEMS = [
    {
        id: '1',
        title: 'Spring photo',
        author: 'Grace Hopper',
        published_at: today,
        abilities: { view: true, update: true, delete: true },
    },
    { id: '2', title: 'Secret', published_at: today, abilities: { view: false } },
    {
        id: '3',
        title: 'Read only',
        author: 'Mary Shelley',
        published_at: today,
        abilities: { view: true, update: false, delete: false, duplicate: false },
    },
];

const WIDGETS: Record<string, MockWidget> = {
    views: ({ item, period }) => ({
        value: item?.data.id === '1' ? 120 : 4,
        help: period?.option ?? 'none',
    }),
    // Refused for an item it doesn't apply to: a 404
    sources: ({ item }) =>
        item?.data.id === '3' ? new Response(null, { status: 404 }) : { value: 3 },
    total: { value: 3 },
};

function renderApp(
    resource: ResourceInput = contents(),
    {
        widgets = WIDGETS,
        requests = [],
    }: { widgets?: Record<string, MockWidget>; requests?: string[] } = {},
) {
    const definition: DefinitionInput = createDefinition({
        resources: [...createDefinition().resources, resource],
        menus: { main: [{ type: 'resources' }] },
    });
    const backend = createMockBackend({ definition, items: { contents: ITEMS }, widgets });
    const result = validateBootConfig(createBootConfig({ definition }));
    if (!result.success) {
        throw new Error(JSON.stringify(result.issues));
    }
    render(
        <Panneau
            config={result.data}
            adapter={createRestAdapter({
                baseUrl: '/panneau/api',
                fetch: (input, init) => {
                    requests.push(decodeURIComponent(String(input)));
                    return backend.fetch(input, init);
                },
            })}
            queryClient={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
            iconLoader={null}
            onUnauthorized={vi.fn()}
        />,
    );
    return backend;
}

const widget = (id: string) => document.querySelector(`[data-widget="${id}"]`);
const main = () => within(screen.getByRole('main'));

describe('the page of an item (decision 0123)', () => {
    beforeEach(() => {
        window.history.replaceState(null, '', '/panneau');
        window.localStorage.clear();
        window.sessionStorage.clear();
    });

    it('draws the item’s title, actions, period, widgets and fields, in place of its list', async () => {
        window.history.replaceState(null, '', '/panneau/resources/contents/1');
        const requests: string[] = [];
        renderApp(contents(), { requests });
        expect(
            await screen.findByRole('heading', { level: 1, name: 'Spring photo' }),
        ).toBeVisible();
        expect(document.title).toContain('Spring photo');
        // No list, no panel: the page of the item
        expect(screen.queryByRole('grid')).toBeNull();
        expect(screen.queryByRole('complementary', { name: /content/i })).toBeNull();
        // The way back to the list, and the actions of the item but "View", which is this page
        expect(main().getByRole('link', { name: 'Contents' })).toHaveAttribute(
            'href',
            '/panneau/resources/contents?period=30d',
        );
        expect(screen.getByRole('link', { name: 'Edit' })).toHaveAttribute(
            'href',
            '/panneau/resources/contents/1/edit',
        );
        expect(screen.queryByRole('link', { name: 'View' })).toBeNull();
        expect(screen.getByRole('radio', { name: /30/ })).toBeChecked();
        // The widgets get their data under the item, with the period of the page
        await waitFor(() => expect(widget('views')).toHaveTextContent('120'));
        expect(requests).toEqual(
            expect.arrayContaining([
                expect.stringMatching(
                    /^\/panneau\/api\/resources\/contents\/1\/widgets\/views\?period\[option\]=30d&period\[from\]=\d{4}-\d\d-\d\d&period\[to\]=\d{4}-\d\d-\d\d$/,
                ),
            ]),
        );
        // Then its fields, as its panel shows them
        const details = screen.getByRole('region', { name: 'Details' });
        expect(await within(details).findByText('Grace Hopper')).toBeVisible();
    });

    it('opens on the period of its URL, and chooses another', async () => {
        window.history.replaceState(null, '', '/panneau/resources/contents/1?period=7d');
        renderApp();
        await waitFor(() => expect(widget('views')).toHaveTextContent('7d'));
        await userEvent.click(screen.getByRole('radio', { name: /90/ }));
        expect(window.location.search).toBe('?period=90d');
        await waitFor(() => expect(widget('views')).toHaveTextContent('90d'));
        // The list gets the period of the page back
        expect(main().getByRole('link', { name: 'Contents' })).toHaveAttribute(
            'href',
            '/panneau/resources/contents?period=90d',
        );
    });

    it('is linked to from the rows of its list, with the period of the list, without "View"', async () => {
        window.history.replaceState(null, '', '/panneau/resources/contents?period=7d');
        renderApp();
        const title = await screen.findByRole('link', { name: 'Spring photo' });
        expect(title).toHaveAttribute('href', '/panneau/resources/contents/1?period=7d');
        expect(screen.queryByRole('link', { name: /^View/ })).toBeNull();
        await userEvent.click(title);
        expect(
            await screen.findByRole('heading', { level: 1, name: 'Spring photo' }),
        ).toBeVisible();
        expect(window.location.pathname).toBe('/panneau/resources/contents/1');
    });

    it('hides a widget refused for the item, and stays a page for an item it can’t update', async () => {
        window.history.replaceState(null, '', '/panneau/resources/contents/3');
        renderApp();
        expect(await screen.findByRole('heading', { level: 1, name: 'Read only' })).toBeVisible();
        await waitFor(() => expect(widget('views')).toHaveTextContent('4'));
        await waitFor(() => expect(widget('sources')).toBeNull());
        expect(window.location.pathname).toBe('/panneau/resources/contents/3');
        expect(screen.queryByRole('link', { name: 'Edit' })).toBeNull();
    });

    it('says once that the numbers are unavailable when a source fails, and tries again', async () => {
        window.history.replaceState(null, '', '/panneau/resources/contents/1');
        let down = true;
        const unavailable = () =>
            down
                ? new Response(JSON.stringify({ title: 'Unavailable', status: 503 }), {
                      status: 503,
                      headers: { 'Content-Type': 'application/problem+json' },
                  })
                : { value: 7 };
        renderApp(contents(), { widgets: { views: unavailable, sources: unavailable } });
        const alert = await screen.findByText('The numbers are unavailable for now.');
        expect(screen.getAllByText('The numbers are unavailable for now.')).toHaveLength(1);
        expect(widget('views')).toBeNull();
        expect(widget('sources')).toBeNull();
        down = false;
        await userEvent.click(within(alert.parentElement as HTMLElement).getByRole('button'));
        await waitFor(() => expect(widget('views')).toHaveTextContent('7'));
        expect(screen.queryByText('The numbers are unavailable for now.')).toBeNull();
    });

    it('goes back to the list after a delete from its header', async () => {
        window.history.replaceState(null, '', '/panneau/resources/contents/1');
        const user = userEvent.setup();
        const backend = renderApp();
        await screen.findByRole('heading', { level: 1, name: 'Spring photo' });
        await user.click(main().getByRole('button', { name: 'Delete' }));
        const dialog = await screen.findByRole('alertdialog');
        await user.click(within(dialog).getByRole('button', { name: 'Delete' }));
        await waitFor(() => expect(window.location.pathname).toBe('/panneau/resources/contents'));
        expect(backend.items('contents').map(({ id }) => id)).toEqual(['2', '3']);
    });

    it('is the not-found page for an item that doesn’t exist', async () => {
        window.history.replaceState(null, '', '/panneau/resources/contents/9');
        renderApp();
        expect(
            await screen.findByRole('heading', { level: 1, name: 'Page not found' }),
        ).toBeVisible();
        expect(widget('views')).toBeNull();
    });

    it('is the forbidden page for an item the user can’t view', async () => {
        window.history.replaceState(null, '', '/panneau/resources/contents/2');
        renderApp();
        expect(await screen.findByRole('heading', { level: 1, name: /access/i })).toBeVisible();
    });

    it('leaves the fields out with `fields: false`', async () => {
        window.history.replaceState(null, '', '/panneau/resources/contents/1');
        renderApp(contents({ ...SHOW, fields: false }));
        await waitFor(() => expect(widget('views')).toHaveTextContent('120'));
        expect(screen.queryByText('Grace Hopper')).toBeNull();
        expect(screen.queryByRole('region', { name: 'Details' })).toBeNull();
    });

    it('is a read-only page of the item’s fields without widgets', async () => {
        window.history.replaceState(null, '', '/panneau/resources/contents/1');
        renderApp(contents(null));
        expect(
            await screen.findByRole('heading', { level: 1, name: 'Spring photo' }),
        ).toBeVisible();
        expect(await screen.findByText('Grace Hopper')).toBeVisible();
        expect(screen.queryByRole('radio', { name: /90/ })).toBeNull();
        expect(document.querySelector('[data-widget]')).toBeNull();
    });

    it('draws the skeletons of its title, widgets and fields while the item loads', async () => {
        window.history.replaceState(null, '', '/panneau/resources/contents/1');
        renderApp();
        expect(document.querySelector('[aria-busy="true"]')).not.toBeNull();
        expect(screen.getAllByRole('status').length).toBeGreaterThan(0);
        expect(
            await screen.findByRole('heading', { level: 1, name: 'Spring photo' }),
        ).toBeVisible();
    });
});
