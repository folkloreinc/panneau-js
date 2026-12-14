import type { ActionInput, DefinitionInput, ResourceInput } from '@panneau/protocol';

/**
 * The definition of a complete admin, for a small film festival: the conventions of
 * `docs/admin-checklist.md` together, in the stories `Recipes/Complete admin`. Each convention is
 * marked with the section of the checklist that explains it.
 */

type FieldInput = ResourceInput['fields'][number];

/** Where the pages of the site are. */
export const SITE_URL = 'https://festival.example.com';

/**
 * "View": the page of an item on the site, in a new tab (checklist: "A View action"). Link
 * templates encode their values, so the site answers a route of its own that redirects to the
 * page of the item (issue #689). Its id isn't `view`, the ability to view an item in the admin:
 * an item without a page on the site says `"view-on-site": false`.
 */
function viewAction(resource: string): ActionInput {
    return {
        id: 'view-on-site',
        label: 'View',
        icon: 'external-link',
        kind: 'link',
        url: `/panneau/view/${resource}/{id}`,
        newTab: true,
        scope: ['item'],
        placement: ['row', 'form'],
    };
}

/** The address of an item on the site, read-only: its check gives the whole URL, with a link. */
function addressField(prefix: string): FieldInput {
    return {
        name: 'slug',
        type: 'slug',
        label: 'Address',
        readOnly: true,
        check: true,
        settings: { prefix },
    };
}

/** An on/off setting: a switch (checklist: "Switches for on/off settings"). */
function switchField(name: string, label: string, help?: string): FieldInput {
    return {
        name,
        type: 'boolean',
        label,
        ...(help !== undefined ? { help } : {}),
        settings: { widget: 'switch' },
    };
}

const FILM_STATUS: FieldInput = {
    name: 'status',
    type: 'select',
    label: 'Status',
    options: [
        { value: 'draft', label: 'Draft', tone: 'neutral' },
        { value: 'review', label: 'In review', tone: 'warning' },
        { value: 'published', label: 'Published', tone: 'success' },
    ],
    default: 'draft',
};

const SECTIONS = [
    { value: 'competition', label: 'Competition' },
    { value: 'shorts', label: 'Shorts' },
    { value: 'panorama', label: 'Panorama' },
    { value: 'kids', label: 'Young audiences' },
];

const ORDER_STATUS: FieldInput = {
    name: 'status',
    type: 'select',
    label: 'Status',
    options: [
        { value: 'pending', label: 'Pending', tone: 'neutral' },
        { value: 'approved', label: 'Approved', tone: 'info' },
        { value: 'paid', label: 'Paid', tone: 'success' },
        { value: 'cancelled', label: 'Cancelled', tone: 'muted' },
    ],
    default: 'pending',
};

/**
 * The publication of items published with a switch: a select of both values, so that a link can
 * ask for those that aren't published (a toggle filter only says "on").
 */
const PUBLICATION_FILTER = {
    id: 'published',
    type: 'select',
    label: 'Publication',
    options: [
        { value: 'true', label: 'Published' },
        { value: 'false', label: 'Not published' },
    ],
    primary: true,
};

const PASSES = [
    { value: 'festival', label: 'Festival pass' },
    { value: 'day', label: 'Day pass' },
    { value: 'student', label: 'Student pass' },
];

/** Films: a long form in tabs, published, with a page on the site. */
const films: ResourceInput = {
    id: 'films',
    label: { singular: 'film', plural: 'films' },
    icon: 'clapperboard',
    itemTitle: 'title',
    itemSubtitle: 'director',
    itemStatus: 'status',
    fields: [
        { name: 'title', type: 'text', label: 'Title', rules: [{ rule: 'required' }] },
        { name: 'original_title', type: 'text', label: 'Original title' },
        // A year: no thousands separator, in the form and the list
        { name: 'year', type: 'number', label: 'Year', settings: { grouping: false } },
        {
            name: 'duration',
            type: 'duration',
            label: 'Duration',
            // In minutes only, as films are listed
            settings: { unit: 'minutes', largestUnit: 'minutes' },
        },
        { name: 'country', type: 'country', label: 'Country' },
        { name: 'synopsis', type: 'textarea', label: 'Synopsis' },
        { name: 'trailer', type: 'embed', label: 'Trailer' },
        {
            name: 'press_kit',
            type: 'link',
            label: 'Press kit',
            settings: { types: ['url'], label: 'none' },
        },
        { name: 'section', type: 'select', label: 'Section', options: SECTIONS },
        { name: 'themes', type: 'relation', label: 'Themes', resource: 'themes', multiple: true },
        {
            name: 'audience',
            type: 'select',
            label: 'Audience',
            options: [
                { value: 'all', label: 'All ages' },
                { value: '13', label: '13 and up' },
                { value: '18', label: '18 and up' },
            ],
            settings: { widget: 'radios' },
        },
        { name: 'director', type: 'text', label: 'Director' },
        { name: 'producer', type: 'text', label: 'Producer' },
        { name: 'screenwriter', type: 'text', label: 'Screenwriter' },
        { name: 'cast', type: 'tags', label: 'Cast' },
        FILM_STATUS,
        { name: 'published_at', type: 'datetime', label: 'Publication date' },
        addressField(`${SITE_URL}/en/films/`),
        switchField('featured', 'Featured', 'Shown first on the home page of the site.'),
        switchField('free', 'Free'),
        switchField('online', 'Available online'),
        {
            // A choice among several: checkboxes, not switches
            name: 'sites',
            type: 'select',
            label: 'Shown on',
            multiple: true,
            options: [
                { value: 'main', label: 'Festival site' },
                { value: 'kids', label: 'Young audiences site' },
            ],
            settings: { widget: 'checkboxes' },
        },
    ],
    form: {
        layout: [
            {
                // Checklist: "Tabs for long forms"
                type: 'tabs',
                children: [
                    {
                        type: 'tab',
                        label: 'Content',
                        children: [
                            { type: 'field', name: 'title' },
                            { type: 'field', name: 'original_title' },
                            {
                                // Checklist: "Rows"
                                type: 'row',
                                children: [
                                    { type: 'field', name: 'year', width: 3 },
                                    { type: 'field', name: 'duration', width: 3 },
                                    { type: 'field', name: 'country', width: 6 },
                                ],
                            },
                            { type: 'field', name: 'synopsis' },
                        ],
                    },
                    {
                        type: 'tab',
                        label: 'Media',
                        children: [
                            { type: 'field', name: 'trailer' },
                            { type: 'field', name: 'press_kit' },
                        ],
                    },
                    {
                        type: 'tab',
                        label: 'Classification',
                        children: [
                            { type: 'field', name: 'section' },
                            { type: 'field', name: 'themes' },
                            { type: 'field', name: 'audience' },
                        ],
                    },
                    {
                        type: 'tab',
                        label: 'Credits',
                        children: [
                            { type: 'field', name: 'director' },
                            {
                                type: 'row',
                                children: [
                                    { type: 'field', name: 'producer', width: 6 },
                                    { type: 'field', name: 'screenwriter', width: 6 },
                                ],
                            },
                            { type: 'field', name: 'cast' },
                        ],
                    },
                ],
            },
            {
                // Checklist: "Publication sidebar"
                type: 'sidebar',
                panel: 'publication',
                label: 'Publication',
                children: [
                    { type: 'field', name: 'status' },
                    { type: 'field', name: 'published_at' },
                ],
            },
            {
                type: 'sidebar',
                label: 'Settings',
                children: [
                    { type: 'field', name: 'slug' },
                    { type: 'field', name: 'featured' },
                    { type: 'field', name: 'free' },
                    { type: 'field', name: 'online' },
                    { type: 'field', name: 'sites' },
                ],
            },
        ],
    },
    list: {
        columns: [
            { field: 'title', sortable: true, hideable: false },
            { field: 'section' },
            { field: 'year', sortable: true },
            { field: 'status' },
            { field: 'published_at', display: 'date', sortable: true },
        ],
        // Checklist: "Filters that match the dashboard's links"
        filters: [
            { id: 'status', type: 'select', options: FILM_STATUS.options, primary: true },
            { id: 'section', type: 'select', options: SECTIONS, primary: true },
            { id: 'featured', type: 'toggle', label: 'Featured', primary: true },
            { id: 'themes', type: 'relation', resource: 'themes' },
        ],
        sorts: ['title', 'year', 'published_at'],
        defaultSort: '-published_at',
        aggregates: { groupBy: ['status', 'section'] },
    },
    actions: [viewAction('films')],
};

/** Screenings: a short form in one column, published with a switch, sorted by date. */
const screenings: ResourceInput = {
    id: 'screenings',
    label: { singular: 'screening', plural: 'screenings' },
    icon: 'calendar-days',
    itemTitle: 'title',
    fields: [
        { name: 'title', type: 'text', label: 'Title', rules: [{ rule: 'required' }] },
        { name: 'film', type: 'relation', label: 'Film', resource: 'films' },
        { name: 'starts_at', type: 'datetime', label: 'Starts' },
        { name: 'ends_at', type: 'datetime', label: 'Ends' },
        { name: 'venue', type: 'relation', label: 'Venue', resource: 'venues' },
        { name: 'capacity', type: 'number', label: 'Capacity' },
        switchField('published', 'Published'),
        { name: 'published_at', type: 'datetime', label: 'Publication date' },
        switchField('free', 'Free'),
        switchField('sold_out', 'Sold out'),
        // Worked out by the backend, for the list and the dashboard
        { name: 'upcoming', type: 'boolean', label: 'Upcoming', notInForm: true },
    ],
    form: {
        layout: [
            { type: 'field', name: 'title' },
            { type: 'field', name: 'film' },
            {
                type: 'row',
                children: [
                    { type: 'field', name: 'starts_at', width: 6 },
                    { type: 'field', name: 'ends_at', width: 6 },
                ],
            },
            {
                type: 'row',
                children: [
                    { type: 'field', name: 'venue', width: 8 },
                    { type: 'field', name: 'capacity', width: 4 },
                ],
            },
            {
                type: 'sidebar',
                panel: 'publication',
                label: 'Publication',
                children: [
                    { type: 'field', name: 'published' },
                    { type: 'field', name: 'published_at' },
                ],
            },
            {
                type: 'sidebar',
                label: 'Settings',
                children: [
                    { type: 'field', name: 'free' },
                    { type: 'field', name: 'sold_out' },
                ],
            },
        ],
    },
    list: {
        columns: [
            { field: 'title', hideable: false },
            { field: 'starts_at', sortable: true },
            { field: 'venue' },
            { field: 'capacity', align: 'end' },
            { field: 'published' },
        ],
        filters: [
            { id: 'upcoming', type: 'toggle', label: 'Upcoming', primary: true },
            // A select, not a toggle: a link can ask for the screenings that aren't published
            PUBLICATION_FILTER,
            { id: 'venue', type: 'relation', resource: 'venues' },
            { id: 'starts_at', type: 'date-range', label: 'Dates' },
        ],
        sorts: ['starts_at', 'title'],
        defaultSort: 'starts_at',
        layouts: ['table', 'calendar'],
        calendar: { field: 'starts_at' },
    },
    actions: [viewAction('screenings')],
};

/** Orders: no publication, but a status that goes in the aside the same way. */
const orders: ResourceInput = {
    id: 'orders',
    label: { singular: 'order', plural: 'orders' },
    icon: 'receipt',
    itemTitle: 'name',
    itemSubtitle: 'email',
    itemStatus: 'status',
    // An order isn't copied
    itemActions: ['edit', 'delete'],
    fields: [
        { name: 'name', type: 'text', label: 'Name', rules: [{ rule: 'required' }] },
        { name: 'email', type: 'email', label: 'Email' },
        { name: 'pass', type: 'select', label: 'Pass', options: PASSES },
        { name: 'quantity', type: 'number', label: 'Quantity' },
        { name: 'total', type: 'money', label: 'Total', settings: { currency: 'CAD' } },
        { name: 'notes', type: 'textarea', label: 'Notes' },
        ORDER_STATUS,
        { name: 'paid_at', type: 'datetime', label: 'Paid on' },
        { name: 'created_at', type: 'datetime', label: 'Ordered on', readOnly: true },
    ],
    form: {
        layout: [
            {
                type: 'row',
                children: [
                    { type: 'field', name: 'name', width: 6 },
                    { type: 'field', name: 'email', width: 6 },
                ],
            },
            {
                type: 'row',
                children: [
                    { type: 'field', name: 'pass', width: 6 },
                    { type: 'field', name: 'quantity', width: 2 },
                    { type: 'field', name: 'total', width: 4 },
                ],
            },
            { type: 'field', name: 'notes' },
            {
                type: 'sidebar',
                label: 'Order',
                children: [
                    { type: 'field', name: 'status' },
                    { type: 'field', name: 'paid_at' },
                    { type: 'field', name: 'created_at' },
                ],
            },
        ],
    },
    list: {
        columns: [
            { field: 'name', hideable: false },
            // The first select column gives the badge of the dashboard's lists
            { field: 'status' },
            { field: 'pass' },
            { field: 'total', align: 'end' },
            { field: 'created_at', display: 'date', sortable: true },
        ],
        filters: [
            { id: 'status', type: 'select', options: ORDER_STATUS.options, primary: true },
            { id: 'pass', type: 'select', options: PASSES, primary: true },
            { id: 'created_at', type: 'date-range', label: 'Ordered' },
        ],
        sorts: ['created_at', 'name'],
        defaultSort: '-created_at',
        aggregates: { sum: ['total'], groupBy: ['status', 'pass'], dates: ['created_at'] },
    },
};

/** Pages: a short form, published with a switch, with a page on the site. */
const pages: ResourceInput = {
    id: 'pages',
    label: { singular: 'page', plural: 'pages' },
    icon: 'file-text',
    itemTitle: 'title',
    fields: [
        { name: 'title', type: 'text', label: 'Title', rules: [{ rule: 'required' }] },
        { name: 'body', type: 'textarea', label: 'Text' },
        switchField('published', 'Published'),
        { name: 'published_at', type: 'datetime', label: 'Publication date' },
        addressField(`${SITE_URL}/en/`),
    ],
    form: {
        layout: [
            { type: 'field', name: 'title' },
            { type: 'field', name: 'body' },
            {
                type: 'sidebar',
                panel: 'publication',
                label: 'Publication',
                children: [
                    { type: 'field', name: 'published' },
                    { type: 'field', name: 'published_at' },
                ],
            },
            { type: 'sidebar', label: 'Settings', children: [{ type: 'field', name: 'slug' }] },
        ],
    },
    list: {
        columns: [{ field: 'title' }, { field: 'published' }],
        filters: [PUBLICATION_FILTER],
        sorts: ['title'],
        defaultSort: 'title',
    },
    actions: [viewAction('pages')],
};

/** Secondary resources: taxonomies and reference data, in a collapsed group of the menu. */
const themes: ResourceInput = {
    id: 'themes',
    label: { singular: 'theme', plural: 'themes' },
    icon: 'tags',
    itemTitle: 'name',
    fields: [{ name: 'name', type: 'text', label: 'Name', rules: [{ rule: 'required' }] }],
};

const venues: ResourceInput = {
    id: 'venues',
    label: { singular: 'venue', plural: 'venues' },
    icon: 'map-pin',
    itemTitle: 'name',
    fields: [
        { name: 'name', type: 'text', label: 'Name', rules: [{ rule: 'required' }] },
        { name: 'capacity', type: 'number', label: 'Capacity' },
    ],
};

const redirects: ResourceInput = {
    id: 'redirects',
    label: { singular: 'redirect', plural: 'redirects' },
    icon: 'signpost',
    itemTitle: 'from',
    fields: [
        { name: 'from', type: 'text', label: 'From', rules: [{ rule: 'required' }] },
        { name: 'to', type: 'text', label: 'To', rules: [{ rule: 'required' }] },
    ],
};

/** A logo for the square of the sidebar, drawn on the accent color. */
const LOGO = `data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M12 9v14l11-7z" fill="#fff"/></svg>',
)}`;

/** The definition of the festival's admin. */
export function createFestivalDefinition(): DefinitionInput {
    return {
        protocol: 1,
        name: 'Riverside Film Festival',
        // Checklist: "Theme and logo"
        logo: LOGO,
        theme: {
            tokens: {
                'panneau-color-accent': '#0f766e',
                'panneau-color-accent-hover': '#115e59',
                'panneau-color-accent-text': '#ffffff',
                'panneau-color-accent-subtle': '#e6f4f1',
            },
            dark: {
                'panneau-color-accent': '#5eead4',
                'panneau-color-accent-hover': '#99f6e4',
                'panneau-color-accent-text': '#042f2e',
                'panneau-color-accent-subtle': '#12302c',
            },
        },
        locale: 'en',
        locales: ['en'],
        api: { baseUrl: '/panneau/api' },
        resources: [films, screenings, orders, pages, themes, venues, redirects],
        menus: {
            main: [
                {
                    type: 'group',
                    label: 'Program',
                    children: [
                        { type: 'resource', resource: 'films', emphasis: true },
                        { type: 'resource', resource: 'screenings' },
                    ],
                },
                {
                    type: 'group',
                    label: 'Box office',
                    children: [{ type: 'resource', resource: 'orders' }],
                },
                {
                    type: 'group',
                    label: 'Site',
                    children: [{ type: 'resource', resource: 'pages' }],
                },
                {
                    // Checklist: "Secondary resources"
                    type: 'group',
                    label: 'Settings',
                    collapsed: true,
                    children: [
                        { type: 'resource', resource: 'themes' },
                        { type: 'resource', resource: 'venues' },
                        { type: 'resource', resource: 'redirects' },
                    ],
                },
                { type: 'separator' },
                { type: 'link', label: 'View the site', url: SITE_URL, external: true },
            ],
        },
        // Checklist: "Home is a dashboard"
        pages: { home: { component: 'dashboard' } },
        dashboard: {
            widgets: [
                {
                    id: 'films-to-review',
                    type: 'stat',
                    label: 'Films to review',
                    settings: { resource: 'films', query: { 'filter[status]': 'review' } },
                },
                {
                    id: 'orders-to-pay',
                    type: 'stat',
                    label: 'Orders to pay',
                    settings: { resource: 'orders', query: { 'filter[status]': 'approved' } },
                },
                {
                    id: 'upcoming-screenings',
                    type: 'stat',
                    label: 'Upcoming screenings',
                    settings: { resource: 'screenings', query: { 'filter[upcoming]': 'true' } },
                },
                {
                    id: 'unpublished-screenings',
                    type: 'stat',
                    label: 'Screenings not published',
                    settings: {
                        resource: 'screenings',
                        query: { 'filter[upcoming]': 'true', 'filter[published]': 'false' },
                    },
                },
                {
                    id: 'next-screenings',
                    type: 'list',
                    label: 'Next screenings',
                    settings: {
                        resource: 'screenings',
                        query: { 'filter[upcoming]': 'true', sort: 'starts_at' },
                    },
                },
                {
                    id: 'latest-orders',
                    type: 'list',
                    label: 'Latest orders',
                    settings: { resource: 'orders', query: { sort: '-created_at' } },
                },
                {
                    id: 'orders-per-week',
                    type: 'series',
                    label: 'Orders per week',
                    width: 8,
                    settings: { resource: 'orders', group: 'week:created_at' },
                },
                {
                    id: 'orders-by-status',
                    type: 'breakdown',
                    label: 'Orders by status',
                    width: 4,
                    settings: { resource: 'orders', group: 'status' },
                },
            ],
        },
        auth: { mode: 'external', loginUrl: '/login' },
        user: { id: '1', name: 'Ada Lovelace' },
    };
}

/** A date-time `days` days from `now`, at `hour` UTC. */
function dayAt(now: Date, days: number, hour = 19): string {
    const date = new Date(now);
    date.setUTCDate(date.getUTCDate() + days);
    date.setUTCHours(hour, 0, 0, 0);
    return date.toISOString().replace('.000Z', 'Z');
}

/** The items of the festival, with dates around `now`. */
export function createFestivalItems(now = new Date()): Record<string, Record<string, unknown>[]> {
    const theme = (id: string, label: string) => ({ id, label });
    const film = (id: string, label: string) => ({ id, label });
    const venue = (id: string, label: string) => ({ id, label });
    const screening = (
        id: string,
        title: string,
        filmRef: { id: string; label: string },
        days: number,
        values: Record<string, unknown> = {},
    ) => ({
        id,
        title,
        film: filmRef,
        starts_at: dayAt(now, days),
        ends_at: dayAt(now, days, 21),
        venue: venue('1', 'Grand Hall'),
        capacity: 420,
        published: true,
        published_at: dayAt(now, -30, 9),
        free: false,
        sold_out: false,
        upcoming: days >= 0,
        ...values,
    });
    const order = (id: string, name: string, status: string, days: number, pass = 'festival') => ({
        id,
        name,
        email: `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@example.com`,
        pass,
        quantity: 1,
        total: {
            amount: pass === 'festival' ? 12000 : pass === 'day' ? 3500 : 6000,
            currency: 'CAD',
        },
        status,
        paid_at: status === 'paid' ? dayAt(now, days + 1, 15) : null,
        created_at: dayAt(now, days, 14),
        notes: '',
    });
    const longShore = film('1', 'The Long Shore');
    const paperBoats = film('2', 'Paper Boats');
    const northWind = film('3', 'North Wind');
    return {
        films: [
            {
                id: '1',
                title: 'The Long Shore',
                original_title: 'La longue rive',
                year: 2026,
                duration: 104,
                country: 'CA',
                synopsis: 'A ferry captain counts down her last season on the river.',
                trailer: null,
                press_kit: null,
                section: 'competition',
                themes: [theme('1', 'Rivers'), theme('2', 'Work')],
                audience: 'all',
                director: 'Mira Okafor',
                producer: 'Jonas Hale',
                screenwriter: 'Mira Okafor',
                cast: ['Lena Brook', 'Tom Ashby'],
                status: 'published',
                published_at: dayAt(now, -20, 9),
                slug: 'the-long-shore',
                featured: true,
                free: false,
                online: false,
                sites: ['main'],
            },
            {
                id: '2',
                title: 'Paper Boats',
                year: 2025,
                duration: 14,
                country: 'FR',
                synopsis: 'Two brothers race paper boats down a flooded street.',
                section: 'shorts',
                themes: [theme('1', 'Rivers')],
                audience: 'all',
                director: 'Inès Morel',
                cast: [],
                status: 'review',
                published_at: null,
                slug: 'paper-boats',
                // Not published: no page on the site yet
                abilities: { 'view-on-site': false },
                featured: false,
                free: true,
                online: true,
                sites: ['main', 'kids'],
            },
            {
                id: '3',
                title: 'North Wind',
                year: 2026,
                duration: 92,
                country: 'NO',
                section: 'panorama',
                themes: [theme('3', 'Climate')],
                audience: '13',
                director: 'Erik Dahl',
                cast: [],
                status: 'review',
                published_at: null,
                slug: 'north-wind',
                abilities: { 'view-on-site': false },
                featured: false,
                free: false,
                online: false,
                sites: ['main'],
            },
            {
                id: '4',
                title: 'The Lantern Keeper',
                year: 2026,
                duration: 78,
                country: 'JP',
                section: 'kids',
                themes: [],
                audience: 'all',
                director: 'Aiko Mori',
                cast: [],
                status: 'draft',
                published_at: null,
                slug: 'the-lantern-keeper',
                abilities: { 'view-on-site': false },
                featured: false,
                free: false,
                online: false,
                sites: ['kids'],
            },
        ],
        screenings: [
            screening('1', 'Opening night: The Long Shore', longShore, 2),
            screening('2', 'Shorts program 1', paperBoats, 3, {
                venue: venue('2', 'Studio B'),
                capacity: 120,
                free: true,
            }),
            screening('3', 'North Wind', northWind, 4, {
                published: false,
                published_at: null,
                abilities: { 'view-on-site': false },
            }),
            screening('4', 'The Long Shore (encore)', longShore, 6, { sold_out: true }),
            screening('5', 'Preview: Paper Boats', paperBoats, -12, {
                venue: venue('2', 'Studio B'),
                capacity: 120,
            }),
        ],
        orders: [
            order('1', 'Grace Park', 'paid', -27),
            order('2', 'Omar Haddad', 'paid', -24, 'day'),
            order('3', 'Lucie Martin', 'paid', -20, 'student'),
            order('4', 'Noah Fischer', 'cancelled', -18),
            order('5', 'Amara Diallo', 'paid', -15),
            order('6', 'Ben Carter', 'paid', -12, 'day'),
            order('7', 'Sofia Rossi', 'paid', -9),
            order('8', 'Kenji Ito', 'approved', -6, 'student'),
            order('9', 'Hanna Berg', 'approved', -4),
            order('10', 'Leo Dubois', 'pending', -2, 'day'),
            order('11', 'Maya Singh', 'approved', -1),
        ],
        pages: [
            {
                id: '1',
                title: 'About the festival',
                body: 'Ten days of films by the river.',
                published: true,
                published_at: dayAt(now, -60, 9),
                slug: 'about',
            },
            {
                id: '2',
                title: 'Accessibility',
                body: '',
                published: false,
                published_at: null,
                slug: 'accessibility',
                abilities: { 'view-on-site': false },
            },
        ],
        themes: [
            { id: '1', name: 'Rivers' },
            { id: '2', name: 'Work' },
            { id: '3', name: 'Climate' },
        ],
        venues: [
            { id: '1', name: 'Grand Hall', capacity: 420 },
            { id: '2', name: 'Studio B', capacity: 120 },
        ],
        redirects: [{ id: '1', from: '/program-2025', to: '/en/films' }],
    };
}
