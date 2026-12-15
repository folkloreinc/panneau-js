import { describe, expect, it, vi } from 'vitest';

import type { Item, ListQuery } from '@panneau/protocol';
import { IDS_FILTER, IDS_FILTER_LIMIT } from '@panneau/protocol/runtime';

import { type RelationListAdapter, createRelationSource, toReferences } from './relation';

describe('createRelationSource', () => {
    it('searches with a list query, labelled by the itemTitle of the resource', async () => {
        const list = vi.fn(async () => ({
            data: [
                { id: '1', version: null, abilities: {}, name: { fr: 'Ada', en: 'Ada L.' } },
                { id: '2', version: null, abilities: {} },
            ],
        }));
        const source = createRelationSource(
            { list },
            {
                definition: {
                    resources: [
                        {
                            id: 'authors',
                            label: { singular: 'a', plural: 'b' },
                            fields: [],
                            itemTitle: 'name',
                        },
                    ],
                },
                perPage: 5,
            },
        );
        const signal = new AbortController().signal;
        await expect(source.search('authors', 'ad', { signal })).resolves.toEqual([
            { id: '1', label: 'Ada' },
            { id: '2', label: '2' },
        ]);
        expect(list).toHaveBeenCalledWith(
            'authors',
            { page: 1, perPage: 5, q: 'ad', fields: ['name'] },
            { signal },
        );
    });

    it('asks only for the fields that references show', async () => {
        const list = vi.fn(async () => ({ data: [] }));
        const source = createRelationSource(
            { list },
            {
                definition: {
                    resources: [
                        {
                            id: 'films',
                            label: { singular: 'film', plural: 'films' },
                            fields: [],
                            itemTitle: 'title',
                            itemSubtitle: 'director',
                            itemImage: 'poster',
                            itemStatus: 'status',
                        },
                        {
                            id: 'files',
                            label: { singular: 'file', plural: 'files' },
                            kind: 'media',
                            fields: [],
                            itemTitle: 'name',
                        },
                    ],
                },
            },
        );
        const signal = new AbortController().signal;
        await source.search('films', 'nan', { signal });
        expect(list).toHaveBeenLastCalledWith(
            'films',
            { page: 1, perPage: 20, q: 'nan', fields: ['director', 'poster', 'status', 'title'] },
            { signal },
        );
        await source.resolve?.('films', ['1'], { signal });
        expect(list).toHaveBeenLastCalledWith('films', {
            filter: { [IDS_FILTER]: ['1'] },
            perPage: 1,
            fields: ['director', 'poster', 'status', 'title'],
        });
        // The image of a media library is its `media`
        await source.search('files', '', { signal });
        expect(list).toHaveBeenLastCalledWith(
            'files',
            { page: 1, perPage: 20, fields: ['media', 'name'] },
            { signal },
        );
    });

    it('asks for every field with getLabel, or for a resource it doesn’t know', async () => {
        const list = vi.fn<RelationListAdapter['list']>(async () => ({ data: [] }));
        const definition = {
            resources: [
                {
                    id: 'films',
                    label: { singular: 'film', plural: 'films' },
                    fields: [],
                    itemTitle: 'title',
                },
                // Nothing to show but its id
                { id: 'logs', label: { singular: 'log', plural: 'logs' }, fields: [] },
            ],
        };
        const signal = new AbortController().signal;
        const labelled = createRelationSource(
            { list },
            { definition, getLabel: (item) => String(item.code) },
        );
        await labelled.search('films', '', { signal });
        await labelled.resolve?.('films', ['1'], { signal });
        const plain = createRelationSource({ list }, { definition });
        await plain.search('people', '', { signal });
        await plain.resolve?.('people', ['1'], { signal });
        await plain.search('logs', '', { signal });
        expect(list.mock.calls.map(([, query]) => query)).toEqual([
            { page: 1, perPage: 20 },
            { filter: { [IDS_FILTER]: ['1'] }, perPage: 1 },
            { page: 1, perPage: 20 },
            { filter: { [IDS_FILTER]: ['1'] }, perPage: 1 },
            { page: 1, perPage: 20 },
        ]);
    });

    it('describes items with the itemSubtitle and the itemImage of the resource, and links them', async () => {
        const list = vi.fn(async () => ({
            data: [
                {
                    id: '1',
                    version: null,
                    abilities: {},
                    name: 'Ada',
                    role: 'Writer',
                    photo: { id: 'm1', label: 'Ada', media: { thumbnailUrl: 'https://x/1.jpg' } },
                },
                { id: '2', version: null, abilities: {}, name: 'Grace' },
            ],
        }));
        const source = createRelationSource(
            { list },
            {
                definition: {
                    resources: [
                        {
                            id: 'authors',
                            label: { singular: 'a', plural: 'b' },
                            icon: 'users',
                            fields: [],
                            itemTitle: 'name',
                            itemSubtitle: 'role',
                            itemImage: 'photo',
                        },
                        {
                            id: 'pages',
                            label: { singular: 'page', plural: 'pages' },
                            fields: [],
                        },
                    ],
                },
                getItemHref: (resource, id) => `/${resource}/${id}`,
            },
        );
        await expect(
            source.search('authors', '', { signal: new AbortController().signal }),
        ).resolves.toEqual([
            { id: '1', label: 'Ada', description: 'Writer', imageUrl: 'https://x/1.jpg' },
            { id: '2', label: 'Grace' },
        ]);
        expect(source.describe?.('authors')).toEqual({
            icon: 'users',
            image: true,
            description: true,
            status: false,
        });
        expect(source.describe?.('pages')).toEqual({
            image: false,
            description: false,
            status: false,
        });
        expect(source.describe?.('nope')).toBeNull();
        expect(source.getItemHref?.('authors', '1')).toBe('/authors/1');
    });

    it('takes the image of the first locale that has one when the itemImage is localized', async () => {
        const list = vi.fn(async () => ({
            data: [
                {
                    id: '1',
                    version: null,
                    abilities: {},
                    name: 'Atlas',
                    cover: {
                        fr: null,
                        en: {
                            id: 'm1',
                            label: 'Atlas',
                            media: { thumbnailUrl: 'https://x/1.jpg' },
                        },
                    },
                },
            ],
        }));
        const source = createRelationSource(
            { list },
            {
                definition: {
                    resources: [
                        {
                            id: 'projects',
                            label: { singular: 'project', plural: 'projects' },
                            fields: [],
                            itemTitle: 'name',
                            itemImage: 'cover',
                        },
                    ],
                },
            },
        );
        await expect(
            source.search('projects', '', { signal: new AbortController().signal }),
        ).resolves.toEqual([{ id: '1', label: 'Atlas', imageUrl: 'https://x/1.jpg' }]);
    });

    it('labels items with getLabel', async () => {
        const source = createRelationSource(
            {
                list: async () => ({
                    data: [{ id: '1', version: null, abilities: {}, email: 'a@b.c' }],
                }),
            },
            { getLabel: (item) => String(item.email) },
        );
        await expect(
            source.search('users', '', { signal: new AbortController().signal }),
        ).resolves.toEqual([{ id: '1', label: 'a@b.c' }]);
    });
});

const item = (id: string, values: Record<string, unknown> = {}): Item => ({
    id,
    version: null,
    abilities: {},
    ...values,
});

describe('createRelationSource: pages and statuses', () => {
    const signal = new AbortController().signal;

    it('gives the total and the next page of a list paged by numbers', async () => {
        const list = vi.fn(async (_resource: string, query?: ListQuery) => ({
            data: [item(String(query?.page))],
            meta: { page: query?.page ?? 1, perPage: 1, total: 2, lastPage: 2 },
        }));
        const source = createRelationSource({ list }, { perPage: 1 });
        const first = await source.searchPage?.('authors', 'a', { signal });
        expect(first).toEqual({ items: [{ id: '1', label: '1' }], total: 2, next: 'p:2' });
        expect(list).toHaveBeenLastCalledWith(
            'authors',
            { page: 1, perPage: 1, q: 'a' },
            { signal },
        );
        const second = await source.searchPage?.('authors', 'a', { signal, next: 'p:2' });
        expect(second).toEqual({ items: [{ id: '2', label: '2' }], total: 2, next: null });
        expect(list).toHaveBeenLastCalledWith(
            'authors',
            { page: 2, perPage: 1, q: 'a' },
            { signal },
        );
    });

    it('follows the cursors of a list paged by cursors, which may not count', async () => {
        const list = vi.fn(async (_resource: string, query?: ListQuery) => ({
            data: [item(query?.cursor ?? 'first')],
            meta: { perPage: 1, nextCursor: query?.cursor === undefined ? 'abc' : null },
        }));
        const source = createRelationSource({ list });
        await expect(source.searchPage?.('logs', '', { signal })).resolves.toEqual({
            items: [{ id: 'first', label: 'first' }],
            total: null,
            next: 'c:abc',
        });
        await expect(source.searchPage?.('logs', '', { signal, next: 'c:abc' })).resolves.toEqual({
            items: [{ id: 'abc', label: 'abc' }],
            total: null,
            next: null,
        });
        expect(list).toHaveBeenLastCalledWith('logs', { cursor: 'abc', perPage: 20 }, { signal });
    });

    it('gives a page without a total nor a next one when the adapter gives no meta', async () => {
        const source = createRelationSource({ list: async () => ({ data: [item('1')] }) });
        await expect(source.searchPage?.('authors', '', { signal })).resolves.toEqual({
            items: [{ id: '1', label: '1' }],
        });
    });

    it('gives the status of items from the itemStatus of the resource, in the tone of its option', async () => {
        const list = vi.fn(async () => ({
            data: [
                item('1', { state: 'draft' }),
                item('2', { state: 'archived' }),
                item('3', { state: 'unknown' }),
                item('4', { state: null }),
                item('5', { state: ['archived', 'draft'] }),
                item('6', { state: ['draft'] }),
            ],
        }));
        const source = createRelationSource(
            { list },
            {
                definition: {
                    resources: [
                        {
                            id: 'articles',
                            label: { singular: 'a', plural: 'b' },
                            itemStatus: 'state',
                            fields: [
                                {
                                    name: 'state',
                                    type: 'select',
                                    options: [
                                        { value: 'draft', label: 'Draft' },
                                        { value: 'archived', label: 'Archived', tone: 'muted' },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            },
        );
        expect(source.describe?.('articles')).toMatchObject({ status: true });
        await expect(source.search('articles', '', { signal })).resolves.toEqual([
            { id: '1', label: '1', status: { label: 'Draft' } },
            { id: '2', label: '2', status: { label: 'Archived', tone: 'muted' } },
            // A value without its option shows as text
            { id: '3', label: '3', status: { label: 'unknown' } },
            { id: '4', label: '4' },
            // Several values: a status each, in their order, and the first as `status`
            {
                id: '5',
                label: '5',
                status: { label: 'Archived', tone: 'muted' },
                statuses: [{ label: 'Archived', tone: 'muted' }, { label: 'Draft' }],
            },
            // One value in a list: one status, as for a single value
            { id: '6', label: '6', status: { label: 'Draft' } },
        ]);
    });

    it('reads the status field among the fields of the types of the resource', async () => {
        const source = createRelationSource(
            { list: async () => ({ data: [item('1', { type: 'event', phase: 'past' })] }) },
            {
                definition: {
                    resources: [
                        {
                            id: 'pages',
                            label: { singular: 'a', plural: 'b' },
                            itemStatus: 'phase',
                            fields: [],
                            types: [
                                {
                                    id: 'event',
                                    label: 'Event',
                                    fields: [
                                        {
                                            name: 'phase',
                                            type: 'select',
                                            options: [
                                                { value: 'past', label: 'Ended', tone: 'muted' },
                                            ],
                                        },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            },
        );
        await expect(source.search('pages', '', { signal })).resolves.toEqual([
            { id: '1', label: '1', status: { label: 'Ended', tone: 'muted' } },
        ]);
    });

    it('describes resources without itemStatus as without a status', () => {
        const source = createRelationSource(
            { list: async () => ({ data: [] }) },
            {
                definition: {
                    resources: [{ id: 'tags', label: { singular: 'a', plural: 'b' }, fields: [] }],
                },
            },
        );
        expect(source.describe?.('tags')).toMatchObject({ status: false });
    });
});

describe('createRelationSource: ids and creation', () => {
    const definition = {
        locales: ['fr', 'en'],
        resources: [
            {
                id: 'tags',
                label: { singular: 'tag', plural: 'tags' },
                fields: [{ name: 'name', type: 'text' }],
                itemTitle: 'name',
            },
            {
                id: 'people',
                label: { singular: 'person', plural: 'people' },
                fields: [{ name: 'title', type: 'text', localized: true }],
                itemTitle: 'title',
            },
            {
                id: 'locked',
                label: { singular: 'locked', plural: 'locked' },
                fields: [{ name: 'name', type: 'text' }],
                itemTitle: 'name',
                abilities: { create: false },
            },
            {
                id: 'untitled',
                label: { singular: 'untitled', plural: 'untitled' },
                fields: [],
            },
        ],
    };
    const item = (id: string, values: Record<string, unknown>) => ({
        id,
        version: null,
        abilities: {},
        ...values,
    });
    const signal = new AbortController().signal;

    it('resolves the ids of every field in one list query, and keeps the items', async () => {
        const list = vi.fn(async (_resource: string, query?: ListQuery) => ({
            data: ((query?.filter?.[IDS_FILTER] ?? []) as string[])
                .filter((id) => id !== '404')
                .map((id) => item(id, { name: `Tag ${id}` })),
        }));
        const source = createRelationSource({ list }, { definition });
        const [first, second] = await Promise.all([
            source.resolve?.('tags', ['1', '404'], { signal }),
            source.resolve?.('tags', ['2', '1'], { signal }),
        ]);
        expect(first).toEqual([{ id: '1', label: 'Tag 1' }]);
        expect(second).toEqual([
            { id: '2', label: 'Tag 2' },
            { id: '1', label: 'Tag 1' },
        ]);
        expect(list).toHaveBeenCalledTimes(1);
        expect(list).toHaveBeenCalledWith('tags', {
            filter: { [IDS_FILTER]: ['1', '404', '2'] },
            perPage: 3,
            fields: ['name'],
        });
        // The source has them now, and remembers the ids it didn't find
        expect(source.peek?.('tags', '2')).toEqual({ id: '2', label: 'Tag 2' });
        expect(source.peek?.('tags', '404')).toBeNull();
        expect(source.peek?.('tags', '3')).toBeUndefined();
        await source.resolve?.('tags', ['1', '2', '404'], { signal });
        expect(list).toHaveBeenCalledTimes(1);
    });

    it('asks for an id once, also when fields ask for it apart, while its request is in flight', async () => {
        const answers: (() => void)[] = [];
        const list = vi.fn(
            (_resource: string, query?: ListQuery) =>
                new Promise<{ data: Item[] }>((resolve) => {
                    // Answered when the test says so, not after some time
                    answers.push(() =>
                        resolve({
                            data: ((query?.filter?.[IDS_FILTER] ?? []) as string[]).map((id) =>
                                item(id, { name: `Tag ${id}` }),
                            ),
                        }),
                    );
                }),
        );
        const source = createRelationSource({ list }, { definition });
        const first = source.resolve?.('tags', ['1', '2'], { signal });
        // A field that asks later, once the first request has gone
        await vi.waitFor(() => expect(list).toHaveBeenCalledTimes(1));
        const second = source.resolve?.('tags', ['2', '3'], { signal });
        await vi.waitFor(() => expect(list).toHaveBeenCalledTimes(2));
        expect(list.mock.calls.map(([, query]) => query?.filter?.[IDS_FILTER])).toEqual([
            ['1', '2'],
            ['3'],
        ]);
        answers.forEach((answer) => answer());
        await expect(first).resolves.toEqual([
            { id: '1', label: 'Tag 1' },
            { id: '2', label: 'Tag 2' },
        ]);
        await expect(second).resolves.toEqual([
            { id: '2', label: 'Tag 2' },
            { id: '3', label: 'Tag 3' },
        ]);
        // Then from the items it keeps, without a request
        await source.resolve?.('tags', ['1', '3'], { signal });
        expect(list).toHaveBeenCalledTimes(2);
    });

    it('asks for the ids by groups of IDS_FILTER_LIMIT', async () => {
        const list = vi.fn(async (_resource: string, query?: ListQuery) => ({
            data: ((query?.filter?.[IDS_FILTER] ?? []) as string[]).map((id) =>
                item(id, { name: `Tag ${id}` }),
            ),
        }));
        const source = createRelationSource({ list }, { definition });
        const ids = Array.from({ length: IDS_FILTER_LIMIT + 5 }, (_, index) => String(index + 1));
        await expect(source.resolve?.('tags', ids, { signal })).resolves.toHaveLength(ids.length);
        expect(list.mock.calls.map(([, query]) => query?.perPage)).toEqual([IDS_FILTER_LIMIT, 5]);
    });

    const cache = (entries: [string, Item][] = []) => {
        const map = new Map<string, Item>(entries);
        return {
            map,
            get: (resource: string, id: string) => map.get(`${resource}/${id}`),
            set: vi.fn((resource: string, value: Item) =>
                map.set(`${resource}/${value.id}`, value),
            ),
        };
    };

    it('reads the whole items it is given, and keeps the partial ones apart', async () => {
        const items = cache([['tags/1', item('1', { name: 'Cached' })]]);
        const references = cache();
        const list = vi.fn(async () => ({ data: [item('2', { name: 'Fetched' })] }));
        const source = createRelationSource({ list }, { definition, items, references });
        expect(source.peek?.('tags', '1')).toEqual({ id: '1', label: 'Cached' });
        await expect(source.resolve?.('tags', ['1', '2'], { signal })).resolves.toEqual([
            { id: '1', label: 'Cached' },
            { id: '2', label: 'Fetched' },
        ]);
        expect(list).toHaveBeenCalledWith('tags', {
            filter: { [IDS_FILTER]: ['2'] },
            perPage: 1,
            fields: ['name'],
        });
        // An item with only some of its fields never goes with whole items
        expect(items.set).not.toHaveBeenCalled();
        expect(references.set).toHaveBeenCalledWith('tags', item('2', { name: 'Fetched' }));
        expect(source.peek?.('tags', '2')).toEqual({ id: '2', label: 'Fetched' });
        // A whole item wins over the reference kept before it was saved
        items.map.set('tags/2', item('2', { name: 'Saved' }));
        expect(source.peek?.('tags', '2')).toEqual({ id: '2', label: 'Saved' });
        await source.resolve?.('tags', ['1', '2'], { signal });
        expect(list).toHaveBeenCalledTimes(1);
    });

    it('keeps the items it gets with every field with the whole items', async () => {
        const items = cache();
        const references = cache();
        const fetched = item('2', { name: 'Fetched', code: 'T2' });
        const source = createRelationSource(
            { list: async () => ({ data: [fetched] }) },
            { definition, items, references, getLabel: (value) => String(value.code) },
        );
        await expect(source.resolve?.('tags', ['2'], { signal })).resolves.toEqual([
            { id: '2', label: 'T2' },
        ]);
        expect(items.set).toHaveBeenCalledWith('tags', fetched);
        expect(references.set).not.toHaveBeenCalled();
    });

    it('asks again for ids whose request failed', async () => {
        const list = vi
            .fn<RelationListAdapter['list']>()
            .mockRejectedValueOnce(new Error('Offline.'))
            .mockResolvedValue({ data: [item('1', { name: 'Tag 1' })] });
        const source = createRelationSource({ list }, { definition });
        await expect(source.resolve?.('tags', ['1'], { signal })).resolves.toEqual([]);
        expect(source.peek?.('tags', '1')).toBeUndefined();
        await expect(source.resolve?.('tags', ['1'], { signal })).resolves.toEqual([
            { id: '1', label: 'Tag 1' },
        ]);
    });

    it('doesn’t create without the adapter’s create() and the option', () => {
        const source = createRelationSource({ list: async () => ({ data: [] }) }, { definition });
        expect(source.create).toBeUndefined();
        const withCreate = createRelationSource(
            { list: async () => ({ data: [] }), create: async () => item('1', {}) },
            { definition },
        );
        expect(withCreate.create).toBeUndefined();
    });

    it('creates an item with the text as its title, in every locale when it is localized', async () => {
        const create = vi.fn(async (resource: string, values: Record<string, unknown>) =>
            item('7', resource === 'people' ? values : { name: values.name }),
        );
        const source = createRelationSource(
            { list: async () => ({ data: [] }), create },
            { definition, create: true },
        );
        await expect(source.create?.('tags', 'News')).resolves.toEqual({ id: '7', label: 'News' });
        expect(create).toHaveBeenCalledWith('tags', { name: 'News' });
        await expect(source.create?.('people', 'Ada')).resolves.toEqual({ id: '7', label: 'Ada' });
        expect(create).toHaveBeenLastCalledWith('people', { title: { fr: 'Ada', en: 'Ada' } });
    });

    it('only creates where the resource allows it and has a title field', () => {
        const source = createRelationSource(
            { list: async () => ({ data: [] }), create: async () => item('1', {}) },
            { definition, create: true },
        );
        expect(
            ['tags', 'people', 'locked', 'untitled', 'unknown'].map((id) => source.canCreate?.(id)),
        ).toEqual([true, true, false, false, false]);
    });

    it('creates somewhere else with createItem, such as a panel, and shows the item at once', async () => {
        const list = vi.fn(async () => ({ data: [] }));
        let settle: (created: ReturnType<typeof item> | null) => void = () => undefined;
        const createItem = vi.fn(
            (_resource: string, _values: Record<string, unknown>) =>
                new Promise<ReturnType<typeof item> | null>((resolve) => {
                    settle = resolve;
                }),
        );
        // Without the adapter's create(): the panel saves the item
        const source = createRelationSource({ list }, { definition, create: true, createItem });
        expect(source.canCreate?.('tags')).toBe(true);
        expect(source.canCreate?.('locked')).toBe(false);

        const created = source.create?.('people', 'Ada');
        expect(createItem).toHaveBeenCalledWith('people', { title: { fr: 'Ada', en: 'Ada' } });
        settle(item('5', { title: { en: 'Ada Lovelace' } }));
        await expect(created).resolves.toEqual({ id: '5', label: 'Ada Lovelace' });
        // Its card has it without a request
        expect(source.peek?.('people', '5')).toEqual({ id: '5', label: 'Ada Lovelace' });
        expect(list).not.toHaveBeenCalled();

        const closed = source.create?.('tags', 'News');
        settle(null);
        await expect(closed).resolves.toBeNull();
    });

    it('edits somewhere else with editItem, for the items the user can update', async () => {
        const list = vi.fn(async () => ({
            data: [
                { ...item('1', { name: 'News' }), abilities: { update: true } },
                { ...item('2', { name: 'Old' }), abilities: { update: false } },
            ],
        }));
        let settle: (saved: ReturnType<typeof item> | null) => void = () => undefined;
        const editItem = vi.fn(
            (_resource: string, _id: string) =>
                new Promise<ReturnType<typeof item> | null>((resolve) => {
                    settle = resolve;
                }),
        );
        const source = createRelationSource({ list }, { definition, editItem });
        // Unknown items can't be edited until the source has them, with their abilities
        expect(source.canEdit?.('tags', '1')).toBe(false);
        await source.resolve?.('tags', ['1', '2'], { signal });
        expect(source.canEdit?.('tags', '1')).toBe(true);
        expect(source.canEdit?.('tags', '2')).toBe(false);
        expect(source.edited?.('tags', '1')).toBeUndefined();

        const edited = source.edit?.('tags', '1');
        expect(editItem).toHaveBeenCalledWith('tags', '1');
        settle({ ...item('1', { name: 'Breaking news' }), abilities: { update: true } });
        await expect(edited).resolves.toEqual({ id: '1', label: 'Breaking news' });
        // Fields show it as saved, in place of the label of their values
        expect(source.edited?.('tags', '1')).toEqual({ id: '1', label: 'Breaking news' });
        expect(source.peek?.('tags', '1')).toEqual({ id: '1', label: 'Breaking news' });

        const closed = source.edit?.('tags', '2');
        settle(null);
        await expect(closed).resolves.toBeNull();
        expect(source.edited?.('tags', '2')).toBeUndefined();
    });

    it('doesn’t edit without editItem, and opens links in a new tab with linksInNewTab', () => {
        const source = createRelationSource({ list: async () => ({ data: [] }) }, { definition });
        expect(source.edit).toBeUndefined();
        expect(source.canEdit).toBeUndefined();
        expect(source.linksInNewTab).toBeUndefined();
        expect(
            createRelationSource({ list: async () => ({ data: [] }) }, { linksInNewTab: true })
                .linksInNewTab,
        ).toBe(true);
    });

    it('doesn’t create in a resource whose types all forbid it', () => {
        const typed = (abilities: Record<string, boolean>) => ({
            id: 'pages',
            label: { singular: 'page', plural: 'pages' },
            fields: [{ name: 'title', type: 'text' }],
            itemTitle: 'title',
            types: [
                { id: 'home', label: 'Home', fields: [], abilities: { create: false } },
                { id: 'news', label: 'News', fields: [], abilities },
            ],
        });
        const sourceOf = (abilities: Record<string, boolean>) =>
            createRelationSource(
                { list: async () => ({ data: [] }), create: async () => item('1', {}) },
                { definition: { resources: [typed(abilities)] }, create: true },
            );
        expect(sourceOf({}).canCreate?.('pages')).toBe(true);
        expect(sourceOf({ create: false }).canCreate?.('pages')).toBe(false);
    });

    it('creates with the values of a function, or nothing when it gives null', async () => {
        const create = vi.fn(async (_resource: string, values: Record<string, unknown>) =>
            item('8', values),
        );
        const source = createRelationSource(
            { list: async () => ({ data: [] }), create },
            {
                create: (text, resource) => (resource === 'emails' ? { email: text } : null),
                getLabel: (created) => String(created.email),
            },
        );
        await expect(source.create?.('emails', 'a@b.c')).resolves.toEqual({
            id: '8',
            label: 'a@b.c',
        });
        expect(source.canCreate?.('other')).toBe(false);
        await expect(source.create?.('other', 'x')).resolves.toBeNull();
    });
});

describe('toReferences', () => {
    it('keeps the description and the image of references', () => {
        expect(
            toReferences({ id: 1, label: 'Ada', description: 'Writer', imageUrl: 'https://x' }),
        ).toEqual([{ id: '1', label: 'Ada', description: 'Writer', imageUrl: 'https://x' }]);
    });

    it('keeps the status of references', () => {
        expect(
            toReferences([
                { id: '1', label: 'Ada', status: { label: 'Draft', tone: 'neutral' } },
                { id: '2', label: 'Grace', status: { label: 'Archived' } },
                { id: '3', label: 'Hedy', status: 'nope' },
            ]),
        ).toEqual([
            { id: '1', label: 'Ada', status: { label: 'Draft', tone: 'neutral' } },
            { id: '2', label: 'Grace', status: { label: 'Archived' } },
            { id: '3', label: 'Hedy' },
        ]);
    });

    it('keeps the statuses of references with several', () => {
        expect(
            toReferences({
                id: '1',
                label: 'Ada',
                status: { label: 'Montreal', tone: 'info' },
                statuses: [{ label: 'Montreal', tone: 'info' }, 'nope', { label: 'Paris' }],
            }),
        ).toEqual([
            {
                id: '1',
                label: 'Ada',
                status: { label: 'Montreal', tone: 'info' },
                statuses: [{ label: 'Montreal', tone: 'info' }, { label: 'Paris' }],
            },
        ]);
    });

    it('reads references, ids and lists', () => {
        expect(toReferences(null)).toEqual([]);
        expect(toReferences('12')).toEqual([{ id: '12', label: '12' }]);
        expect(toReferences([{ id: 3 }, { id: '4', label: 'Four' }, { nope: true }])).toEqual([
            { id: '3', label: '3' },
            { id: '4', label: 'Four' },
        ]);
    });
});
