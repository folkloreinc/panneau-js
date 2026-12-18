/**
 * The dashboard of the home page (decision 0064): the built-in widgets, on a resource or with data
 * of their own, on the mock backend. And a dashboard page of its own (decision 0084), and widgets
 * that combine several aggregates into one card (decision 0089).
 */
import type { Meta, StoryObj } from '@storybook/react-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { createRestAdapter } from '@panneau/data';
import { DataAdapterProvider } from '@panneau/data/query';
import { type DefinitionInput, type Widget, validateDefinition } from '@panneau/protocol';
import { type MockPage, type MockWidget, createMockBackend } from '@panneau/protocol/mock';

import {
    ACTIVITY_WIDGETS,
    AGGREGATE_WIDGETS,
    COMBINED_DATA,
    COMBINED_ENDPOINT_WIDGETS,
    COMBINED_WIDGETS,
    DASHBOARD_DATA,
    DASHBOARD_ITEMS,
    DASHBOARD_WIDGETS,
    LONG_TABLE_WIDGETS,
    PERIOD_DATA,
    TEXT_DATA,
    TEXT_WIDGETS,
    createDashboardDefinition,
    createPeriodDefinition,
    createRecentItems,
    createRegionRows,
} from '../__fixtures__/dashboard';
import { Dashboard } from './Dashboard';

interface DashboardStoryProps {
    widgets?: Widget[];
    /** The widgets of the dashboard page "Activity". */
    activity?: Widget[];
    /** The page of the dashboard: the home page without it. */
    page?: string;
    /** The values of the page's params, from its path (decision 0120). */
    params?: Record<string, string>;
    /** What the dashboard pages with params answer (decision 0120). */
    pages?: Record<string, MockPage>;
    data?: Record<string, MockWidget>;
    /** Requests never answer: every widget loads. */
    pending?: boolean;
    /** A definition and items of their own, in place of the fixture's. */
    definition?: () => DefinitionInput;
    items?: () => Record<string, Record<string, unknown>[]>;
}

function DashboardStory({
    widgets = DASHBOARD_WIDGETS,
    activity = ACTIVITY_WIDGETS,
    page,
    params,
    pages,
    data = DASHBOARD_DATA,
    pending = false,
    definition: createDefinition,
    items,
}: DashboardStoryProps) {
    const [state] = useState(() => {
        const definition = createDefinition?.() ?? createDashboardDefinition(widgets, activity);
        const backend = createMockBackend({
            definition,
            items: items?.() ?? DASHBOARD_ITEMS,
            widgets: data,
            ...(pages !== undefined && { pages }),
        });
        const parsed = validateDefinition(definition);
        if (!parsed.success) {
            throw new Error('Invalid definition.');
        }
        return {
            definition: parsed.data,
            adapter: createRestAdapter({
                baseUrl: '/panneau/api',
                fetch: pending ? () => new Promise<Response>(() => undefined) : backend.fetch,
            }),
            queryClient: new QueryClient({ defaultOptions: { queries: { retry: false } } }),
        };
    });
    return (
        <QueryClientProvider client={state.queryClient}>
            <DataAdapterProvider adapter={state.adapter}>
                <Dashboard
                    definition={state.definition}
                    basePath="/panneau"
                    {...(page !== undefined && { page })}
                    {...(params !== undefined && { params })}
                />
            </DataAdapterProvider>
        </QueryClientProvider>
    );
}

const meta = {
    title: 'App/Dashboard',
    component: DashboardStory,
} satisfies Meta<typeof DashboardStory>;

export default meta;
type Story = StoryObj<typeof meta>;

const widgetOf = (canvasElement: HTMLElement, id: string) => {
    const element = canvasElement.querySelector(`[data-widget="${id}"]`);
    if (!(element instanceof HTMLElement)) {
        throw new Error(`No widget ${id}.`);
    }
    return within(element);
};

/** Every built-in type: stats, a series and lists, on a resource or with data of their own. */
export const Widgets: Story = {
    play: async ({ canvasElement }) => {
        await expect(
            await widgetOf(canvasElement, 'to-judge').findByRole('link'),
        ).toHaveAccessibleName('Entries to judge 2');
        await expect(
            await widgetOf(canvasElement, 'latest').findByRole('link', {
                name: 'Fog on the river',
            }),
        ).toBeVisible();
        await expect(
            await widgetOf(canvasElement, 'per-day').findByRole('table', {
                name: 'Entries per day',
            }),
        ).toBeInTheDocument();
    },
};

/** Stats: a count of a list, a number that calls for attention, a plain number. */
export const Stats: Story = {
    args: { widgets: DASHBOARD_WIDGETS.filter((widget) => widget.type === 'stat') },
    play: async ({ canvasElement }) => {
        await expect(
            await widgetOf(canvasElement, 'overdue').findByRole('link'),
        ).toHaveAccessibleName('Overdue 3 Since Monday');
    },
};

/** A series by day, the whole width. */
export const Series: Story = {
    args: { widgets: [{ id: 'per-day', type: 'series', label: 'Entries per day', width: 12 }] },
    play: async ({ canvasElement }) => {
        await expect(await within(canvasElement).findByText('Total')).toBeVisible();
    },
};

/** A series by month. */
export const SeriesByMonth: Story = {
    args: {
        widgets: [{ id: 'per-month', type: 'series', label: 'Entries per month' }],
        data: {
            'per-month': {
                period: 'month',
                points: [
                    { date: '2026-08-01', value: 120 },
                    { date: '2026-09-01', value: 340 },
                    { date: '2026-10-01', value: 280 },
                ],
                total: 740,
            },
        },
    },
    play: async ({ canvasElement }) => {
        await expect(await within(canvasElement).findByText('2026')).toBeVisible();
        await expect(within(canvasElement).getByText('Oct')).toBeVisible();
        // The full month in the table
        await expect(
            within(canvasElement).getByRole('row', { name: 'October 2026 280' }),
        ).toBeInTheDocument();
    },
};

/** Lists: the latest items of a resource with their badge, and a list of its own. */
export const Lists: Story = {
    args: {
        widgets: DASHBOARD_WIDGETS.filter(
            (widget) => widget.type === 'list' && widget.id !== 'closed',
        ),
    },
    play: async ({ canvasElement }) => {
        const contests = widgetOf(canvasElement, 'contests');
        await expect(await contests.findByText('Closes soon')).toBeVisible();
        await expect(contests.getByRole('link', { name: 'See all' })).toBeVisible();
    },
};

/**
 * On the aggregates of a resource (decision 0084): a sum of fees against its budget, the entries
 * per day, and per status, each bar a link to the list filtered by it.
 */
export const Aggregates: Story = {
    args: { widgets: AGGREGATE_WIDGETS },
    play: async ({ canvasElement }) => {
        await expect(
            await widgetOf(canvasElement, 'fees').findByRole('meter', { name: 'Entry fees' }),
        ).toHaveAttribute('aria-valuetext', 'CA$120.00 of CA$100.00');
        await expect(
            await widgetOf(canvasElement, 'submitted').findByRole('table', {
                name: 'Entries per day',
            }),
        ).toBeInTheDocument();
        await expect(
            await widgetOf(canvasElement, 'by-status').findByRole('link', { name: 'To judge' }),
        ).toHaveAttribute('href', '/panneau/resources/entries?filter%5Bstatus%5D=to-judge');
    },
};

/** A breakdown with data of its own: the rest of the total as "Other". */
export const Breakdown: Story = {
    args: {
        widgets: [{ id: 'by-tool', type: 'breakdown', label: 'Runs by tool' }],
        data: {
            'by-tool': {
                items: [
                    { label: 'Summaries', value: 182 },
                    { label: 'Translations', value: 94 },
                    { label: 'Failed runs', value: 7, tone: 'danger', url: '#failed' },
                ],
                total: 314,
                other: 31,
            },
        },
    },
    play: async ({ canvasElement }) => {
        const breakdown = widgetOf(canvasElement, 'by-tool');
        await expect(await breakdown.findByText('Other')).toBeVisible();
        await expect(breakdown.getByRole('link', { name: 'Failed runs' })).toBeVisible();
    },
};

/** Empty: a list without items says so, and a series without points draws its baseline. */
export const Empty: Story = {
    args: {
        widgets: [
            { id: 'closed', type: 'list', label: 'Closed contests' },
            { id: 'none', type: 'list', label: 'Reports' },
            { id: 'quiet', type: 'series', label: 'Entries per day' },
            { id: 'zero', type: 'stat', label: 'Overdue' },
            { id: 'parts', type: 'breakdown', label: 'Entries by status' },
        ],
        data: {
            closed: { items: [], empty: 'No closed contests.' },
            none: { items: [] },
            quiet: { period: 'day', points: [], total: 0 },
            zero: { value: 0, help: 'Nothing late' },
            parts: { items: [], total: 0 },
        },
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(await canvas.findByText('No closed contests.')).toBeVisible();
        await waitFor(() => expect(canvas.getAllByText('Nothing here yet.')).toHaveLength(2));
    },
};

/** Without widgets: the list of the resources. */
export const NoWidgets: Story = {
    args: { widgets: [] },
    play: async ({ canvasElement }) => {
        await expect(within(canvasElement).getByRole('link', { name: 'Entries' })).toBeVisible();
    },
};

/**
 * A dashboard page of its own, "Activity" (decision 0084): its label above its widgets, without the
 * welcome of the home page. A menu links to it as to any page.
 */
export const DashboardPage: Story = {
    args: { page: 'activity' },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(canvas.getByRole('heading', { level: 1, name: 'Activity' })).toBeVisible();
        await expect(canvas.queryByText(/, Ada\.$/)).toBeNull();
        await expect(
            await widgetOf(canvasElement, 'accepted').findByRole('link'),
        ).toHaveAccessibleName('Accepted entries 3');
        await expect(await widgetOf(canvasElement, 'signups').findByText('42')).toBeVisible();
        await expect(
            await widgetOf(canvasElement, 'per-week').findByRole('table', {
                name: 'Entries per week',
            }),
        ).toBeInTheDocument();
    },
};

/** A dashboard page about one entry, with its param in the path, and the title of the entry. */
const entryPage = () => {
    const definition = createDashboardDefinition();
    definition.pages = {
        ...definition.pages,
        'entry-stats': {
            component: 'dashboard',
            label: 'Entry',
            params: ['entry'],
            widgets: [
                { id: 'views', type: 'stat', label: 'Views' },
                { id: 'readers', type: 'stat', label: 'Readers' },
            ],
        },
    };
    return definition;
};

/**
 * A dashboard page with params (decision 0120): the backend resolves the entry of its path, gives
 * its title, and its widgets get the param.
 */
export const PageWithParams: Story = {
    args: {
        page: 'entry-stats',
        params: { entry: '12' },
        definition: entryPage,
        pages: { 'entry-stats': ({ params }) => ({ title: `Stats: entry ${params.entry}` }) },
        data: {
            views: ({ params }) => ({ value: Number(params.entry) * 100 }),
            readers: ({ params }) => ({ value: Number(params.entry) * 7 }),
        },
    },
    play: async ({ canvasElement }) => {
        await expect(
            await within(canvasElement).findByRole('heading', {
                level: 1,
                name: 'Stats: entry 12',
            }),
        ).toBeVisible();
        await expect(await widgetOf(canvasElement, 'views').findByText('1,200')).toBeVisible();
        await expect(await widgetOf(canvasElement, 'readers').findByText('84')).toBeVisible();
    },
};

/**
 * A widget refused for the entry of the page (a `404` of its data, decision 0120) is hidden; the
 * others stay.
 */
export const PageWithParamsRefusedWidget: Story = {
    args: {
        page: 'entry-stats',
        params: { entry: '12' },
        definition: entryPage,
        pages: { 'entry-stats': ({ params }) => ({ title: `Stats: entry ${params.entry}` }) },
        data: {
            views: ({ params }) => ({ value: Number(params.entry) * 100 }),
            readers: () =>
                new Response(JSON.stringify({ title: 'Not found', status: 404 }), {
                    status: 404,
                    headers: { 'Content-Type': 'application/problem+json' },
                }),
        },
    },
    play: async ({ canvasElement }) => {
        await expect(
            await within(canvasElement).findByRole('heading', {
                level: 1,
                name: 'Stats: entry 12',
            }),
        ).toBeVisible();
        await expect(await widgetOf(canvasElement, 'views').findByText('1,200')).toBeVisible();
        await waitFor(() =>
            expect(canvasElement.querySelector('[data-widget="readers"]')).toBeNull(),
        );
    },
};

/** Every widget refused for the entry of the page: the page says it has nothing to show. */
export const PageWithParamsAllRefused: Story = {
    args: {
        page: 'entry-stats',
        params: { entry: '12' },
        definition: entryPage,
        pages: { 'entry-stats': ({ params }) => ({ title: `Stats: entry ${params.entry}` }) },
        data: {
            views: () =>
                new Response(JSON.stringify({ title: 'Not found', status: 404 }), {
                    status: 404,
                    headers: { 'Content-Type': 'application/problem+json' },
                }),
            readers: () =>
                new Response(JSON.stringify({ title: 'Forbidden', status: 403 }), {
                    status: 403,
                    headers: { 'Content-Type': 'application/problem+json' },
                }),
        },
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(
            await canvas.findByRole('heading', { level: 1, name: 'Stats: entry 12' }),
        ).toBeVisible();
        await expect(await canvas.findByText('There’s nothing to show here.')).toBeVisible();
        await expect(canvasElement.querySelector('[data-widget]')).toBeNull();
    },
};

/** While the backend resolves the params of a page: a skeleton of its title. */
export const PageWithParamsLoading: Story = {
    args: { page: 'entry-stats', params: { entry: '12' }, definition: entryPage, pending: true },
    play: async ({ canvasElement }) => {
        await expect(canvasElement.querySelector('[aria-busy="true"]')).not.toBeNull();
        await expect(within(canvasElement).getByRole('status')).toBeInTheDocument();
    },
};

/** A dashboard page without widgets says so, without the list of the resources. */
export const EmptyDashboardPage: Story = {
    args: { page: 'activity', activity: [] },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(canvas.getByText('This page has nothing to show yet.')).toBeVisible();
        await expect(canvas.queryByRole('link', { name: 'Entries' })).toBeNull();
    },
};

/** While the widgets load: each draws the skeleton of its type, and says it loads. */
export const Loading: Story = {
    args: { pending: true },
    play: async ({ canvasElement }) => {
        await expect(canvasElement.querySelectorAll('[aria-busy="true"]')).toHaveLength(
            DASHBOARD_WIDGETS.length,
        );
        await expect(within(canvasElement).getAllByRole('status')[0]).toHaveTextContent(
            'Loading Entries to judge…',
        );
    },
};

let answersFail = true;

/** A widget that fails: its error and "Try again", the others unaffected. A 403 hides a widget. */
export const Errors: Story = {
    args: {
        data: {
            ...DASHBOARD_DATA,
            answers: () =>
                answersFail
                    ? new Response(JSON.stringify({ status: 500, title: 'Server error' }), {
                          status: 500,
                          headers: { 'Content-Type': 'application/problem+json' },
                      })
                    : { value: 129, help: 'Back up' },
            contests: new Response(null, { status: 403 }),
        },
    },
    play: async ({ canvasElement }) => {
        answersFail = true;
        const answers = widgetOf(canvasElement, 'answers');
        await expect(await answers.findByText('This widget couldn’t load.')).toBeVisible();
        await expect(await widgetOf(canvasElement, 'overdue').findByText('3')).toBeVisible();
        await waitFor(() =>
            expect(canvasElement.querySelector('[data-widget="contests"]')).toBeNull(),
        );
        answersFail = false;
        await userEvent.click(answers.getByRole('button', { name: 'Try again' }));
        await expect(await answers.findByText('129')).toBeVisible();
    },
};

/**
 * A dashboard page with a period (decision 0084): the stat of the entries submitted in it and the
 * widget with data of its own follow it, "All entries" doesn't, and the control says so.
 */
export const Period: Story = {
    args: {
        page: 'activity',
        definition: () =>
            createPeriodDefinition({
                options: ['7d', '30d', '90d', 'month', 'year'],
                default: '7d',
            }),
        items: () => createRecentItems(),
        data: PERIOD_DATA,
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const control = canvas.getByRole('radiogroup', { name: 'Period' });
        await expect(within(control).getByRole('radio', { name: '7 days' })).toBeChecked();
        await expect(canvas.getByText('For Submitted and Visits')).toBeVisible();
        await expect(
            await widgetOf(canvasElement, 'submitted-in-period').findByRole('link', {
                name: /^Submitted 2/,
            }),
        ).toBeVisible();
        await userEvent.click(within(control).getByRole('radio', { name: '90 days' }));
        await expect(
            await widgetOf(canvasElement, 'submitted-in-period').findByRole('link', {
                name: /^Submitted 4/,
            }),
        ).toBeVisible();
        await expect(
            await widgetOf(canvasElement, 'all').findByRole('link', { name: /^All entries 4/ }),
        ).toBeVisible();
    },
};

/** The page "Activity" with the combined widgets, over a period of 30 days by default. */
function createCombinedDefinition(): DefinitionInput {
    const definition = createDashboardDefinition(DASHBOARD_WIDGETS, COMBINED_WIDGETS);
    const activity = definition.pages?.activity;
    if (activity !== undefined) {
        activity.period = { options: ['7d', '30d', '90d'], default: '30d' };
    }
    return definition;
}

/**
 * Combined widgets on the entries (decision 0089), each answering several questions in one card:
 * a metric with its change from the previous 30 days, its trend and its parts; a line per status;
 * a line per source with an alert; and a table of rows with their change and their trend.
 */
export const Combined: Story = {
    args: {
        page: 'activity',
        definition: createCombinedDefinition,
        items: () => createRecentItems(),
    },
    play: async ({ canvasElement }) => {
        // 3 entries in the last 30 days, 1 in the 30 before
        await expect(
            await widgetOf(canvasElement, 'submitted').findByRole('link', {
                name: /^Submitted 3/,
            }),
        ).toBeVisible();
        await expect(
            widgetOf(canvasElement, 'submitted').getByText('200% from the previous 30 days'),
        ).toBeVisible();
        await expect(
            await widgetOf(canvasElement, 'per-status').findByRole('list', {
                name: 'Entries per status',
            }),
        ).toBeVisible();
        // No refused entry in the last 30 days: no alert
        await expect(
            await widgetOf(canvasElement, 'sources').findByRole('link', { name: 'All entries' }),
        ).toBeVisible();
        await expect(widgetOf(canvasElement, 'sources').queryByText('1 refused')).toBeNull();
        const table = await widgetOf(canvasElement, 'activity').findByRole('table', {
            name: 'Activity',
        });
        await expect(within(table).getAllByRole('row')).toHaveLength(3);
        await userEvent.click(within(canvasElement).getByRole('radio', { name: '90 days' }));
        await expect(
            await widgetOf(canvasElement, 'submitted').findByRole('link', {
                name: /^Submitted 4/,
            }),
        ).toBeVisible();
        await expect(
            await widgetOf(canvasElement, 'sources').findByText('1 refused'),
        ).toBeVisible();
    },
};

/** While they load: a combined widget draws the skeleton of its type, and says it loads. */
export const CombinedLoading: Story = {
    args: { page: 'activity', definition: createCombinedDefinition, pending: true },
    play: async ({ canvasElement }) => {
        await expect(canvasElement.querySelectorAll('[aria-busy="true"]')).toHaveLength(
            COMBINED_WIDGETS.length,
        );
        await expect(widgetOf(canvasElement, 'submitted').getByRole('status')).toHaveTextContent(
            'Loading Submitted…',
        );
    },
};

/**
 * Combined widgets with data of their own (decision 0089): a metric in megabytes, a table of
 * costs in dollars, stacked lines with an alert, and a stat at 0 that hides itself.
 */
export const CombinedData: Story = {
    args: { widgets: COMBINED_ENDPOINT_WIDGETS, data: COMBINED_DATA },
    play: async ({ canvasElement }) => {
        await expect(
            await widgetOf(canvasElement, 'storage').findByText('1,530.3 MB'),
        ).toBeVisible();
        await expect(
            await widgetOf(canvasElement, 'costs').findByRole('link', { name: 'Summaries' }),
        ).toBeVisible();
        await expect(
            await widgetOf(canvasElement, 'messages').findByText('1 failed'),
        ).toBeVisible();
        await waitFor(() =>
            expect(canvasElement.querySelector('[data-widget="quiet"]')).toBeNull(),
        );
    },
};

/**
 * Text and no data (decision 0119): a list whose descriptions wrap, with a link to another site in
 * a new tab, a table with columns of text, a metric without data, and one at a real 0.
 */
export const TextAndNoData: Story = {
    args: { widgets: TEXT_WIDGETS, data: TEXT_DATA },
    play: async ({ canvasElement }) => {
        const definitions = widgetOf(canvasElement, 'definitions');
        const wrapped = await definitions.findByText(/^The readers who came back/);
        const cut = await widgetOf(canvasElement, 'notes').findByText(/^The readers who came back/);
        // Whole on several lines, or cut on one
        await expect(wrapped.getBoundingClientRect().height).toBeGreaterThan(
            cut.getBoundingClientRect().height * 1.5,
        );
        await expect(definitions.getByRole('link', { name: 'Sources' })).toHaveAttribute(
            'target',
            '_blank',
        );
        const contracts = widgetOf(canvasElement, 'contracts');
        await expect(await contracts.findByText('C-2026-0042')).toBeVisible();
        const revenue = widgetOf(canvasElement, 'revenue');
        await expect(await revenue.findByText('No data')).toBeInTheDocument();
        await expect(revenue.getByText('Reported at the end of the month')).toBeVisible();
        await expect(await widgetOf(canvasElement, 'refunds').findByText('0')).toBeVisible();
    },
};

/**
 * Tables with more rows than the default 8 (decision 0128): 12 rows with `maxRows: 12`, 15 rows
 * with `maxRows: null`, and 10 rows on the entries with `maxRows: 10`, each drawn whole. A table
 * without `maxRows` that gets 9 rows still draws the error: its limit stays 8.
 */
export const LongTables: Story = {
    args: {
        widgets: LONG_TABLE_WIDGETS,
        data: {
            regions: createRegionRows(12),
            'all-regions': createRegionRows(15),
            // Past the mock backend's own check, for the client's
            'default-regions': () =>
                new Response(JSON.stringify(createRegionRows(9)), {
                    headers: { 'Content-Type': 'application/json' },
                }),
        },
    },
    play: async ({ canvasElement }) => {
        const rowsOf = async (id: string, name: string) =>
            within(await widgetOf(canvasElement, id).findByRole('table', { name })).getAllByRole(
                'row',
            );
        // A row of headers, then a row per region
        await expect(await rowsOf('regions', 'Visits by region')).toHaveLength(13);
        await expect(
            widgetOf(canvasElement, 'regions').getByRole('rowheader', { name: 'Region 12' }),
        ).toBeInTheDocument();
        await expect(await rowsOf('all-regions', 'All regions')).toHaveLength(16);
        await expect(await rowsOf('entries-table', 'Entries by status')).toHaveLength(11);
        await expect(
            await widgetOf(canvasElement, 'default-regions').findByText(
                'This widget couldn’t load.',
            ),
        ).toBeVisible();
    },
};
