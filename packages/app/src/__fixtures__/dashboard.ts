import type { DefinitionInput, OverviewPeriod, Widget } from '@panneau/protocol';
import type { MockWidget } from '@panneau/protocol/mock';

import { createDefinition } from './definition';

/** The widgets of the dashboard fixture: each built-in type, on a resource or with its own data. */
export const DASHBOARD_WIDGETS: Widget[] = [
    {
        id: 'to-judge',
        type: 'stat',
        label: 'Entries to judge',
        settings: { resource: 'entries', query: { 'filter[status]': 'to-judge' } },
    },
    { id: 'overdue', type: 'stat', label: 'Overdue' },
    { id: 'answers', type: 'stat', label: 'Answers today' },
    { id: 'per-day', type: 'series', label: 'Entries per day', width: 8 },
    {
        id: 'latest',
        type: 'list',
        label: 'Latest entries',
        width: 4,
        settings: { resource: 'entries', query: { sort: '-title' } },
    },
    { id: 'contests', type: 'list', label: 'Open contests' },
    { id: 'closed', type: 'list', label: 'Closed contests' },
];

/**
 * Widgets on the aggregates of the entries (decision 0084): a count per day, the entries per
 * status, and the sum of their fees against a budget.
 */
export const AGGREGATE_WIDGETS: Widget[] = [
    {
        id: 'fees',
        type: 'stat',
        label: 'Entry fees',
        settings: { resource: 'entries', measure: 'sum:fee', target: 10000 },
    },
    {
        id: 'submitted',
        type: 'series',
        label: 'Entries per day',
        width: 8,
        settings: {
            resource: 'entries',
            group: 'day:submitted_at',
            query: {
                'filter[submitted_at][from]': '2026-10-01',
                'filter[submitted_at][to]': '2026-10-07',
            },
        },
    },
    {
        id: 'by-status',
        type: 'breakdown',
        label: 'Entries by status',
        width: 4,
        settings: { resource: 'entries', group: 'status' },
    },
];

/** The widgets of "Activity", a dashboard page of its own (decision 0084). */
export const ACTIVITY_WIDGETS: Widget[] = [
    {
        id: 'accepted',
        type: 'stat',
        label: 'Accepted entries',
        settings: { resource: 'entries', query: { 'filter[status]': 'accepted' } },
    },
    { id: 'signups', type: 'stat', label: 'Sign-ups this week' },
    { id: 'per-week', type: 'series', label: 'Entries per week', width: 12 },
];

/**
 * A definition with a resource of entries, whose status is a `select` with tones: the widgets of
 * the home page, and those of the dashboard page "Activity".
 */
export function createDashboardDefinition(
    widgets: Widget[] = DASHBOARD_WIDGETS,
    activity: Widget[] = ACTIVITY_WIDGETS,
): DefinitionInput {
    return createDefinition({
        resources: [
            {
                id: 'entries',
                label: { singular: 'entry', plural: 'entries' },
                itemTitle: 'title',
                fields: [
                    { name: 'title', type: 'text' },
                    {
                        name: 'status',
                        type: 'select',
                        options: [
                            { value: 'to-judge', label: 'To judge', tone: 'warning' },
                            { value: 'accepted', label: 'Accepted', tone: 'success' },
                            { value: 'refused', label: 'Refused' },
                        ],
                    },
                    { name: 'submitted_at', type: 'datetime' },
                    { name: 'fee', type: 'money', settings: { currency: 'CAD' } },
                ],
                list: {
                    columns: [{ field: 'title' }, { field: 'status' }],
                    filters: [
                        { id: 'status', type: 'select' },
                        { id: 'submitted_at', type: 'date-range' },
                    ],
                    sorts: ['title'],
                    aggregates: { sum: ['fee'], groupBy: ['status'], dates: ['submitted_at'] },
                },
                abilities: { viewAny: true },
            },
        ],
        pages: {
            home: { component: 'dashboard' },
            activity: { component: 'dashboard', label: 'Activity', widgets: activity },
        },
        dashboard: { widgets },
    });
}

/** The date an entry was submitted, and its fee in cents. */
function entry(day: string, fee: number) {
    return { submitted_at: `${day}T14:00:00Z`, fee: { amount: fee, currency: 'CAD' } };
}

/** The items of the entries. */
export const DASHBOARD_ITEMS = {
    entries: [
        { id: '1', title: 'A garden in winter', status: 'to-judge', ...entry('2026-10-01', 2500) },
        { id: '2', title: 'Bridges at night', status: 'accepted', ...entry('2026-10-01', 2500) },
        { id: '3', title: 'City lights', status: 'to-judge', ...entry('2026-10-03', 2500) },
        { id: '4', title: 'Dunes', status: 'refused', ...entry('2026-10-04', 1500) },
        { id: '5', title: 'Early frost', status: 'accepted', ...entry('2026-10-04', 1500) },
        { id: '6', title: 'Fog on the river', status: 'accepted', ...entry('2026-10-06', 1500) },
    ],
};

const PER_DAY = [4, 6, 3, 8, 12, 9, 14, 11, 7, 10, 15, 13, 9, 16];

/** The data of the widgets with data of their own, for the mock backend. */
export const DASHBOARD_DATA: Record<string, MockWidget> = {
    overdue: { value: 3, help: 'Since Monday', tone: 'danger', url: '/panneau/resources/entries' },
    answers: { value: 128, help: '12 more than yesterday' },
    'per-day': {
        period: 'day',
        points: PER_DAY.map((value, index) => ({
            date: `2026-10-${String(index + 5).padStart(2, '0')}`,
            value,
        })),
        total: PER_DAY.reduce((sum, value) => sum + value, 0),
    },
    contests: {
        items: [
            {
                title: 'Spring photo contest',
                meta: '12 entries',
                url: '/panneau/resources/entries',
                badge: { label: 'Open', tone: 'success' },
            },
            {
                title: 'Short stories',
                description: 'Closes Friday',
                meta: '3 entries',
                badge: { label: 'Closes soon', tone: 'warning' },
            },
        ],
        url: '/panneau/resources/entries',
    },
    closed: { items: [], empty: 'No closed contests.' },
    // On "Activity"
    signups: { value: 42, help: '6 more than last week', tone: 'success' },
    'per-week': {
        period: 'week',
        // Mondays, from August 31
        points: PER_DAY.slice(0, 8).map((value, index) => ({
            date: new Date(Date.UTC(2026, 7, 31 + index * 7)).toISOString().slice(0, 10),
            value: value * 5,
        })),
        total: PER_DAY.slice(0, 8).reduce((sum, value) => sum + value * 5, 0),
    },
};

/**
 * The widgets of the summary above the list of entries (decision 0084): a count and a sum that
 * follow the list, a count of every entry that doesn't, a breakdown by status, and a widget with
 * data of its own.
 */
export const SUMMARY_WIDGETS: Widget[] = [
    { id: 'shown', type: 'stat', label: 'Entries', settings: { resource: 'entries' } },
    {
        id: 'everything',
        type: 'stat',
        label: 'All entries',
        settings: { resource: 'entries', followsList: false },
    },
    {
        id: 'fees-shown',
        type: 'stat',
        label: 'Entry fees',
        settings: { resource: 'entries', measure: 'sum:fee' },
    },
    { id: 'queue', type: 'stat', label: 'In the queue' },
    {
        id: 'status',
        type: 'breakdown',
        label: 'Entries by status',
        width: 12,
        settings: { resource: 'entries', group: 'status' },
    },
];

/** The data of the widget of the summary with data of its own: it follows the list too. */
export const SUMMARY_DATA: Record<string, MockWidget> = {
    queue: ({ query }) => ({
        value: query.filter?.status === 'accepted' ? 0 : 4,
        help: query.filter?.status !== undefined ? 'Of the shown entries' : 'Of every entry',
    }),
};

/** The dashboard definition, with a summary above the list of entries (decision 0084). */
export function createSummaryDefinition(
    widgets: Widget[] = SUMMARY_WIDGETS,
    list?: 'collapsed',
    period?: OverviewPeriod,
): DefinitionInput {
    const definition = createDashboardDefinition();
    return {
        ...definition,
        resources: definition.resources.map((resource) => ({
            ...resource,
            summary: {
                widgets,
                ...(list !== undefined && { list }),
                ...(period !== undefined && { period }),
            },
        })),
    };
}

/**
 * The widgets of a dashboard page with a period (decision 0084): entries submitted in the period,
 * a widget with data of its own that gets it, and every entry, which doesn't follow it.
 */
export const PERIOD_WIDGETS: Widget[] = [
    {
        id: 'submitted-in-period',
        type: 'stat',
        label: 'Submitted',
        settings: { resource: 'entries', period: 'submitted_at' },
    },
    { id: 'visits', type: 'stat', label: 'Visits' },
    { id: 'all', type: 'stat', label: 'All entries', settings: { resource: 'entries' } },
];

/** The data of the widget with data of its own: the days of its period. */
export const PERIOD_DATA: Record<string, MockWidget> = {
    visits: ({ period }) => ({
        value: period !== null ? 100 : 0,
        help: period !== null ? `${period.option}: ${period.from} to ${period.to}` : 'All time',
    }),
};

/** The dashboard definition, with a period on the page "Activity" (decision 0084). */
export function createPeriodDefinition(
    period: OverviewPeriod = { options: ['7d', '30d', 'month'], default: '7d' },
): DefinitionInput {
    const definition = createDashboardDefinition(DASHBOARD_WIDGETS, PERIOD_WIDGETS);
    return {
        ...definition,
        pages: {
            ...definition.pages,
            activity: {
                component: 'dashboard',
                label: 'Activity',
                widgets: PERIOD_WIDGETS,
                period,
            },
        },
    };
}

/** Entries submitted 1, 3, 10 and 40 days before today: 2 in 7 days, 3 in 30, 4 in 90. */
export function createRecentItems(today: Date = new Date()) {
    const daysAgo = (days: number) => {
        const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - days, 12);
        return date.toISOString();
    };
    return {
        entries: [
            { id: '1', title: 'A garden in winter', status: 'to-judge', submitted_at: daysAgo(1) },
            { id: '2', title: 'Bridges at night', status: 'accepted', submitted_at: daysAgo(3) },
            { id: '3', title: 'City lights', status: 'accepted', submitted_at: daysAgo(10) },
            { id: '4', title: 'Dunes', status: 'refused', submitted_at: daysAgo(40) },
        ],
    };
}

/**
 * Widgets that combine several aggregates of the entries into one card (decision 0089), on the
 * period of their page: a metric with its change, its trend and its parts, a series per status,
 * a series per source with an alert, and a table of a count and a sum.
 */
export const COMBINED_WIDGETS: Widget[] = [
    {
        id: 'submitted',
        type: 'metric',
        label: 'Submitted',
        settings: {
            resource: 'entries',
            period: 'submitted_at',
            points: 'day:submitted_at',
            by: 'status',
            goodWhen: 'up',
        },
    },
    {
        id: 'per-status',
        type: 'series',
        label: 'Entries per status',
        settings: {
            resource: 'entries',
            group: 'day:submitted_at',
            split: 'status',
            period: 'submitted_at',
        },
    },
    {
        id: 'sources',
        type: 'series',
        label: 'Accepted and all',
        settings: {
            group: 'day:submitted_at',
            period: 'submitted_at',
            sources: [
                {
                    resource: 'entries',
                    label: 'Accepted',
                    query: { 'filter[status]': 'accepted' },
                    help: 'Ready to publish',
                },
                {
                    resource: 'entries',
                    label: 'All entries',
                    alert: { query: { 'filter[status]': 'refused' }, label: 'refused' },
                },
            ],
        },
    },
    {
        id: 'activity',
        type: 'table',
        label: 'Activity',
        width: 12,
        settings: {
            period: 'submitted_at',
            points: 'day:submitted_at',
            goodWhen: 'up',
            rows: [
                {
                    resource: 'entries',
                    label: 'Entries',
                    alert: { query: { 'filter[status]': 'refused' }, label: 'refused' },
                },
                { resource: 'entries', label: 'Fees', measure: 'sum:fee' },
            ],
        },
    },
];

/** Widgets of the same types with data of their own (decision 0089). */
export const COMBINED_ENDPOINT_WIDGETS: Widget[] = [
    {
        id: 'storage',
        type: 'metric',
        label: 'Storage',
        settings: { format: { style: 'unit', unit: 'megabyte', maximumFractionDigits: 1 } },
    },
    { id: 'costs', type: 'table', label: 'Costs' },
    { id: 'quiet', type: 'stat', label: 'Nothing today', settings: { hideEmpty: true } },
    { id: 'messages', type: 'series', label: 'Messages', settings: { stacked: true } },
];

/** The data of the widgets of `COMBINED_ENDPOINT_WIDGETS`. */
export const COMBINED_DATA: Record<string, MockWidget> = {
    storage: {
        value: 1530.25,
        previous: 1700,
        points: [
            { date: '2026-10-05', value: 1700 },
            { date: '2026-10-06', value: 1650 },
            { date: '2026-10-07', value: 1530.25 },
        ],
        period: 'day',
        parts: [
            { label: 'Images', value: 900 },
            { label: 'Videos', value: 400 },
            { label: 'Audio', value: 120 },
            { label: 'Documents', value: 60 },
            { label: 'Fonts', value: 30 },
            { label: 'Other files', value: 20.25 },
        ],
    },
    costs: {
        columns: [
            { key: 'cost', label: 'Cost', format: { style: 'currency', currency: 'USD' } },
            { key: 'calls', label: 'Calls' },
        ],
        rows: [
            {
                label: 'Summaries',
                url: '/panneau/resources/entries',
                cells: { cost: 9.08, calls: { value: 1203, help: 'calls' } },
                points: [
                    { date: '2026-10-05', value: 3 },
                    { date: '2026-10-06', value: 2.5 },
                    { date: '2026-10-07', value: 3.58 },
                ],
            },
            {
                label: 'Translations',
                cells: { cost: { value: 0.42, tone: 'warning' }, calls: null },
            },
        ],
    },
    quiet: { value: 0 },
    messages: {
        period: 'day',
        points: [],
        series: [
            {
                label: 'Emails',
                points: [
                    { date: '2026-10-05', value: 12 },
                    { date: '2026-10-06', value: 20 },
                ],
                total: 32,
            },
            {
                label: 'Text messages',
                points: [{ date: '2026-10-06', value: 3 }],
                total: 3,
                alert: { value: 1, label: 'failed' },
            },
        ],
    },
};

/**
 * Widgets that hold text or no data: a list whose descriptions wrap (`settings.wrap`), with a link
 * to another site, a table with a column of text, and a metric without a value.
 */
export const TEXT_WIDGETS: Widget[] = [
    { id: 'definitions', type: 'list', label: 'Definitions', settings: { wrap: true } },
    { id: 'notes', type: 'list', label: 'Notes' },
    { id: 'contracts', type: 'table', label: 'Contracts' },
    {
        id: 'revenue',
        type: 'metric',
        label: 'Revenue',
        settings: { format: { style: 'currency', currency: 'CAD' }, goodWhen: 'up' },
    },
    { id: 'refunds', type: 'metric', label: 'Refunds' },
];

const LONG_DESCRIPTION =
    'The readers who came back at least three times over the period, counted once each, whatever the device they read on, and only when they accepted the measurement of their visits.';

/** The data of the widgets of `TEXT_WIDGETS`. */
export const TEXT_DATA: Record<string, MockWidget> = {
    definitions: {
        items: [
            { title: 'Loyal readers', description: LONG_DESCRIPTION },
            {
                title: 'Sources',
                description: 'Where the readers come from.',
                url: 'https://example.com/docs/sources',
            },
        ],
    },
    notes: {
        items: [
            {
                title: 'Loyal readers',
                description: LONG_DESCRIPTION,
                url: '/panneau/resources/entries',
            },
        ],
    },
    contracts: {
        columns: [
            { key: 'contract', label: 'Contract', type: 'text' },
            { key: 'amount', label: 'Amount', format: { style: 'currency', currency: 'CAD' } },
            { key: 'note', label: 'Note', type: 'text' },
        ],
        rows: [
            {
                label: 'Spring campaign',
                cells: { contract: 'C-2026-0042', amount: 12500, note: '' },
            },
            { label: 'Fall campaign', cells: { contract: null, amount: null } },
        ],
    },
    revenue: {
        value: null,
        previous: 1200,
        help: 'Reported at the end of the month',
        tone: 'danger',
        points: [
            { date: '2026-10-05', value: 400 },
            { date: '2026-10-06', value: 800 },
        ],
        period: 'day',
        parts: [{ label: 'Ads', value: 800 }],
        target: 2000,
    },
    refunds: { value: 0, previous: 0, help: 'None this month' },
};

/** The data of a `table` with `count` rows: a region per row, and its visits. */
export function createRegionRows(count: number) {
    return {
        columns: [{ key: 'visits', label: 'Visits' }],
        rows: Array.from({ length: count }, (_, index) => ({
            label: `Region ${index + 1}`,
            cells: { visits: (count - index) * 120 },
        })),
    };
}

const ENTRY_STATUSES = ['to-judge', 'accepted', 'refused'];

/**
 * Tables with more rows than the default 8 (decision 0128): with data of their own, up to 12 rows
 * or without a limit, and on the entries, 10 rows. And one without `maxRows`, still at 8.
 */
export const LONG_TABLE_WIDGETS: Widget[] = [
    { id: 'regions', type: 'table', label: 'Visits by region', settings: { maxRows: 12 } },
    { id: 'all-regions', type: 'table', label: 'All regions', settings: { maxRows: null } },
    {
        id: 'entries-table',
        type: 'table',
        label: 'Entries by status',
        width: 12,
        settings: {
            maxRows: 10,
            rows: Array.from({ length: 10 }, (_, index) => ({
                resource: 'entries',
                label: `Status ${index + 1}`,
                query: { 'filter[status]': ENTRY_STATUSES[index % 3] ?? 'to-judge' },
            })),
        },
    },
    { id: 'default-regions', type: 'table', label: 'Top regions' },
];
