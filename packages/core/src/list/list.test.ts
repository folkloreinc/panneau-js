import { describe, expect, it, vi } from 'vitest';

import { getResource } from '../__fixtures__/definition';
import { resolveList } from '../definition/list';
import { currentMonth } from './calendar';
import { createList, getDefaultFilters } from './list';
import { createHistoryRouter, createMemoryRouter } from './router';
import { type ListViewStore, type RememberedView, createStorageViewStore } from './viewStore';

const pages = resolveList(getResource('pages'));

describe('createList', () => {
    it('starts from the defaults of the list', () => {
        const list = createList({ list: pages });
        expect(list.getState().query).toEqual({
            page: 1,
            perPage: 10,
            sort: ['-published_at', 'title'],
        });
        expect(createList().getState().query).toEqual({ page: 1, perPage: 20 });
        expect(createList({ query: { page: 3, q: 'a' } }).getState().query).toMatchObject({
            page: 3,
            q: 'a',
        });
    });

    it('changes the query, back to the first page when the results change', () => {
        const list = createList({ list: pages });
        const listener = vi.fn();
        list.subscribe(listener);

        list.setPage(3);
        expect(list.getState().query.page).toBe(3);
        list.setFilter('status', 'draft');
        expect(list.getState().query).toMatchObject({ page: 1, filter: { status: 'draft' } });
        list.setPage(2);
        list.setSearch('home');
        expect(list.getState().query).toMatchObject({ page: 1, q: 'home' });
        list.setPerPage(50);
        expect(list.getState().query).toMatchObject({ page: 1, perPage: 50 });
        list.setSort(['title']);
        expect(list.getState().query.sort).toEqual(['title']);
        list.setFilter('status', undefined);
        expect(list.getState().query.filter).toBeUndefined();
        list.resetQuery();
        expect(list.getState().query).toEqual({
            page: 1,
            perPage: 10,
            sort: ['-published_at', 'title'],
        });
        expect(listener).toHaveBeenCalledTimes(8);

        list.setPage(1);
        expect(listener).toHaveBeenCalledTimes(8);
    });

    it('follows the cursors of a list paged with cursors, and goes back the way it came', () => {
        const list = createList({ list: { ...pages, pagination: 'cursor' } });
        const query = () => list.getState().query;
        expect(query()).toEqual({ perPage: 10, sort: ['-published_at', 'title'] });

        list.nextPage('c2');
        list.nextPage('c3');
        expect(query().cursor).toBe('c3');
        // Without the backend's previousCursor, back through the cursors followed
        list.previousPage();
        expect(query().cursor).toBe('c2');
        list.previousPage();
        expect(query().cursor).toBeUndefined();
        // With it
        list.nextPage('c2');
        list.previousPage(null);
        expect(query().cursor).toBeUndefined();

        // Another query starts over, from the first page
        list.nextPage('c2');
        list.setSearch('festival');
        expect(query()).toEqual({ perPage: 10, sort: ['-published_at', 'title'], q: 'festival' });
        list.previousPage();
        expect(query().cursor).toBeUndefined();
    });

    it('toggles the sort of a field: ascending, descending, default', () => {
        const list = createList({ list: pages });
        list.toggleSort('title');
        expect(list.getState().query.sort).toEqual(['title']);
        list.toggleSort('title');
        expect(list.getState().query.sort).toEqual(['-title']);
        list.toggleSort('title');
        expect(list.getState().query.sort).toEqual(['-published_at', 'title']);
        list.toggleSort('published_at');
        expect(list.getState().query.sort).toEqual(['published_at']);
    });

    it('selects ids across pages', () => {
        const list = createList({ list: pages });
        list.select(['1', '2']);
        list.setPage(2);
        list.toggle('3');
        list.toggle('1');
        expect(list.getState().selection).toEqual({ mode: 'ids', ids: ['2', '3'] });
        expect(list.isSelected('2')).toBe(true);
        expect(list.getSelectedCount(100)).toBe(2);
        expect(list.getSelection()).toEqual({ ids: ['2', '3'] });
        list.clearSelection();
        expect(list.getSelection()).toBeNull();
    });

    it('selects every item matching the query, except some', () => {
        const list = createList({ list: pages });
        list.setFilter('status', 'draft');
        list.setSearch('été');
        list.selectAllMatching();
        expect(list.getSelection()).toEqual({ query: { filter: { status: 'draft' }, q: 'été' } });
        list.deselect(['4']);
        list.toggle('5');
        list.toggle('5');
        expect(list.isSelected('4')).toBe(false);
        expect(list.isSelected('9')).toBe(true);
        expect(list.getSelectedCount(40)).toBe(39);
        expect(list.getSelection()).toEqual({
            query: { filter: { status: 'draft' }, q: 'été' },
            except: ['4'],
        });

        list.setPage(2);
        expect(list.getState().selection.mode).toBe('all');
        list.setFilter('status', 'published');
        expect(list.getState().selection).toEqual({ mode: 'ids', ids: [] });
    });

    it('keeps the query in the URL, without the defaults, next to other parameters', () => {
        const router = createMemoryRouter('tab=2&page=3&filter%5Bstatus%5D=draft');
        const list = createList({ list: pages, router });
        expect(list.getState().query).toMatchObject({ page: 3, filter: { status: 'draft' } });

        list.setPage(4);
        expect(router.getSearch()).toBe('tab=2&page=4&filter%5Bstatus%5D=draft');
        list.setSort(['-published_at', 'title']);
        list.setFilter('status', ['draft', 'published']);
        expect(router.getSearch()).toBe(
            'tab=2&filter%5Bstatus%5D%5B%5D=draft&filter%5Bstatus%5D%5B%5D=published',
        );
        list.setSearch('home');
        list.setSearch('homes');
        expect(router.history).toHaveLength(4);
        expect(router.getSearch()).toContain('q=homes');
        list.resetQuery();
        expect(router.getSearch()).toBe('tab=2');
    });

    it('keeps the bounds of a range in the URL, and drops an empty range', () => {
        const router = createMemoryRouter(
            'filter%5Bpublished_at%5D%5Bfrom%5D=2026-01-01&filter%5Bpublished_at%5D%5Bto%5D=2026-01-31',
        );
        const list = createList({ list: pages, router });
        expect(list.getState().query.filter).toEqual({
            published_at: { from: '2026-01-01', to: '2026-01-31' },
        });
        list.setFilter('published_at', { from: '2026-02-01' });
        expect(router.getSearch()).toBe('filter%5Bpublished_at%5D%5Bfrom%5D=2026-02-01');
        list.setFilter('published_at', {});
        expect(router.getSearch()).toBe('');
        expect(list.getState().query.filter).toBeUndefined();
    });

    it('follows the URL when it changes (back and forward)', () => {
        const router = createMemoryRouter();
        const list = createList({ list: pages, router });
        const listener = vi.fn();
        const unsubscribe = list.subscribe(listener);
        list.setFilter('status', 'draft');
        list.selectAllMatching();
        listener.mockClear();

        router.back();
        expect(listener).toHaveBeenCalledTimes(1);
        expect(list.getState().query.filter).toBeUndefined();
        expect(list.getState().selection).toEqual({ mode: 'ids', ids: [] });

        unsubscribe();
        router.setSearch('page=5');
        expect(list.getState().query.page).toBe(5);
    });
});

describe('the view of a list', () => {
    const withColumns = {
        ...pages,
        layouts: ['table', 'cards'],
        columns: pages.columns.map((column) =>
            column.id === 'preview' ? { ...column, hidden: true } : column,
        ),
    };

    function memoryStore(initial: Record<string, RememberedView> = {}) {
        const views = new Map(Object.entries(initial));
        const store: ListViewStore = {
            get: (key) => views.get(key) ?? null,
            set: vi.fn((key: string, view: RememberedView | null) => {
                if (view === null) {
                    views.delete(key);
                } else {
                    views.set(key, view);
                }
            }),
        };
        return { store, views };
    }

    it('keeps the layout and the columns in the URL, without the defaults', () => {
        const router = createMemoryRouter();
        const list = createList({ list: withColumns, router });
        expect(list.getState().view).toEqual({});

        list.setLayout('cards');
        expect(router.getSearch()).toBe('layout=cards');
        list.setColumns(['title', 'preview']);
        expect(router.getSearch()).toBe('layout=cards&columns=title%2Cpreview');
        // Columns change in place: no entry of the history for each checkbox
        expect(router.history).toHaveLength(2);
        expect(list.getState().view).toEqual({ layout: 'cards', columns: ['title', 'preview'] });

        list.setColumns(['title', 'published_at']);
        expect(list.getState().view).toEqual({ layout: 'cards' });
        list.setColumns(['published_at']);
        list.resetColumns();
        list.setLayout('table');
        expect(router.getSearch()).toBe('');

        // The view isn't part of the query sent to the backend
        router.setSearch('layout=cards&columns=title');
        expect(list.getState().view).toEqual({ layout: 'cards', columns: ['title'] });
        expect(list.getState().query).not.toHaveProperty('layout');
        list.resetQuery();
        expect(list.getState().view).toEqual({ layout: 'cards', columns: ['title'] });
    });

    it('restores the view it remembers when the URL has none of its parameters', () => {
        const { store } = memoryStore({
            pages: {
                query: { filter: { status: 'draft' }, sort: ['title'] },
                view: { layout: 'cards' },
            },
        });
        const router = createMemoryRouter('tab=2');
        const list = createList({ list: withColumns, router, remember: { key: 'pages', store } });
        expect(list.getState().query).toMatchObject({
            filter: { status: 'draft' },
            sort: ['title'],
        });
        expect(list.getState().view).toEqual({ layout: 'cards' });
        // Written to the URL once subscribed, in place of the bare URL
        expect(router.getSearch()).toBe('tab=2');
        list.subscribe(() => undefined);
        expect(router.getSearch()).toBe('tab=2&sort=title&filter%5Bstatus%5D=draft&layout=cards');
        expect(router.history).toHaveLength(1);
        expect(store.set).not.toHaveBeenCalled();
    });

    it('opens a URL with a query as it is, and remembers what the user changes', () => {
        const { store, views } = memoryStore({
            pages: { query: { filter: { status: 'draft' } }, view: {} },
        });
        const router = createMemoryRouter('page=2&q=home');
        const list = createList({ list: withColumns, router, remember: { key: 'pages', store } });
        list.subscribe(() => undefined);
        expect(list.getState().query).toMatchObject({ page: 2, q: 'home' });
        expect(list.getState().query.filter).toBeUndefined();
        // Opening a link doesn't replace the view the user remembers
        expect(store.set).not.toHaveBeenCalled();

        list.setSort(['title']);
        list.setColumns(['title']);
        // Neither the page nor the search
        expect(views.get('pages')).toEqual({
            query: { sort: ['title'] },
            view: { columns: ['title'] },
        });
        list.resetQuery();
        list.resetColumns();
        expect(views.has('pages')).toBe(false);
    });

    it('falls back to the default page size when the one it remembers is no longer offered', () => {
        const { store } = memoryStore({
            pages: { query: { perPage: 50, sort: ['title'] }, view: {} },
        });
        const open = (perPageOptions: number[]) =>
            createList({
                list: { ...pages, perPageOptions },
                remember: { key: 'pages', store },
            }).getState().query;
        expect(open([10, 50])).toMatchObject({ perPage: 50, sort: ['title'] });
        expect(open([10, 25])).toMatchObject({ perPage: 10, sort: ['title'] });
        // A link opens the page size it says
        const router = createMemoryRouter('perPage=50');
        expect(
            createList({
                list: { ...pages, perPageOptions: [10, 25] },
                router,
                remember: { key: 'pages', store },
            }).getState().query.perPage,
        ).toBe(50);
    });

    it('remembers the view of a list without a router', () => {
        const { store } = memoryStore({ pages: { query: { perPage: 50 }, view: {} } });
        expect(
            createList({ list: pages, remember: { key: 'pages', store } }).getState().query,
        ).toMatchObject({ perPage: 50 });
        // A starting query is the list's own
        expect(
            createList({
                list: pages,
                query: { q: 'a' },
                remember: { key: 'pages', store },
            }).getState().query.perPage,
        ).toBe(10);
    });
});

describe('the default of a filter', () => {
    const withDefault = {
        ...pages,
        filters: [
            { id: 'status', type: 'select', default: 'published' },
            { id: 'batch', type: 'select', default: 12 },
            { id: 'city', type: 'text' },
        ],
    };
    const DEFAULTS = { status: 'published', batch: 12 };

    function memoryStore(initial: Record<string, RememberedView> = {}) {
        const views = new Map(Object.entries(initial));
        const store: ListViewStore = {
            get: (key) => views.get(key) ?? null,
            set: (key, view) => {
                if (view === null) {
                    views.delete(key);
                } else {
                    views.set(key, view);
                }
            },
        };
        return { store, views };
    }

    it('opens the list with it, without writing it to the URL', () => {
        const router = createMemoryRouter('tab=2');
        const list = createList({ list: withDefault, router });
        list.subscribe(() => undefined);
        expect(list.getState().query).toEqual({
            page: 1,
            perPage: 10,
            sort: ['-published_at', 'title'],
            filter: DEFAULTS,
        });
        expect(router.getSearch()).toBe('tab=2');

        // A URL with a page, a sort or a view, without filters or search, still gets it
        const paged = createList({
            list: withDefault,
            router: createMemoryRouter('page=2&sort=title&layout=cards'),
        });
        expect(paged.getState().query).toMatchObject({ page: 2, filter: DEFAULTS });
    });

    it('doesn’t apply to a URL with filters or a search, which opens as it says', () => {
        // The link of a widget, "See the results" of a search, "Show" after an action
        [
            ['filter%5Bstatus%5D=draft', { status: 'draft' }],
            ['filter%5Bcity%5D=Paris', { city: 'Paris' }],
            ['filter%5Bids%5D%5B%5D=1&filter%5Bids%5D%5B%5D=2', { ids: ['1', '2'] }],
            ['q=home', undefined],
        ].forEach(([search, filter]) => {
            const list = createList({
                list: withDefault,
                router: createMemoryRouter(search as string),
            });
            expect(list.getState().query.filter).toEqual(filter);
        });
    });

    it('is written to the URL with the filters the user adds, and leaves it once alone again', () => {
        const router = createMemoryRouter();
        const list = createList({ list: withDefault, router });
        list.subscribe(() => undefined);
        list.setFilter('city', 'Paris');
        // Read back from the URL, as strings
        expect(list.getState().query.filter).toEqual({
            status: 'published',
            batch: '12',
            city: 'Paris',
        });
        expect(router.getSearch()).toBe(
            'filter%5Bstatus%5D=published&filter%5Bbatch%5D=12&filter%5Bcity%5D=Paris',
        );
        list.setFilter('city', undefined);
        expect(router.getSearch()).toBe('');

        list.setSearch('home');
        expect(list.getState().query).toMatchObject({
            q: 'home',
            filter: { status: 'published', batch: '12' },
        });
        list.setSearch('');
        expect(router.getSearch()).toBe('');
        // Chosen again, even written as a string, the defaults leave the URL
        list.setFilter('batch', '12');
        expect(router.getSearch()).toBe('');
        expect(list.getState().query.filter).toEqual(DEFAULTS);
    });

    it('shows every item once removed, in the URL too, until the query is reset', () => {
        const router = createMemoryRouter();
        const list = createList({ list: withDefault, router });
        list.subscribe(() => undefined);
        list.setFilter('status', undefined);
        expect(list.getState().query.filter).toEqual({ batch: '12' });
        list.setFilter('batch', []);
        // Not sent to the backend
        expect(list.getState().query.filter).toBeUndefined();
        expect(router.getSearch()).toBe('filter%5Bstatus%5D=&filter%5Bbatch%5D=');

        // A reload, or a link, keeps every item; so does a search, then none
        const reloaded = createList({
            list: withDefault,
            router: createMemoryRouter(router.getSearch()),
        });
        expect(reloaded.getState().query.filter).toBeUndefined();
        list.setSearch('home');
        list.setSearch('');
        expect(list.getState().query.filter).toBeUndefined();

        list.setFilter('status', 'draft');
        expect(list.getState().query.filter).toEqual({ status: 'draft' });
        list.resetQuery();
        expect(router.getSearch()).toBe('');
        expect(list.getState().query.filter).toEqual(DEFAULTS);
    });

    it('gives way to the view the browser remembers, which keeps every item too', () => {
        const { store, views } = memoryStore({
            pages: { query: { filter: { status: 'draft' } }, view: {} },
        });
        const list = createList({ list: withDefault, remember: { key: 'pages', store } });
        expect(list.getState().query.filter).toEqual({ status: 'draft' });

        list.setFilter('status', undefined);
        expect(views.get('pages')).toEqual({ query: { filter: { status: '' } }, view: {} });
        const reopened = createList({ list: withDefault, remember: { key: 'pages', store } });
        expect(reopened.getState().query.filter).toBeUndefined();

        // The defaults aren't remembered
        list.resetQuery();
        expect(views.has('pages')).toBe(false);
    });

    it('applies to a selection of every matching item, and to the calendar', () => {
        const list = createList({ list: withDefault });
        list.setFilter('batch', undefined);
        list.selectAllMatching();
        expect(list.getSelection()).toEqual({ query: { filter: { status: 'published' } } });

        const calendar = createList({
            list: {
                ...withDefault,
                layouts: ['calendar'],
                calendar: { field: 'published_at', filter: 'published', perPage: 200 },
            },
            query: {},
        });
        calendar.setMonth('2027-03');
        expect(calendar.getState().query.filter).toEqual({
            ...DEFAULTS,
            published: { from: '2027-02-23', to: '2027-04-06' },
        });
    });

    it('can be given without a definition', () => {
        const list = createList({ defaults: { filter: { status: 'draft' } } });
        expect(list.getState().query.filter).toEqual({ status: 'draft' });
        list.setFilter('status', undefined);
        expect(list.getState().query.filter).toBeUndefined();
    });

    it('reads the defaults that are filter values, and ignores the others', () => {
        expect(
            getDefaultFilters([
                { id: 'a', type: 'select', default: 'x' },
                { id: 'b', type: 'select', default: [1, 'y'] },
                { id: 'c', type: 'date-range', default: { from: '2026-01-01' } },
                { id: 'd', type: 'toggle', default: true },
                { id: 'e', type: 'select', default: null },
                { id: 'f', type: 'select', default: '' },
                { id: 'g', type: 'select', default: [] },
                { id: 'h', type: 'date-range', default: {} },
                { id: 'i', type: 'select', default: { label: 'x' } },
                { id: 'j', type: 'select', default: [{ id: 1 }] },
                { id: 'k', type: 'select' },
            ]),
        ).toEqual({ a: 'x', b: [1, 'y'], c: { from: '2026-01-01' }, d: true });
    });
});

describe('the calendar of a list', () => {
    const calendarList = {
        ...pages,
        layouts: ['table', 'calendar'],
        calendar: { field: 'published_at', filter: 'published', perPage: 200 },
    };

    it('asks for the days around its month, instead of a page', () => {
        const router = createMemoryRouter('page=3&filter%5Bstatus%5D=draft');
        const list = createList({ list: calendarList, router });
        expect(list.getState().query).toMatchObject({ page: 3 });

        list.setLayout('calendar');
        list.setMonth('2027-03');
        expect(router.getSearch()).toBe(
            'page=3&filter%5Bstatus%5D=draft&layout=calendar&month=2027-03',
        );
        expect(list.getState().query).toEqual({
            perPage: 200,
            sort: ['-published_at', 'title'],
            filter: { status: 'draft', published: { from: '2027-02-23', to: '2027-04-06' } },
        });
        // The current month is the default
        list.setMonth(currentMonth());
        expect(list.getState().view).toEqual({ layout: 'calendar' });

        // Without a calendar, the layout pages as the others do
        expect(
            createList({ list: pages, query: {}, defaults: { layout: 'calendar' } }).getState()
                .query,
        ).toEqual({ page: 1, perPage: 10, sort: ['-published_at', 'title'] });
    });

    it('doesn’t remember its month', () => {
        const views = new Map<string, RememberedView | null>();
        const store: ListViewStore = {
            get: () => null,
            set: (key, view) => views.set(key, view),
        };
        const list = createList({ list: calendarList, remember: { key: 'pages', store } });
        list.setLayout('calendar');
        list.setMonth('2020-01');
        expect(views.get('pages')).toEqual({ query: {}, view: { layout: 'calendar' } });
    });
});

describe('createStorageViewStore', () => {
    it('keeps views in a storage, and ignores what it cannot read', () => {
        const storage = window.localStorage;
        const store = createStorageViewStore(() => storage);
        const view: RememberedView = { query: { sort: ['-title'] }, view: { layout: 'cards' } };
        store.set('pages', view);
        expect(storage.getItem('panneau:list:pages')).toBe(JSON.stringify(view));
        expect(store.get('pages')).toEqual(view);
        storage.setItem('panneau:list:pages', '{"query":{"sort":3},"view":{"columns":"a"}}');
        expect(store.get('pages')).toEqual({ query: {}, view: {} });
        storage.setItem('panneau:list:pages', 'not json');
        expect(store.get('pages')).toBeNull();
        store.set('pages', null);
        expect(storage.getItem('panneau:list:pages')).toBeNull();

        const blocked = createStorageViewStore(() => {
            throw new Error('Blocked');
        });
        expect(blocked.get('pages')).toBeNull();
        expect(() => blocked.set('pages', view)).not.toThrow();
    });
});

describe('createHistoryRouter', () => {
    it('reads and writes the query string of the location', () => {
        window.history.replaceState(null, '', '/pages?tab=1#top');
        const router = createHistoryRouter();
        const listener = vi.fn();
        const unsubscribe = router.subscribe(listener);
        expect(router.getSearch()).toBe('tab=1');

        router.setSearch('tab=2');
        expect(window.location.pathname + window.location.search + window.location.hash).toBe(
            '/pages?tab=2#top',
        );
        router.setSearch('', { replace: true });
        expect(window.location.search).toBe('');
        expect(listener).toHaveBeenCalledTimes(2);

        window.dispatchEvent(new PopStateEvent('popstate'));
        expect(listener).toHaveBeenCalledTimes(3);
        unsubscribe();
        router.setSearch('x=1');
        expect(listener).toHaveBeenCalledTimes(3);
    });
});
