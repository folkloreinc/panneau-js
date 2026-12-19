import { QueryClient } from '@tanstack/react-query';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { type DataAdapter, createRestAdapter } from '@panneau/data';
import { type DefinitionInput, type ResourceInput, validateBootConfig } from '@panneau/protocol';
import { type MockWidget, createMockBackend } from '@panneau/protocol/mock';

import { Panneau } from '../Panneau';
import { createBootConfig, createDefinition } from '../__fixtures__/definition';
import { navigate } from '../location';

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

// Keep the fixture inside the seven-day filter even when the UTC date is ahead of local time.
const recent = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
const ITEMS = [
    {
        id: '1',
        title: 'Spring photo',
        author: 'Grace Hopper',
        published_at: recent,
        abilities: { view: true, update: true, delete: true },
    },
    { id: '2', title: 'Secret', published_at: recent, abilities: { view: false } },
    {
        id: '3',
        title: 'Read only',
        author: 'Mary Shelley',
        published_at: recent,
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
        defaultRetry = false,
        adapter: wrap = (adapter) => adapter,
        delay = () => 0,
    }: {
        widgets?: Record<string, MockWidget>;
        requests?: string[];
        /** The query client of the app, which retries server errors, rather than none. */
        defaultRetry?: boolean;
        adapter?: (adapter: DataAdapter) => DataAdapter;
        /** How long the backend takes to answer a request, in milliseconds. */
        delay?: (url: string) => number;
    } = {},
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
            adapter={wrap(
                createRestAdapter({
                    baseUrl: '/panneau/api',
                    fetch: async (input, init) => {
                        const url = decodeURIComponent(String(input));
                        requests.push(url);
                        const ms = delay(url);
                        if (ms > 0) {
                            await new Promise((resolve) => setTimeout(resolve, ms));
                        }
                        return backend.fetch(input, init);
                    },
                }),
            )}
            {...(!defaultRetry && {
                queryClient: new QueryClient({ defaultOptions: { queries: { retry: false } } }),
            })}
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

    it('says it has nothing to show once every widget is refused, not while one loads', async () => {
        window.history.replaceState(null, '', '/panneau/resources/contents/3');
        renderApp(contents(), {
            widgets: { ...WIDGETS, views: () => new Response(null, { status: 404 }) },
            // `sources` answers last
            delay: (url) => (url.includes('/widgets/sources') ? 200 : 0),
        });
        expect(await screen.findByRole('heading', { level: 1, name: 'Read only' })).toBeVisible();
        await waitFor(() => expect(widget('views')).toBeNull());
        expect(screen.queryByText('There’s nothing to show here.')).toBeNull();
        expect(await screen.findByText('There’s nothing to show here.')).toBeVisible();
        expect(widget('sources')).toBeNull();
        // The item's fields stay
        expect(screen.getByText('Mary Shelley')).toBeVisible();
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

    it('reads the header of the item alone without its fields', async () => {
        window.history.replaceState(null, '', '/panneau/resources/contents/1');
        const requests: string[] = [];
        renderApp(contents({ ...SHOW, fields: false }), { requests });
        expect(
            await screen.findByRole('heading', { level: 1, name: 'Spring photo' }),
        ).toBeVisible();
        expect(screen.getByRole('link', { name: 'Edit' })).toBeVisible();
        expect(requests).toContain('/panneau/api/resources/contents/1/header');
        expect(requests).not.toContain('/panneau/api/resources/contents/1');
    });

    it('says at once that the numbers are unavailable, without retrying a source that fails', async () => {
        window.history.replaceState(null, '', '/panneau/resources/contents/1');
        const requests: string[] = [];
        const unavailable = () =>
            new Response(JSON.stringify({ title: 'Unavailable', status: 503 }), {
                status: 503,
                headers: { 'Content-Type': 'application/problem+json' },
            });
        renderApp(contents(), {
            widgets: { views: unavailable, sources: { value: 3 } },
            requests,
            defaultRetry: true,
        });
        // Well before the retries of the app (1 s, then 2 s, then 4 s)
        expect(
            await screen.findByText('The numbers are unavailable for now.', {}, { timeout: 500 }),
        ).toBeVisible();
        const views = () => requests.filter((url) => url.includes('/widgets/views'));
        expect(views()).toHaveLength(1);
        // Another period, then back: the data of both periods is in the cache
        await userEvent.click(screen.getByRole('radio', { name: /7/ }));
        await waitFor(() =>
            expect(views().some((url) => url.includes('period[option]=7d'))).toBe(true),
        );
        await userEvent.click(screen.getByRole('radio', { name: /30/ }));
        await screen.findByText('The numbers are unavailable for now.');
        // "Try again" asks for the widgets of the period shown, not those of the other one
        const before = views().length;
        await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
        await waitFor(() => expect(views().length).toBeGreaterThan(before));
        await act(() => new Promise((resolve) => setTimeout(resolve, 100)));
        const again = views().slice(before);
        expect(again).toHaveLength(1);
        expect(again[0]).toContain('period[option]=30d');
    });

    it('retries other errors of a widget as the host’s query client does, here never', async () => {
        window.history.replaceState(null, '', '/panneau/resources/contents/1');
        const requests: string[] = [];
        renderApp(contents(), {
            widgets: {
                views: () =>
                    new Response(JSON.stringify({ title: 'Server error', status: 500 }), {
                        status: 500,
                        headers: { 'Content-Type': 'application/problem+json' },
                    }),
                sources: { value: 3 },
            },
            requests,
        });
        // The error of the widget, without the retries of the app (1 s, then 2 s, then 4 s)
        await waitFor(
            () => expect(within(widget('views') as HTMLElement).getByRole('button')).toBeVisible(),
            { timeout: 500 },
        );
        expect(requests.filter((url) => url.includes('/widgets/views'))).toHaveLength(1);
    });

    it('leaves out widgets with data of their own when the adapter can’t get them', async () => {
        window.history.replaceState(null, '', '/panneau/resources/contents/1');
        renderApp(contents(), {
            adapter: ({ getItemWidgetData: _unused, ...adapter }) => adapter as DataAdapter,
        });
        expect(await screen.findByText('Grace Hopper')).toBeVisible();
        expect(widget('views')).toBeNull();
        expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull();
        expect(screen.queryByText('The numbers are unavailable for now.')).toBeNull();
    });

    it('hides a widget refused with a 403 for the item', async () => {
        window.history.replaceState(null, '', '/panneau/resources/contents/1');
        renderApp(contents(), {
            widgets: {
                ...WIDGETS,
                sources: () =>
                    new Response(JSON.stringify({ title: 'Forbidden', status: 403 }), {
                        status: 403,
                        headers: { 'Content-Type': 'application/problem+json' },
                    }),
            },
        });
        await waitFor(() => expect(widget('views')).toHaveTextContent('120'));
        await waitFor(() => expect(widget('sources')).toBeNull());
    });

    it('has no way back to the list without `viewAny`, and opens for the item’s own `view`', async () => {
        window.history.replaceState(null, '', '/panneau/resources/contents/1');
        renderApp(contents(SHOW, { abilities: { viewAny: false } }));
        expect(
            await screen.findByRole('heading', { level: 1, name: 'Spring photo' }),
        ).toBeVisible();
        expect(main().queryByRole('link', { name: 'Contents' })).toBeNull();
    });

    it('sends the form of an item the user can’t update to its page, even without `viewAny`', async () => {
        window.history.replaceState(null, '', '/panneau/resources/contents/3/edit');
        renderApp(contents(SHOW, { abilities: { viewAny: false } }));
        expect(await screen.findByRole('heading', { level: 1, name: 'Read only' })).toBeVisible();
        expect(window.location.pathname).toBe('/panneau/resources/contents/3');
    });

    describe('as a page of its own, not the list', () => {
        function trackScroll() {
            const element = screen.getByRole('main');
            // jsdom doesn't scroll: the element keeps what it is given
            const scroll = { top: 0 };
            Object.defineProperty(element, 'scrollTop', {
                configurable: true,
                get: () => scroll.top,
                set: (value: number) => {
                    scroll.top = value;
                },
            });
            return scroll;
        }

        it('moves the focus to its title and starts at the top; back, the list gets its scroll and the item’s link its focus', async () => {
            window.history.replaceState(null, '', '/panneau/resources/contents?period=7d');
            renderApp();
            const scroll = trackScroll();
            const title = await screen.findByRole(
                'link',
                { name: 'Spring photo' },
                { timeout: 4000 },
            );
            scroll.top = 480;
            await userEvent.click(title);
            await waitFor(
                () =>
                    expect(
                        screen.getByRole('heading', { level: 1, name: 'Spring photo' }),
                    ).toHaveFocus(),
                { timeout: 4000 },
            );
            expect(scroll.top).toBe(0);
            window.history.back();
            await waitFor(() =>
                expect(window.location.pathname).toBe('/panneau/resources/contents'),
            );
            await waitFor(() => expect(scroll.top).toBe(480));
            // On the link of the item, as when its panel closes
            await waitFor(
                () => expect(main().getByRole('link', { name: 'Spring photo' })).toHaveFocus(),
                { timeout: 4000 },
            );
        }, 15_000);

        it('moves the focus to the title of the next item, at the top', async () => {
            window.history.replaceState(null, '', '/panneau/resources/contents/1');
            // The next item answers after the focus of the new route: its heading stays focused
            renderApp(contents(), {
                delay: (url) => (url.endsWith('/resources/contents/3') ? 200 : 0),
            });
            const scroll = trackScroll();
            await screen.findByRole(
                'heading',
                { level: 1, name: 'Spring photo' },
                { timeout: 4000 },
            );
            scroll.top = 300;
            navigate('/panneau/resources/contents/3');
            await waitFor(
                () =>
                    expect(
                        screen.getByRole('heading', { level: 1, name: 'Read only' }),
                    ).toHaveFocus(),
                { timeout: 4000 },
            );
            expect(scroll.top).toBe(0);
        }, 15_000);
    });
});
