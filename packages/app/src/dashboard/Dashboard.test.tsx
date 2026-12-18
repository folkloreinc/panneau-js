import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { type PanneauPlugin, PanneauProvider, type WidgetProps, definePlugin } from '@panneau/core';
import { createRestAdapter } from '@panneau/data';
import { DataAdapterProvider } from '@panneau/data/query';
import { type DefinitionInput, type Widget, validateDefinition } from '@panneau/protocol';
import { type MockPage, type MockWidget, createMockBackend } from '@panneau/protocol/mock';

import {
    AGGREGATE_WIDGETS,
    COMBINED_DATA,
    COMBINED_ENDPOINT_WIDGETS,
    COMBINED_WIDGETS,
    DASHBOARD_DATA,
    DASHBOARD_ITEMS,
    DASHBOARD_WIDGETS,
    PERIOD_DATA,
    TEXT_DATA,
    TEXT_WIDGETS,
    createDashboardDefinition,
    createPeriodDefinition,
} from '../__fixtures__/dashboard';
import { WELCOME_ADA } from '../__fixtures__/welcome';
import { Dashboard } from './Dashboard';

function renderDashboard({
    definition = createDashboardDefinition(),
    widgets = DASHBOARD_DATA,
    items = DASHBOARD_ITEMS,
    plugins = [],
    page,
    params,
    pages,
    requests = [],
    answer = () => undefined,
    delay = () => undefined,
}: {
    definition?: DefinitionInput;
    widgets?: Record<string, MockWidget>;
    /** The items of the mock backend, by resource. */
    items?: Record<string, Record<string, unknown>[]>;
    plugins?: PanneauPlugin[];
    page?: string;
    /** The values of the page's params, from its path (decision 0120). */
    params?: Record<string, string>;
    /** What the dashboard pages with params answer (decision 0120). */
    pages?: Record<string, MockPage>;
    /** The URLs of the requests, as they are sent. */
    requests?: string[];
    /** Answers a request in place of the mock backend, unless it returns `undefined`. */
    answer?: (url: string) => Response | undefined;
    /** Holds the answer to a request until the promise it returns resolves. */
    delay?: (url: string) => Promise<void> | undefined;
} = {}) {
    const backend = createMockBackend({
        definition,
        items,
        widgets,
        ...(pages !== undefined && { pages }),
    });
    const adapter = createRestAdapter({
        baseUrl: '/panneau/api',
        fetch: (input, init) => {
            requests.push(String(input));
            const url = String(input);
            return (delay(url) ?? Promise.resolve()).then(
                () => answer(url) ?? backend.fetch(input, init),
            );
        },
    });
    const parsed = validateDefinition(definition);
    if (!parsed.success) {
        throw new Error(JSON.stringify(parsed.issues));
    }
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(
        <QueryClientProvider client={client}>
            <DataAdapterProvider adapter={adapter}>
                <PanneauProvider plugins={plugins}>
                    <Dashboard
                        definition={parsed.data}
                        basePath="/panneau"
                        {...(page !== undefined && { page })}
                        {...(params !== undefined && { params })}
                    />
                </PanneauProvider>
            </DataAdapterProvider>
        </QueryClientProvider>,
    );
}

const widget = (id: string) => {
    const element = document.querySelector(`[data-widget="${id}"]`);
    if (!(element instanceof HTMLElement)) {
        throw new Error(`No widget ${id}.`);
    }
    return within(element);
};

describe('Dashboard', () => {
    it('draws a skeleton of each widget while it loads', () => {
        renderDashboard();
        expect(document.querySelectorAll('[aria-busy="true"]')).toHaveLength(7);
        expect(screen.getAllByRole('status')[0]).toHaveTextContent('Loading Entries to judge…');
    });

    it('counts the items of the list of a stat on a resource, and links to that list', async () => {
        renderDashboard();
        const link = await widget('to-judge').findByRole('link');
        expect(link).toHaveAccessibleName('Entries to judge 2');
        expect(link).toHaveAttribute(
            'href',
            '/panneau/resources/entries?filter%5Bstatus%5D=to-judge',
        );
    });

    it('draws stats with data of their own: their help, their tone, their link', async () => {
        renderDashboard();
        const overdue = await widget('overdue').findByRole('link');
        expect(overdue).toHaveAccessibleName('Overdue 3 Since Monday');
        expect(overdue).toHaveClass('panneau-tone-danger');
        expect(await widget('answers').findByText('128')).toBeInTheDocument();
        expect(widget('answers').queryByRole('link')).toBeNull();
    });

    it('draws a series: its total, and its points in a table', async () => {
        renderDashboard();
        const table = await widget('per-day').findByRole('table', { name: 'Entries per day' });
        expect(within(table).getAllByRole('row')).toHaveLength(14);
        expect(within(table).getAllByRole('row')[0]).toHaveTextContent('October 5, 20264');
        expect(widget('per-day').getByText('Total')).toBeInTheDocument();
        expect(widget('per-day').getAllByText('137').length).toBeGreaterThan(0);
    });

    it.each([2026, 2027])(
        'shows the year once only for months in the same year (ending in %i)',
        async (year) => {
            renderDashboard({
                widgets: {
                    ...DASHBOARD_DATA,
                    'per-day': {
                        period: 'month',
                        points: [
                            { date: '2026-01-01', value: 1 },
                            { date: `${year}-12-01`, value: 2 },
                        ],
                    },
                },
            });
            const chart = widget('per-day');
            const table = await chart.findByRole('table');
            expect(table).toHaveTextContent('January 2026');
            expect(table).toHaveTextContent(`December ${year}`);
            expect(chart.getByText(year === 2026 ? 'Jan' : 'Jan 2026')).toBeInTheDocument();
            expect(chart.queryByText('2026') !== null).toBe(year === 2026);
        },
    );

    it('lists the first items of a resource with the badge of their first select column', async () => {
        renderDashboard();
        const latest = widget('latest');
        expect(await latest.findByRole('link', { name: 'Fog on the river' })).toBeVisible();
        expect(latest.getByRole('heading', { name: 'Latest entries' })).toBeInTheDocument();
        const items = latest.getAllByRole('listitem');
        expect(items.map((item) => item.textContent)).toEqual([
            'Fog on the riverAccepted',
            'Early frostAccepted',
            'DunesRefused',
            'City lightsTo judge',
            'Bridges at nightAccepted',
        ]);
        expect(latest.getByRole('link', { name: 'Fog on the river' })).toHaveAttribute(
            'href',
            '/panneau/resources/entries/6/edit',
        );
        expect(latest.getByRole('link', { name: 'See all' })).toHaveAttribute(
            'href',
            '/panneau/resources/entries?sort=-title',
        );
    });

    it('asks the lists of a stat and a list only for the fields they show (decision 0136)', async () => {
        const requests: string[] = [];
        renderDashboard({ requests });
        // Drawn from those fields only: the titles, and the badges of the first select column
        expect(await widget('latest').findByRole('link', { name: 'Dunes' })).toBeVisible();
        expect(widget('latest').getAllByRole('listitem')[2]).toHaveTextContent('DunesRefused');
        expect(await widget('to-judge').findByRole('link')).toHaveAccessibleName(
            'Entries to judge 2',
        );
        const lists = requests
            .map((url) => new URL(url, 'http://panneau.test'))
            .filter((url) => url.pathname === '/panneau/api/resources/entries');
        expect(lists.map((url) => url.searchParams.get('fields'))).toEqual(
            expect.arrayContaining(['status,title', 'title']),
        );
        expect(lists.every((url) => url.searchParams.has('fields'))).toBe(true);
    });

    it('shows the subtitle of the items of a list under their title (decision 0140)', async () => {
        const requests: string[] = [];
        const definition = createDashboardDefinition([
            {
                id: 'latest',
                type: 'list',
                label: 'Latest entries',
                settings: { resource: 'entries' },
            },
        ]);
        renderDashboard({
            definition: {
                ...definition,
                resources: definition.resources.map((resource) => ({
                    ...resource,
                    itemSubtitle: 'author',
                    fields: [...resource.fields, { name: 'author', type: 'text' }],
                })),
            },
            items: {
                entries: DASHBOARD_ITEMS.entries.map((entry) => ({
                    ...entry,
                    author: entry.id === '4' ? null : `Author ${entry.id}`,
                })),
            },
            requests,
        });
        const latest = widget('latest');
        expect(await latest.findByRole('link', { name: 'Dunes' })).toBeVisible();
        const items = latest.getAllByRole('listitem').map((item) => item.textContent);
        expect(items).toContain('Bridges at nightAuthor 2Accepted');
        // An item without one shows its title only
        expect(items).toContain('DunesRefused');
        expect(
            requests
                .map((url) => new URL(url, 'http://panneau.test'))
                .filter((url) => url.pathname === '/panneau/api/resources/entries')
                .map((url) => url.searchParams.get('fields')),
        ).toEqual(['author,status,title']);
    });

    it('keeps the fields that the query of a widget names', async () => {
        const requests: string[] = [];
        renderDashboard({
            definition: createDashboardDefinition([
                {
                    id: 'latest',
                    type: 'list',
                    label: 'Latest entries',
                    settings: { resource: 'entries', query: { fields: 'title,fee' } },
                },
            ]),
            requests,
        });
        expect(await widget('latest').findByText('Dunes')).toBeInTheDocument();
        expect(
            requests
                .map((url) => new URL(url, 'http://panneau.test'))
                .filter((url) => url.pathname === '/panneau/api/resources/entries')
                .map((url) => url.searchParams.get('fields')),
        ).toEqual(['title,fee']);
    });

    it('draws a list with data of its own, and its message when it is empty', async () => {
        renderDashboard();
        const contests = widget('contests');
        expect(await contests.findByRole('link', { name: 'Spring photo contest' })).toBeVisible();
        expect(contests.getByText('Closes Friday')).toBeInTheDocument();
        expect(contests.getByText('3 entries')).toBeInTheDocument();
        expect(contests.getByText('Closes soon')).toHaveClass('panneau-tone-warning');
        expect(await widget('closed').findByText('No closed contests.')).toBeInTheDocument();
    });

    it('shows the error of a widget that fails, with a retry, without touching the others', async () => {
        let fail = true;
        renderDashboard({
            widgets: {
                ...DASHBOARD_DATA,
                answers: () =>
                    fail
                        ? new Response(JSON.stringify({ status: 500, title: 'Server error' }), {
                              status: 500,
                              headers: { 'Content-Type': 'application/problem+json' },
                          })
                        : { value: 129 },
            },
        });
        const answers = widget('answers');
        expect(await answers.findByText('This widget couldn’t load.')).toBeInTheDocument();
        expect(await widget('overdue').findByText('3')).toBeInTheDocument();
        fail = false;
        await userEvent.click(answers.getByRole('button', { name: 'Try again' }));
        expect(await answers.findByText('129')).toBeInTheDocument();
    });

    it('lets a plugin replace a built-in widget type, with its data checked', async () => {
        const BigStat = ({ data }: WidgetProps) => (
            <p>{`Big ${String((data as { value: number }).value)}`}</p>
        );
        const plugins = [definePlugin({ id: 'test.big-stat', widgets: { stat: BigStat } })];
        const { unmount } = renderDashboard({ plugins });
        expect(await widget('answers').findByText('Big 128')).toBeInTheDocument();
        unmount();
        // Data in the wrong shape for a stat still fails, whoever draws it
        renderDashboard({
            plugins,
            widgets: {
                ...DASHBOARD_DATA,
                answers: () =>
                    new Response(JSON.stringify({ value: 'many' }), {
                        headers: { 'Content-Type': 'application/json' },
                    }),
            },
        });
        expect(await widget('answers').findByText('This widget couldn’t load.')).toBeVisible();
        expect(widget('answers').queryByText(/^Big /)).toBeNull();
    });

    it('shows the error of data in the wrong shape', async () => {
        renderDashboard({
            widgets: {
                ...DASHBOARD_DATA,
                answers: () =>
                    new Response(JSON.stringify({ value: 'many' }), {
                        headers: { 'Content-Type': 'application/json' },
                    }),
            },
        });
        expect(await widget('answers').findByText('This widget couldn’t load.')).toBeVisible();
    });

    it('hides a widget the user can’t see, and the widgets of a resource they can’t list', async () => {
        const definition = createDashboardDefinition();
        definition.resources = definition.resources.map((resource) => ({
            ...resource,
            abilities: { viewAny: false },
        }));
        renderDashboard({
            definition,
            widgets: { ...DASHBOARD_DATA, overdue: new Response(null, { status: 403 }) },
        });
        expect(await widget('answers').findByText('128')).toBeInTheDocument();
        await waitFor(() => expect(document.querySelector('[data-widget="overdue"]')).toBeNull());
        expect(document.querySelector('[data-widget="to-judge"]')).toBeNull();
        expect(document.querySelector('[data-widget="latest"]')).toBeNull();
    });

    it('draws the widgets of plugins with their data, and says when no plugin draws a type', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
        function Weather({ widget: own, data }: WidgetProps) {
            return <p>{`${own.id}: ${(data as { sky: string }).sky}`}</p>;
        }
        const widgets: Widget[] = [
            { id: 'weather', type: 'weather', label: 'Weather' },
            { id: 'map', type: 'map', label: 'Map' },
        ];
        renderDashboard({
            definition: createDashboardDefinition(widgets),
            widgets: { weather: { sky: 'clear' }, map: { pins: [] } },
            plugins: [definePlugin({ id: 'weather', widgets: { weather: Weather } })],
        });
        expect(await screen.findByText('weather: clear')).toBeInTheDocument();
        expect(widget('map').getByText('This part of the page can’t be shown.')).toBeVisible();
        // The type is for the developer, in the console
        expect(warn).toHaveBeenCalledWith(
            '[panneau] No entry of the kind "widgets" for "map": no plugin gives one.',
        );
        warn.mockRestore();
    });

    it('draws a skeleton of the widgets on aggregates while they load', () => {
        renderDashboard({ definition: createDashboardDefinition(AGGREGATE_WIDGETS) });
        expect(document.querySelectorAll('[aria-busy="true"]')).toHaveLength(3);
        expect(widget('by-status').getByRole('status')).toHaveTextContent(
            'Loading Entries by status…',
        );
    });

    it('sums money in its currency, links to the list, and draws the meter of its target', async () => {
        renderDashboard({ definition: createDashboardDefinition(AGGREGATE_WIDGETS) });
        const fees = await widget('fees').findByRole('link');
        expect(fees).toHaveAttribute('href', '/panneau/resources/entries');
        expect(fees).toHaveTextContent('CA$120.00');
        const meter = widget('fees').getByRole('meter', { name: 'Entry fees' });
        expect(meter).toHaveAttribute('aria-valuetext', 'CA$120.00 of CA$100.00');
        expect(meter).toHaveClass('panneau-tone-danger');
    });

    it('draws a series of the entries per day, at 0 on the days without', async () => {
        renderDashboard({ definition: createDashboardDefinition(AGGREGATE_WIDGETS) });
        const table = await widget('submitted').findByRole('table', { name: 'Entries per day' });
        expect(
            within(table)
                .getAllByRole('row')
                .map((row) => row.textContent),
        ).toEqual([
            'October 1, 20262',
            'October 2, 20260',
            'October 3, 20261',
            'October 4, 20262',
            'October 5, 20260',
            'October 6, 20261',
            'October 7, 20260',
        ]);
        expect(widget('submitted').getAllByText('6').length).toBeGreaterThan(0);
    });

    it('breaks down the entries by status, with the labels and the links of the options', async () => {
        renderDashboard({ definition: createDashboardDefinition(AGGREGATE_WIDGETS) });
        const list = await widget('by-status').findByRole('list', { name: 'Entries by status' });
        expect(
            within(list)
                .getAllByRole('listitem')
                .map((item) => item.textContent),
        ).toEqual(['Accepted3', 'To judge2', 'Refused1']);
        expect(within(list).getByRole('link', { name: 'To judge' })).toHaveAttribute(
            'href',
            '/panneau/resources/entries?filter%5Bstatus%5D=to-judge',
        );
        expect(within(list).getAllByRole('listitem')[0]).toHaveClass('panneau-tone-success');
    });

    it('shows the error of aggregates in the wrong shape', async () => {
        renderDashboard({
            definition: createDashboardDefinition(AGGREGATE_WIDGETS),
            answer: (url) =>
                url.includes('/aggregate?')
                    ? new Response(JSON.stringify({ items: [{ label: 'No value' }] }), {
                          headers: { 'Content-Type': 'application/json' },
                      })
                    : undefined,
        });
        expect(await widget('by-status').findByText('This widget couldn’t load.')).toBeVisible();
        expect(await widget('fees').findByText('This widget couldn’t load.')).toBeVisible();
    });

    it('shows the list of the resources without widgets', () => {
        renderDashboard({ definition: createDashboardDefinition([]) });
        expect(screen.getByRole('link', { name: 'Entries' })).toHaveAttribute(
            'href',
            '/panneau/resources/entries',
        );
    });

    describe('a dashboard page (decision 0084)', () => {
        it('draws the widgets of its page under its label, without the welcome', async () => {
            const requests: string[] = [];
            renderDashboard({ page: 'activity', requests });
            expect(screen.getByRole('heading', { level: 1, name: 'Activity' })).toBeVisible();
            expect(screen.queryByText(WELCOME_ADA)).toBeNull();
            expect(document.title).toBe('Activity');
            expect(await widget('signups').findByText('42')).toBeInTheDocument();
            expect(await widget('accepted').findByRole('link')).toHaveAccessibleName(
                'Accepted entries 3',
            );
            expect(
                await widget('per-week').findByRole('table', { name: 'Entries per week' }),
            ).toBeInTheDocument();
            // Only its own widgets, whose data it asks for with its page
            expect(document.querySelector('[data-widget="overdue"]')).toBeNull();
            expect(requests).toContain('/panneau/api/dashboard/widgets/signups?page=activity');
            expect(requests.some((url) => url.includes('/dashboard/widgets/overdue'))).toBe(false);
        });

        it('draws the widgets on the aggregates of a resource, as the home page does', async () => {
            const requests: string[] = [];
            renderDashboard({
                definition: createDashboardDefinition(undefined, AGGREGATE_WIDGETS),
                page: 'activity',
                requests,
            });
            const list = await widget('by-status').findByRole('list', {
                name: 'Entries by status',
            });
            expect(within(list).getByRole('link', { name: 'To judge' })).toHaveAttribute(
                'href',
                '/panneau/resources/entries?filter%5Bstatus%5D=to-judge',
            );
            expect(
                await widget('fees').findByRole('meter', { name: 'Entry fees' }),
            ).toHaveAttribute('aria-valuetext', 'CA$120.00 of CA$100.00');
            expect(
                await widget('submitted').findByRole('table', { name: 'Entries per day' }),
            ).toBeInTheDocument();
            // From the aggregates of the resource, never from the endpoint of the widgets
            expect(requests).toContain(
                '/panneau/api/resources/entries/aggregate?measure=count&group=status',
            );
            expect(requests.some((url) => url.includes('/dashboard/widgets/'))).toBe(false);
        });

        it('shows the error of a widget that answers a 404, which is about no item here', async () => {
            renderDashboard({
                page: 'activity',
                widgets: {
                    ...DASHBOARD_DATA,
                    signups: () =>
                        new Response(JSON.stringify({ title: 'Not found', status: 404 }), {
                            status: 404,
                            headers: { 'Content-Type': 'application/problem+json' },
                        }),
                },
            });
            expect(
                await widget('signups').findByText('This widget couldn’t load.'),
            ).toBeInTheDocument();
            expect(await widget('accepted').findByRole('link')).toBeVisible();
        });

        it('doesn’t say it has nothing to show when every widget is hidden, about no item here', async () => {
            const forbidden = () =>
                new Response(JSON.stringify({ title: 'Forbidden', status: 403 }), {
                    status: 403,
                    headers: { 'Content-Type': 'application/problem+json' },
                });
            renderDashboard({
                definition: createDashboardDefinition(undefined, [
                    { id: 'signups', type: 'stat', label: 'Signups' },
                ]),
                page: 'activity',
                widgets: { ...DASHBOARD_DATA, signups: forbidden },
            });
            expect(
                await screen.findByRole('heading', { level: 1, name: 'Activity' }),
            ).toBeVisible();
            await waitFor(() => expect(document.querySelector('[data-widget]')).toBeNull());
            expect(screen.queryByText('There’s nothing to show here.')).toBeNull();
        });

        it('says it has nothing to show, without the list of the resources', () => {
            renderDashboard({
                definition: createDashboardDefinition(undefined, []),
                page: 'activity',
            });
            expect(screen.getByRole('heading', { level: 1, name: 'Activity' })).toBeVisible();
            expect(screen.getByText('This page has nothing to show yet.')).toBeVisible();
            expect(screen.queryByRole('link', { name: 'Entries' })).toBeNull();
        });

        it('draws the widgets of `pages.home` on the home page, rather than `dashboard`', async () => {
            const definition = createDashboardDefinition();
            definition.pages = {
                home: { component: 'dashboard', widgets: [{ id: 'answers', type: 'stat' }] },
            };
            delete definition.dashboard;
            renderDashboard({ definition });
            expect(screen.getByText(WELCOME_ADA)).toBeVisible();
            expect(await widget('answers').findByText('128')).toBeInTheDocument();
            expect(document.querySelector('[data-widget="overdue"]')).toBeNull();
        });
    });

    describe('a dashboard page with params (decision 0120)', () => {
        function withEntryPage() {
            const definition = createDashboardDefinition();
            definition.pages = {
                ...definition.pages,
                'entry-stats': {
                    component: 'dashboard',
                    label: 'Entry',
                    params: ['entry'],
                    widgets: [{ id: 'views', type: 'stat', label: 'Views' }],
                },
            };
            return definition;
        }
        const pages: Record<string, MockPage> = {
            'entry-stats': ({ params }) =>
                params.entry === '1'
                    ? { title: 'Stats: Spring photo' }
                    : params.entry === '2'
                      ? new Response(JSON.stringify({ title: 'Forbidden', status: 403 }), {
                            status: 403,
                            headers: { 'Content-Type': 'application/problem+json' },
                        })
                      : null,
        };
        const widgets: Record<string, MockWidget> = {
            views: ({ params }) => ({ value: Number(params.entry) * 10 }),
        };

        it('has the title the backend gives, and sends the params with the data of its widgets', async () => {
            const requests: string[] = [];
            renderDashboard({
                definition: withEntryPage(),
                page: 'entry-stats',
                params: { entry: '1' },
                pages,
                widgets,
                requests,
            });
            expect(
                await screen.findByRole('heading', { level: 1, name: 'Stats: Spring photo' }),
            ).toBeVisible();
            expect(document.title).toBe('Stats: Spring photo');
            expect(await widget('views').findByText('10')).toBeInTheDocument();
            expect(requests.map((url) => decodeURIComponent(url))).toEqual(
                expect.arrayContaining([
                    '/panneau/api/dashboard/pages/entry-stats?params[entry]=1',
                    '/panneau/api/dashboard/widgets/views?page=entry-stats&params[entry]=1',
                ]),
            );
        });

        it('is the not-found page when its params name nothing, and the forbidden one when the user can’t view it', async () => {
            const { unmount } = renderDashboard({
                definition: withEntryPage(),
                page: 'entry-stats',
                params: { entry: '9' },
                pages,
                widgets,
            });
            expect(
                await screen.findByRole('heading', { level: 1, name: 'Page not found' }),
            ).toBeVisible();
            expect(document.querySelector('[data-widget="views"]')).toBeNull();
            unmount();
            renderDashboard({
                definition: withEntryPage(),
                page: 'entry-stats',
                params: { entry: '2' },
                pages,
                widgets,
            });
            expect(await screen.findByRole('heading', { level: 1, name: /access/i })).toBeVisible();
        });

        it('hides a widget refused for the item it is about, with a 404 or a 403, and keeps the others', async () => {
            const definition = withEntryPage();
            const page = definition.pages?.['entry-stats'];
            if (page !== undefined && 'widgets' in page) {
                page.widgets = [
                    { id: 'views', type: 'stat', label: 'Views' },
                    { id: 'sources', type: 'stat', label: 'Sources' },
                    { id: 'shares', type: 'stat', label: 'Shares' },
                ];
            }
            const refused = (status: number) =>
                new Response(JSON.stringify({ title: 'Refused', status }), {
                    status,
                    headers: { 'Content-Type': 'application/problem+json' },
                });
            renderDashboard({
                definition,
                page: 'entry-stats',
                params: { entry: '1' },
                pages,
                widgets: {
                    ...widgets,
                    // Refused for this entry (decision 0120)
                    sources: () => refused(404),
                    shares: () => refused(403),
                },
            });
            await screen.findByRole('heading', { level: 1, name: 'Stats: Spring photo' });
            expect(await widget('views').findByText('10')).toBeInTheDocument();
            await waitFor(() =>
                expect(document.querySelector('[data-widget="sources"]')).toBeNull(),
            );
            await waitFor(() =>
                expect(document.querySelector('[data-widget="shares"]')).toBeNull(),
            );
            expect(screen.queryByText('This widget couldn’t load.')).toBeNull();
            // Others are shown: the page doesn't say it has nothing to show
            expect(screen.queryByText('There’s nothing to show here.')).toBeNull();
        });

        it('says it has nothing to show once every widget is refused for the item', async () => {
            const refused = (status: number) => () =>
                new Response(JSON.stringify({ title: 'Refused', status }), {
                    status,
                    headers: { 'Content-Type': 'application/problem+json' },
                });
            renderDashboard({
                definition: withEntryPage(),
                page: 'entry-stats',
                params: { entry: '1' },
                pages,
                widgets: { ...widgets, views: refused(404), readers: refused(403) },
            });
            await screen.findByRole('heading', { level: 1, name: 'Stats: Spring photo' });
            expect(await screen.findByText('There’s nothing to show here.')).toBeVisible();
            expect(document.querySelector('[data-widget]')).toBeNull();
            expect(screen.queryByText('This page has nothing to show yet.')).toBeNull();
        });
    });

    describe('the period of a dashboard page (decision 0084)', () => {
        afterEach(() => {
            vi.useRealTimers();
        });

        it('gives the widgets that follow it the days of the chosen period', async () => {
            // The entries are submitted from October 1 to 6
            vi.useFakeTimers({ toFake: ['Date'] });
            vi.setSystemTime(new Date(2026, 9, 9, 12));
            const user = userEvent.setup();
            const requests: string[] = [];
            renderDashboard({
                definition: createPeriodDefinition(),
                widgets: PERIOD_DATA,
                page: 'activity',
                requests,
            });
            const control = screen.getByRole('radiogroup', { name: 'Period' });
            expect(within(control).getByRole('radio', { name: '7 days' })).toBeChecked();
            // "All entries" doesn't follow the period: the control says which widgets do
            expect(screen.getByText('For Submitted and Visits')).toBeVisible();
            expect(
                await widget('submitted-in-period').findByRole('link', { name: /^Submitted 4/ }),
            ).toHaveAttribute(
                'href',
                '/panneau/resources/entries?filter%5Bsubmitted_at%5D%5Bfrom%5D=2026-10-03&filter%5Bsubmitted_at%5D%5Bto%5D=2026-10-09',
            );
            expect(
                await widget('visits').findByText('7d: 2026-10-03 to 2026-10-09'),
            ).toBeInTheDocument();
            expect(
                await widget('all').findByRole('link', { name: /^All entries 6/ }),
            ).toBeVisible();

            await user.click(within(control).getByRole('radio', { name: '30 days' }));
            expect(
                await widget('submitted-in-period').findByRole('link', { name: /^Submitted 6/ }),
            ).toBeVisible();
            expect(
                await widget('visits').findByText('30d: 2026-09-10 to 2026-10-09'),
            ).toBeInTheDocument();
            expect(decodeURIComponent(requests.at(-1) ?? '')).toBe(
                '/panneau/api/dashboard/widgets/visits?page=activity&period[option]=30d&period[from]=2026-09-10&period[to]=2026-10-09',
            );

            await user.click(within(control).getByRole('radio', { name: 'This month' }));
            expect(
                await widget('visits').findByText('month: 2026-10-01 to 2026-10-09'),
            ).toBeInTheDocument();
        });

        it('never shows the data of the previous period while the next one loads or fails', async () => {
            vi.useFakeTimers({ toFake: ['Date'] });
            vi.setSystemTime(new Date(2026, 9, 9, 12));
            const user = userEvent.setup();
            let release: () => void = () => undefined;
            const pending = new Promise<void>((resolve) => {
                release = resolve;
            });
            const requests: string[] = [];
            renderDashboard({
                definition: createPeriodDefinition(),
                widgets: PERIOD_DATA,
                page: 'activity',
                requests,
                // The requests of the 30 days fail, once their answer is released
                answer: (url) =>
                    decodeURIComponent(url).includes('2026-09-10')
                        ? new Response(JSON.stringify({ status: 500, title: 'Server error' }), {
                              status: 500,
                              headers: { 'Content-Type': 'application/problem+json' },
                          })
                        : undefined,
                delay: (url) =>
                    decodeURIComponent(url).includes('2026-09-10') ? pending : undefined,
            });
            const control = screen.getByRole('radiogroup', { name: 'Period' });
            expect(
                await widget('submitted-in-period').findByRole('link', { name: /^Submitted 4/ }),
            ).toBeVisible();
            expect(
                await widget('visits').findByText('7d: 2026-10-03 to 2026-10-09'),
            ).toBeInTheDocument();

            await user.click(within(control).getByRole('radio', { name: '30 days' }));
            // While the 30 days load: the skeletons, not the figures of the 7 days
            await waitFor(() => {
                expect(widget('visits').queryByText('7d: 2026-10-03 to 2026-10-09')).toBeNull();
            });
            expect(widget('visits').getByRole('status')).toHaveTextContent('Loading');
            expect(
                widget('submitted-in-period').queryByRole('link', { name: /^Submitted 4/ }),
            ).toBeNull();
            expect(widget('submitted-in-period').getByRole('status')).toHaveTextContent('Loading');

            // Then their errors
            release();
            expect(
                await widget('visits').findByText('This widget couldn’t load.'),
            ).toBeInTheDocument();
            expect(
                await widget('submitted-in-period').findByText('This widget couldn’t load.'),
            ).toBeInTheDocument();
            expect(widget('visits').queryByText(/^7d:/)).toBeNull();
            expect(
                widget('submitted-in-period').queryByRole('link', { name: /^Submitted 4/ }),
            ).toBeNull();
            // A widget that ignores the period keeps its data
            expect(widget('all').getByRole('link', { name: /^All entries 6/ })).toBeVisible();
        });

        it('sends no period to a widget that says it ignores it', async () => {
            const requests: string[] = [];
            const definition = createPeriodDefinition();
            const activity = definition.pages?.activity;
            if (activity?.widgets !== undefined) {
                activity.widgets = [{ id: 'visits', type: 'stat', settings: { period: false } }];
            }
            renderDashboard({ definition, widgets: PERIOD_DATA, page: 'activity', requests });
            expect(await widget('visits').findByText('All time')).toBeInTheDocument();
            expect(requests).toContain('/panneau/api/dashboard/widgets/visits?page=activity');
            // No widget follows it: the control doesn't list them
            expect(screen.queryByText(/^For /)).toBeNull();
        });
    });

    describe('combined widgets (decision 0089)', () => {
        afterEach(() => {
            vi.useRealTimers();
        });

        /** The page "Activity" with the combined widgets, on the 7 days to October 9. */
        function renderCombined(requests: string[] = []) {
            // The entries are submitted from October 1 to 6
            vi.useFakeTimers({ toFake: ['Date'] });
            vi.setSystemTime(new Date(2026, 9, 9, 12));
            const definition = createDashboardDefinition(DASHBOARD_WIDGETS, COMBINED_WIDGETS);
            const activity = definition.pages?.activity;
            if (activity !== undefined) {
                activity.period = { options: ['7d', '30d'], default: '7d' };
            }
            return renderDashboard({ definition, page: 'activity', requests });
        }

        it('draws a metric: its number, its change from the previous days, its trend, its parts', async () => {
            const requests: string[] = [];
            renderCombined(requests);
            expect(widget('submitted').getByRole('status')).toHaveTextContent('Loading Submitted…');
            // October 3 to 9: 4 entries; September 26 to October 2: 2
            const link = await widget('submitted').findByRole('link', { name: /^Submitted 4/ });
            expect(link).toHaveAttribute(
                'href',
                '/panneau/resources/entries?filter%5Bsubmitted_at%5D%5Bfrom%5D=2026-10-03&filter%5Bsubmitted_at%5D%5Bto%5D=2026-10-09',
            );
            const change = widget('submitted').getByText('100% from the previous 7 days');
            expect(change.parentElement).toHaveTextContent('Up 100% from the previous 7 days');
            expect(change.parentElement).toHaveClass('panneau-tone-success');
            expect(
                widget('submitted').getByRole('img', { name: 'Trend: from 1 to 0' }),
            ).toBeInTheDocument();
            const parts = widget('submitted').getByRole('list', { name: 'Submitted' });
            expect(
                within(parts)
                    .getAllByRole('listitem')
                    .map((item) => item.textContent),
            ).toEqual(['Accepted2', 'To judge1', 'Refused1']);
            expect(
                requests
                    .map((url) => decodeURIComponent(url))
                    .filter((url) => url.includes('measure=count') && !url.includes('group')),
            ).toContain(
                '/panneau/api/resources/entries/aggregate?filter[submitted_at][from]=2026-09-26&filter[submitted_at][to]=2026-10-02&measure=count',
            );
        });

        it('draws a line per value of a field, with a legend of their totals', async () => {
            renderCombined();
            const legend = await widget('per-status').findByRole('list', {
                name: 'Entries per status',
            });
            expect(
                within(legend)
                    .getAllByRole('listitem')
                    .map((item) => item.textContent),
            ).toEqual(['Accepted2', 'To judge1', 'Refused1']);
            expect(within(legend).getByRole('link', { name: 'To judge' })).toHaveAttribute(
                'href',
                '/panneau/resources/entries?filter%5Bsubmitted_at%5D%5Bfrom%5D=2026-10-03&filter%5Bsubmitted_at%5D%5Bto%5D=2026-10-09&filter%5Bstatus%5D=to-judge',
            );
            const table = widget('per-status').getByRole('table', { name: 'Entries per status' });
            expect(
                within(table)
                    .getAllByRole('columnheader')
                    .map((cell) => cell.textContent),
            ).toEqual(['Date', 'Accepted', 'To judge', 'Refused']);
        });

        it('draws a line per source, with the help of each, or the count of its alert', async () => {
            renderCombined();
            const legend = await widget('sources').findByRole('list', { name: 'Accepted and all' });
            expect(
                within(legend)
                    .getAllByRole('listitem')
                    .map((item) => item.textContent),
            ).toEqual(['AcceptedReady to publish2', 'All entries1 refused4']);
            expect(within(legend).getByText('1 refused')).toHaveClass('panneau-tone-danger');
        });

        it('draws a table of rows: their value, their change, their alert, their trend', async () => {
            renderCombined();
            const table = await widget('activity').findByRole('table', { name: 'Activity' });
            expect(
                within(table)
                    .getAllByRole('row')
                    .map((row) => row.textContent),
            ).toEqual(['TotalChangeAlertsTrend', 'Entries4+100%1 refused', 'FeesCA$70.00+40%']);
            expect(within(table).getByRole('link', { name: 'Fees' })).toHaveAttribute(
                'href',
                '/panneau/resources/entries?filter%5Bsubmitted_at%5D%5Bfrom%5D=2026-10-03&filter%5Bsubmitted_at%5D%5Bto%5D=2026-10-09',
            );
            // The number, then its help in an element of its own, both in the tone, a space between
            const help = within(table).getByText('refused');
            expect(help.closest('td')?.textContent).toBe('1 refused');
            expect(help.previousElementSibling?.textContent).toBe('1');
            expect(help.previousElementSibling).toHaveClass('panneau-tone-danger');
            // `panneau-dashboard-cell-help` once built, the class of the CSS Module here
            expect(help.className).toMatch(/cellHelp/);
            expect(help).toHaveClass('panneau-tone-danger');
            expect(within(table).getAllByText('+100%')[0]).toHaveClass('panneau-tone-success');
        });

        it('draws the help of a number only when there is a number', async () => {
            renderDashboard({
                definition: createDashboardDefinition([
                    { id: 'sends', type: 'table', label: 'Sends' },
                ]),
                widgets: {
                    sends: {
                        columns: [{ key: 'sent', label: 'Sent' }],
                        rows: [
                            { label: 'Morning', cells: { sent: { value: 114385, help: 'Dec 7' } } },
                            { label: 'Evening', cells: { sent: 9204 } },
                            { label: 'Weekend', cells: { sent: { value: null, help: 'Nov 27' } } },
                        ],
                    },
                },
            });
            const table = await widget('sends').findByRole('table', { name: 'Sends' });
            expect(
                within(table)
                    .getAllByRole('row')
                    .map((row) => row.querySelector('td')?.textContent),
            ).toEqual(['', '114,385 Dec 7', '9,204', '— Nov 27']);
            // Without a tone, muted by its class
            const help = within(table).getByText('Dec 7');
            expect(help.className).toMatch(/cellHelp/);
            expect(help).not.toHaveAttribute('data-toned');
            expect(within(table).getByText('9,204').nextSibling).toBeNull();
        });

        it('keeps one table for screen readers: the copy of its header that sticks is hidden', async () => {
            // A ResizeObserver that measures once, so that the copy is drawn
            vi.stubGlobal(
                'ResizeObserver',
                class {
                    constructor(private readonly callback: () => void) {}
                    observe() {
                        this.callback();
                    }
                    disconnect() {}
                },
            );
            try {
                renderDashboard({
                    definition: createDashboardDefinition([
                        { id: 'sends', type: 'table', label: 'Sends' },
                    ]),
                    widgets: {
                        sends: {
                            columns: [{ key: 'sent', label: 'Sent' }],
                            rows: [{ label: 'Morning', cells: { sent: 12 } }],
                        },
                    },
                });
                const table = await widget('sends').findByRole('table', { name: 'Sends' });
                // The header, and its copy
                const labels = await waitFor(() => {
                    const all = widget('sends').getAllByText('Sent');
                    expect(all).toHaveLength(2);
                    return all;
                });
                const copy = labels.find((label) => !table.contains(label));
                expect(widget('sends').getAllByRole('table')).toEqual([table]);
                expect(widget('sends').getAllByRole('columnheader')).toHaveLength(1);
                expect(within(table).getByRole('columnheader', { name: 'Sent' })).toHaveAttribute(
                    'scope',
                    'col',
                );
                expect(copy?.closest('[aria-hidden="true"]')).toBeInstanceOf(HTMLElement);
            } finally {
                vi.unstubAllGlobals();
            }
        });

        it('wraps the descriptions of a list with `wrap`, and opens links to other sites in a new tab', async () => {
            renderDashboard({
                definition: createDashboardDefinition(TEXT_WIDGETS),
                widgets: TEXT_DATA,
            });
            // Whole on as many lines as it takes, or one line (their heights: the story)
            const wrapped = await widget('definitions').findByText(/^The readers who came back/);
            const cut = await widget('notes').findByText(/^The readers who came back/);
            expect(wrapped).toHaveAttribute('data-lines', 'all');
            // The line that cuts it: its whole text is its tooltip
            expect(cut).toHaveAttribute(
                'title',
                expect.stringMatching(/^The readers who came back/),
            );
            expect(cut.parentElement).toHaveAttribute('data-lines', '1');
            expect(wrapped).not.toHaveAttribute('title');
            expect(widget('definitions').getByRole('link', { name: 'Sources' })).toHaveAttribute(
                'target',
                '_blank',
            );
            const local = widget('notes').getByRole('link', { name: 'Loyal readers' });
            expect(local).toHaveAttribute('href', '/panneau/resources/entries');
            expect(local).not.toHaveAttribute('target');
        });

        it('writes the cells of a column of text as they are, aligned to the start', async () => {
            renderDashboard({
                definition: createDashboardDefinition(TEXT_WIDGETS),
                widgets: TEXT_DATA,
            });
            const table = await widget('contracts').findByRole('table', { name: 'Contracts' });
            expect(
                within(table)
                    .getAllByRole('row')
                    .map((row) =>
                        [...row.querySelectorAll(':scope > td, :scope > th[scope="col"]')].map(
                            (cell) => cell.textContent,
                        ),
                    ),
            ).toEqual([
                ['', 'Contract', 'Amount', 'Note'],
                ['C-2026-0042', 'CA$12,500.00', ''],
                // `null` is a dash, as for a number; a missing or empty text is nothing
                ['—', '—', ''],
            ]);
            expect(within(table).getByText('C-2026-0042').closest('td')).toHaveAttribute(
                'data-align',
                'start',
            );
            expect(within(table).getByRole('columnheader', { name: 'Contract' })).toHaveAttribute(
                'data-align',
                'start',
            );
        });

        it('draws a metric without a value as no data, with its help, and a real 0 as 0', async () => {
            renderDashboard({
                definition: createDashboardDefinition(TEXT_WIDGETS),
                widgets: TEXT_DATA,
            });
            const revenue = await widget('revenue').findByText('No data');
            const card = revenue.closest('[data-widget]');
            expect(card).toHaveTextContent('Revenue—No dataReported at the end of the month');
            // Neutral, even with a tone in its data
            expect(card?.querySelector('.panneau-stat')?.className).not.toMatch(/panneau-tone-/);
            // No change, trend, target or parts of a number that isn't there
            expect(widget('revenue').queryByRole('img')).toBeNull();
            expect(widget('revenue').queryByRole('meter')).toBeNull();
            expect(widget('revenue').queryByRole('list')).toBeNull();
            expect(widget('revenue').queryByText(/from the previous/)).toBeNull();
            expect(await widget('refunds').findByText('0')).toBeInTheDocument();
            expect(widget('refunds').queryByText('No data')).toBeNull();
        });

        it('draws the data of their own, in the format of the widget, and hides empty widgets', async () => {
            renderDashboard({
                definition: createDashboardDefinition(COMBINED_ENDPOINT_WIDGETS),
                widgets: COMBINED_DATA,
            });
            expect(await widget('storage').findByText('1,530.3 MB')).toBeInTheDocument();
            // No period: the change is from the previous period
            expect(widget('storage').getByText('10% from the previous period')).toBeVisible();
            const parts = widget('storage').getByRole('list', { name: 'Storage' });
            // The 5 largest parts, then the rest
            expect(
                within(parts)
                    .getAllByRole('listitem')
                    .map((item) => item.textContent),
            ).toEqual([
                'Images900 MB',
                'Videos400 MB',
                'Audio120 MB',
                'Documents60 MB',
                'Fonts30 MB',
                'Other20.3 MB',
            ]);

            const costs = await widget('costs').findByRole('table', { name: 'Costs' });
            expect(
                within(costs)
                    .getAllByRole('row')
                    .map((row) => row.textContent),
            ).toEqual(['CostCallsTrend', 'Summaries$9.081,203 calls', 'Translations$0.42—']);
            expect(within(costs).getByText('$0.42')).toHaveClass('panneau-tone-warning');

            const legend = await widget('messages').findByRole('list', { name: 'Messages' });
            expect(
                within(legend)
                    .getAllByRole('listitem')
                    .map((item) => item.textContent),
            ).toEqual(['Emails32', 'Text messages1 failed3']);
            expect(document.querySelector('[data-widget="quiet"]')).toBeNull();
        });
    });
});
