import { describe, expect, it } from 'vitest';

import { createDefinition } from '../__fixtures__/definition';
import {
    EMAIL_UNVERIFIED_PROBLEM_TYPE,
    MAX_PER_PAGE,
    TWO_FACTOR_REQUIRED_PROBLEM_TYPE,
} from '../constants';
import type { ListResponse } from '../schemas';
import {
    ConnectionTokenResponseSchema,
    ConnectionsResponseSchema,
    ListResponseSchema,
} from '../schemas';
import { type MockMail, type MockUser, createExampleDefinition, createMockBackend } from './index';

function createBackend() {
    return createMockBackend({
        definition: createDefinition(),
        items: {
            pages: [
                {
                    title: { fr: 'Accueil' },
                    status: 'published',
                    published_at: '2026-01-01T00:00:00Z',
                },
                { title: { fr: 'À propos' }, status: 'draft' },
                { title: { fr: 'Contact' }, status: 'draft' },
            ],
            authors: [{ id: 'ada', name: 'Ada' }],
        },
    });
}

const json = (body: unknown, init: RequestInit = {}): RequestInit => ({
    ...init,
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...init.headers },
});

describe('the context of the mock backend', () => {
    function createContextBackend() {
        const definition = createDefinition();
        definition.context = {
            params: [
                { name: 'site', label: 'Site', options: [{ value: 'main', label: 'Main' }] },
                { name: 'section', label: 'Section' },
            ],
        };
        return createMockBackend({
            definition,
            items: {
                pages: [
                    { title: { fr: 'Accueil' }, site: 'main' },
                    { title: { fr: 'Ailleurs' }, site: 'other' },
                ],
            },
            context: {
                options: (name, before) =>
                    name === 'section' && before.site === 'main'
                        ? [
                              { value: 'news', label: 'News' },
                              { value: 'sports', label: 'Sports' },
                          ]
                        : [],
                scope: (_resource, item, values) =>
                    values.site === undefined || item.site === values.site,
            },
        });
    }
    const headers = (value: string) => ({ headers: { 'Panneau-Context': value } });

    it('builds the definition for the values of the header, with their labels', async () => {
        const response = await createContextBackend().fetch(
            '/panneau/api/definition',
            headers('site=main&section=news'),
        );
        expect(response.headers.get('Vary')).toBe('Panneau-Context');
        const definition = (await response.json()) as {
            context: { params: { value: string | null; valueLabel: string | null }[] };
        };
        expect(definition.context.params).toMatchObject([
            { value: 'main', valueLabel: 'Main' },
            { value: 'news', valueLabel: 'News' },
        ]);
    });

    it('refuses a value that is not a choice with a 403 context problem', async () => {
        const response = await createContextBackend().fetch(
            '/panneau/api/resources/pages',
            headers('site=main&section=weather'),
        );
        expect(response.status).toBe(403);
        expect(await response.json()).toMatchObject({
            type: 'urn:panneau:problem:context',
            param: 'section',
        });
    });

    it('searches the choices of a param, for the values before it', async () => {
        const backend = createContextBackend();
        const choices = await backend.fetch(
            '/panneau/api/context/section/options?q=spo',
            headers('site=main'),
        );
        expect(await choices.json()).toEqual({ data: [{ value: 'sports', label: 'Sports' }] });
        const unknown = await backend.fetch('/panneau/api/context/season/options');
        expect(unknown.status).toBe(404);
    });

    it('keeps a fixed param to its value, and refuses another one', async () => {
        const definition = createDefinition();
        definition.context = {
            params: [
                { name: 'client', label: 'Client', fixed: true, value: '4', valueLabel: 'Acme' },
                { name: 'contest', label: 'Contest', options: [{ value: '12', label: 'Summer' }] },
            ],
        };
        const backend = createMockBackend({ definition });
        const built = await backend.fetch('/panneau/api/definition', headers('contest=12'));
        expect(await built.json()).toMatchObject({
            context: {
                params: [
                    { name: 'client', value: '4', valueLabel: 'Acme' },
                    { name: 'contest', value: '12' },
                ],
            },
        });
        const same = await backend.fetch('/panneau/api/definition', headers('client=4'));
        expect(same.status).toBe(200);
        const other = await backend.fetch('/panneau/api/definition', headers('client=7'));
        expect(other.status).toBe(403);
        expect(await other.json()).toMatchObject({ param: 'client' });
    });

    it('keeps lists to the items of the context', async () => {
        const response = await createContextBackend().fetch(
            '/panneau/api/resources/pages',
            headers('site=main'),
        );
        const list = ListResponseSchema.parse(await response.json());
        expect(list.data.map((item) => item.site)).toEqual(['main']);
    });
});

describe('createMockBackend', () => {
    it('serves the definition', async () => {
        const response = await createBackend().fetch('/panneau/api/definition');
        expect(response.status).toBe(200);
        expect(await response.json()).toMatchObject({ protocol: 1, name: 'Test site' });
    });

    it('filters every list on the ids of its items (filter[ids])', async () => {
        const backend = createBackend();
        const all = (await (await backend.fetch('/panneau/api/resources/pages')).json()) as {
            data: { id: string }[];
        };
        const ids = all.data.slice(0, 2).map((item) => item.id);
        expect(ids).toHaveLength(2);
        const params = ids.map((id) => `filter[ids][]=${id}`).join('&');
        const filtered = (await (
            await backend.fetch(`/panneau/api/resources/pages?${params}&filter[ids][]=missing`)
        ).json()) as { data: { id: string }[] };
        expect(filtered.data.map((item) => item.id).sort()).toEqual([...ids].sort());
    });

    it('gives the fields a list asks for only, with what every item has', async () => {
        const backend = createBackend();
        const list = (await (
            await backend.fetch('/panneau/api/resources/pages?fields=status&sort=id')
        ).json()) as { data: Record<string, unknown>[] };
        expect(list.data[0]).toEqual({
            id: '1',
            version: '1',
            abilities: expect.any(Object),
            status: 'published',
        });
        // An item has all its fields
        const item = (await (await backend.fetch('/panneau/api/resources/pages/1')).json()) as {
            data: Record<string, unknown>;
        };
        expect(item.data).toHaveProperty('title');
    });

    it('caps the page size at 100', async () => {
        const backend = createMockBackend({
            definition: createDefinition(),
            items: {
                pages: Array.from({ length: 120 }, (_, index) => ({ title: { fr: `${index}` } })),
            },
        });
        const list = ListResponseSchema.parse(
            await (await backend.fetch('/panneau/api/resources/pages?perPage=500')).json(),
        );
        expect(list.data).toHaveLength(MAX_PER_PAGE);
        expect(list.meta).toMatchObject({ perPage: MAX_PER_PAGE, lastPage: 2 });
    });

    it('duplicates an item under a new id, with every built-in item action allowed', async () => {
        const backend = createBackend();
        const response = await backend.fetch('/panneau/api/resources/pages/2/duplicate', {
            method: 'POST',
        });
        expect(response.status).toBe(201);
        const { data } = (await response.json()) as { data: Record<string, unknown> };
        expect(data).toMatchObject({
            id: '4',
            title: { fr: 'À propos' },
            abilities: { view: true, update: true, duplicate: true, delete: true },
        });
        expect(backend.items('pages').map((item) => item.id)).toEqual(['1', '2', '3', '4']);
        expect(
            (await backend.fetch('/panneau/api/resources/pages/9/duplicate', { method: 'POST' }))
                .status,
        ).toBe(404);
    });

    it('refuses to delete or duplicate items that don’t allow it, as clients read abilities', async () => {
        const backend = createBackend();
        const [first, second] = backend.items('pages');
        if (first === undefined || second === undefined) {
            throw new Error('No pages.');
        }
        // A missing ability doesn't allow, as `false` doesn't
        first.abilities = { view: true };
        second.abilities = { ...second.abilities, delete: false };
        const remove = (body: unknown) =>
            backend.fetch(
                '/panneau/api/resources/pages/actions/delete',
                json(body, { method: 'POST' }),
            );
        const dryRun = await remove({ selection: { ids: ['1', '2', '3'] }, dryRun: true });
        expect(await dryRun.json()).toMatchObject({
            summary: { succeeded: 1, skipped: 2 },
        });
        expect((await remove({ selection: { ids: ['1'] } })).status).toBe(403);
        const response = await remove({ selection: { ids: ['1', '2', '3'] } });
        expect(await response.json()).toMatchObject({
            summary: { succeeded: 1, failed: 0, skipped: 2 },
            results: [
                { id: '1', status: 'skipped', reason: 'forbidden' },
                { id: '2', status: 'skipped', reason: 'forbidden' },
            ],
        });
        expect(backend.items('pages').map((item) => item.id)).toEqual(['1', '2']);
        expect(
            (await backend.fetch('/panneau/api/resources/pages/1/duplicate', { method: 'POST' }))
                .status,
        ).toBe(403);
    });

    it('answers dry runs of the built-in delete', async () => {
        const response = await createBackend().fetch(
            '/panneau/api/resources/authors/actions/delete',
            json({ selection: { ids: ['ada'] }, dryRun: true }, { method: 'POST' }),
        );
        expect(response.status).toBe(200);
        expect(await response.json()).toMatchObject({ summary: { succeeded: 1, skipped: 0 } });
    });

    it('refuses the review of an action that does not answer reviews (decision 0144)', async () => {
        const backend = createBackend();
        const before = backend.items('authors').length;
        const response = await backend.fetch(
            '/panneau/api/resources/authors/actions/delete',
            json({ selection: { ids: ['ada'] }, review: true }, { method: 'POST' }),
        );
        expect(response.status).toBe(400);
        expect(backend.items('authors')).toHaveLength(before);
    });

    it('lists, filters, searches, sorts and paginates', async () => {
        const backend = createBackend();
        const list = async (query: string) => {
            const response = await backend.fetch(`/panneau/api/resources/pages?${query}`);
            return (await response.json()) as {
                data: { id: string }[];
                meta: Record<string, number>;
            };
        };
        expect((await list('filter[status]=draft')).data.map((item) => item.id)).toEqual([
            '2',
            '3',
        ]);
        expect((await list('q=propos')).data.map((item) => item.id)).toEqual(['2']);
        expect((await list('sort=-title')).data.map((item) => item.id)).toEqual(['3', '1', '2']);
        expect(await list('perPage=2&page=2')).toMatchObject({
            data: [{ id: '3' }],
            meta: { page: 2, perPage: 2, total: 3, lastPage: 2 },
        });
    });

    it('pages a list with cursors when its pagination is cursor', async () => {
        const definition = createDefinition();
        const backend = createMockBackend({
            definition: {
                ...definition,
                resources: definition.resources.map((resource) =>
                    resource.id === 'pages'
                        ? { ...resource, list: { ...resource.list, pagination: 'cursor' } }
                        : resource,
                ),
            },
            items: {
                pages: [{ title: { fr: 'A' } }, { title: { fr: 'B' } }, { title: { fr: 'C' } }],
            },
        });
        const list = async (query: string) => {
            const response = await backend.fetch(`/panneau/api/resources/pages?${query}`);
            return { status: response.status, body: (await response.json()) as ListResponse };
        };
        const first = await list('perPage=2');
        expect(first.body.meta).toEqual({ perPage: 2, nextCursor: 'o2', previousCursor: null });
        expect(ListResponseSchema.safeParse(first.body).success).toBe(true);
        const second = await list('perPage=2&cursor=o2');
        expect(second.body.data.map((item) => item.id)).toEqual(['3']);
        expect(second.body.meta).toEqual({ perPage: 2, nextCursor: null, previousCursor: null });
        expect((await list('cursor=nope')).status).toBe(422);
    });

    it('filters a relation on the ids of its references', async () => {
        const backend = createMockBackend({
            definition: createDefinition(),
            items: {
                pages: [
                    { title: { fr: 'Un' }, author: { id: '1', label: 'Ada' } },
                    { title: { fr: 'Deux' }, author: { id: '2', label: 'Grace' } },
                    {
                        title: { fr: 'Trois' },
                        author: [
                            { id: '1', label: 'Ada' },
                            { id: '2', label: 'Grace' },
                        ],
                    },
                    { title: { fr: 'Quatre' }, author: '1' },
                ],
            },
        });
        const ids = async (query: string) => {
            const response = await backend.fetch(`/panneau/api/resources/pages?${query}`);
            return ((await response.json()) as { data: { id: string }[] }).data
                .map((item) => item.id)
                .sort();
        };
        expect(await ids('filter[author]=1')).toEqual(['1', '3', '4']);
        expect(await ids('filter[author][]=2')).toEqual(['2', '3']);
    });

    it('filters by the bounds of a range, both inclusive and both optional', async () => {
        const backend = createMockBackend({
            definition: createDefinition(),
            items: {
                pages: [
                    { title: { fr: 'Un' }, published_at: '2026-01-01T09:00:00Z', views: 5 },
                    { title: { fr: 'Deux' }, published_at: '2026-01-31T23:00:00Z', views: 50 },
                    { title: { fr: 'Trois' }, published_at: '2026-02-01T00:00:00Z', views: 500 },
                    { title: { fr: 'Quatre' }, published_at: null, views: null },
                ],
            },
        });
        const ids = async (query: string) => {
            const response = await backend.fetch(`/panneau/api/resources/pages?${query}`);
            return ((await response.json()) as { data: { id: string }[] }).data
                .map((item) => item.id)
                .sort();
        };
        const range = 'filter[published_at]';
        expect(await ids(`${range}[from]=2026-01-01&${range}[to]=2026-01-31`)).toEqual(['1', '2']);
        expect(await ids(`${range}[from]=2026-01-31`)).toEqual(['2', '3']);
        expect(await ids(`${range}[to]=2026-01-01`)).toEqual(['1']);
        expect(await ids(`${range}[from]=2027-01-01`)).toEqual([]);
        // Numbers compare as numbers, not as strings.
        expect(await ids('filter[views][from]=10&filter[views][to]=100')).toEqual(['2']);
    });

    it('validates values with the portable rules', async () => {
        const response = await createBackend().fetch(
            '/panneau/api/resources/pages',
            json({ title: { fr: 'Nouvelle' }, status: 'archived' }, { method: 'POST' }),
        );
        expect(response.status).toBe(422);
        expect(response.headers.get('Content-Type')).toBe('application/problem+json');
        expect(await response.json()).toMatchObject({
            status: 422,
            errors: {
                'title.en': ['This field is required.'],
                status: ['This value is not one of the choices.'],
            },
        });
    });

    it('creates, updates with versions, and deletes', async () => {
        const backend = createBackend();
        const created = await backend.fetch(
            '/panneau/api/resources/pages',
            json({ title: { fr: 'Nouvelle', en: 'New' }, status: 'draft' }, { method: 'POST' }),
        );
        expect(created.status).toBe(201);
        expect(created.headers.get('ETag')).toBe('"1"');
        const { data } = (await created.json()) as { data: { id: string } };

        const stale = await backend.fetch(
            `/panneau/api/resources/pages/${data.id}`,
            json({ status: 'published' }, { method: 'PATCH', headers: { 'If-Match': '"0"' } }),
        );
        expect(stale.status).toBe(412);
        expect(await stale.json()).toMatchObject({ current: { id: data.id, version: '1' } });

        const updated = await backend.fetch(
            `/panneau/api/resources/pages/${data.id}`,
            json({ status: 'draft' }, { method: 'PATCH', headers: { 'If-Match': '"1"' } }),
        );
        expect(updated.status).toBe(200);
        expect(updated.headers.get('ETag')).toBe('"2"');

        const deleted = await backend.fetch(`/panneau/api/resources/pages/${data.id}`, {
            method: 'DELETE',
        });
        expect(deleted.status).toBe(204);
        expect((await backend.fetch(`/panneau/api/resources/pages/${data.id}`)).status).toBe(404);
    });

    it('keeps the URL of the page of an item on the site, which clients never set (decision 0131)', async () => {
        const backend = createMockBackend({
            definition: createDefinition(),
            items: {
                pages: [
                    { id: '1', title: { fr: 'Accueil' }, siteUrl: 'https://example.com/fr' },
                    { id: '2', title: { fr: 'Brouillon' } },
                ],
            },
        });
        const read = async (path: string) =>
            (
                (await (await backend.fetch(`/panneau/api/resources/pages${path}`)).json()) as {
                    data: { siteUrl?: string }[] & { siteUrl?: string };
                }
            ).data;
        // Whatever fields the list asks for, but not in a search
        const list = await read('?fields=status');
        expect(list.map((item) => item.siteUrl)).toEqual(['https://example.com/fr', undefined]);
        expect(await read('?q=example.com')).toEqual([]);
        // A client can't set it, and a copy has no page yet
        const updated = await backend.fetch(
            '/panneau/api/resources/pages/2',
            json({ siteUrl: 'https://evil.example' }, { method: 'PATCH' }),
        );
        expect(((await updated.json()) as { data: object }).data).not.toHaveProperty('siteUrl');
        const copy = await backend.fetch('/panneau/api/resources/pages/1/duplicate', {
            method: 'POST',
        });
        expect(((await copy.json()) as { data: object }).data).not.toHaveProperty('siteUrl');
        expect((await read('/1')).siteUrl).toBe('https://example.com/fr');
    });

    it('gives a created item an id that the items it started with don’t have', async () => {
        const backend = createBackend();
        const before = backend.items('pages').map((item) => item.id);
        const created = await backend.fetch(
            '/panneau/api/resources/pages',
            json({ title: { fr: 'Nouvelle', en: 'New' }, status: 'draft' }, { method: 'POST' }),
        );
        const { data } = (await created.json()) as { data: { id: string } };
        expect(before).not.toContain(data.id);
        expect(backend.items('pages').filter((item) => item.id === data.id)).toHaveLength(1);
    });

    it('runs the delete action on a query selection', async () => {
        const backend = createBackend();
        const response = await backend.fetch(
            '/panneau/api/resources/pages/actions/delete',
            json(
                { selection: { query: { filter: { status: 'draft' } }, except: ['3'] } },
                { method: 'POST' },
            ),
        );
        expect(await response.json()).toMatchObject({
            summary: { succeeded: 1, failed: 0, skipped: 0 },
        });
        expect(backend.items('pages').map((item) => item.id)).toEqual(['1', '3']);
    });

    it('names what it deleted in the message of a delete, as backends should (#411)', async () => {
        const backend = createMockBackend({
            definition: createDefinition(),
            items: {
                pages: [
                    { title: { fr: 'Accueil' } },
                    { title: { fr: 'À propos' } },
                    { title: { fr: 'Contact' } },
                    { status: 'draft' },
                ],
            },
        });
        const remove = async (ids: string[]) => {
            const response = await backend.fetch(
                '/panneau/api/resources/pages/actions/delete',
                json({ selection: { ids } }, { method: 'POST' }),
            );
            return ((await response.json()) as { message?: string }).message;
        };
        // One item by its title, several by the resource's plural, one without a title by its
        // singular
        expect(await remove(['2'])).toBe('“À propos” deleted.');
        expect(await remove(['1', '3'])).toBe('2 pages deleted.');
        expect(await remove(['4'])).toBe('Page deleted.');
    });

    it('keeps a trash for an undoable delete: its result says how to undo it, and restore puts the items back', async () => {
        const definition = createDefinition();
        definition.resources[0]?.actions?.push({
            id: 'delete',
            undoable: true,
            scope: ['item', 'selection'],
        });
        const backend = createMockBackend({
            definition,
            items: {
                pages: [{ title: { fr: 'A' } }, { title: { fr: 'B' } }, { title: { fr: 'C' } }],
            },
        });
        const deleted = await backend.fetch(
            '/panneau/api/resources/pages/actions/delete',
            json({ selection: { ids: ['1', '3'] } }, { method: 'POST' }),
        );
        const result = (await deleted.json()) as { undo: { action: string; items: string[] } };
        expect(result.undo).toEqual({ action: 'restore', items: ['1', '3'] });
        expect(backend.items('pages').map((item) => item.id)).toEqual(['2']);
        const restored = await backend.fetch(
            '/panneau/api/resources/pages/actions/restore',
            json({ selection: { ids: result.undo.items } }, { method: 'POST' }),
        );
        expect(await restored.json()).toMatchObject({ summary: { succeeded: 2 } });
        expect(
            backend
                .items('pages')
                .map((item) => item.id)
                .sort(),
        ).toEqual(['1', '2', '3']);
        // A resource without a trash has no restore, and its delete no undo
        const plain = createBackend();
        const response = await plain.fetch(
            '/panneau/api/resources/pages/actions/delete',
            json({ selection: { ids: ['1'] } }, { method: 'POST' }),
        );
        expect(await response.json()).not.toHaveProperty('undo');
        const missing = await plain.fetch(
            '/panneau/api/resources/pages/actions/restore',
            json({ selection: { ids: ['1'] } }, { method: 'POST' }),
        );
        expect(missing.status).toBe(404);
    });

    it('skips the items in use with in_use, alone or not, and leaves them out of the undo', async () => {
        const definition = createDefinition();
        definition.resources[0]?.actions?.push({
            id: 'delete',
            undoable: true,
            scope: ['item', 'selection'],
        });
        const backend = createMockBackend({
            definition,
            items: {
                pages: [{ title: { fr: 'A' } }, { title: { fr: 'B' } }, { title: { fr: 'C' } }],
            },
            inUse: ({ resource, item }) => resource === 'pages' && item.id === '2',
        });
        const alone = await backend.fetch(
            '/panneau/api/resources/pages/actions/delete',
            json({ selection: { ids: ['2'] } }, { method: 'POST' }),
        );
        expect(alone.status).toBe(200);
        const aloneResult = (await alone.json()) as Record<string, unknown>;
        expect(aloneResult).toMatchObject({
            summary: { succeeded: 0, failed: 0, skipped: 1 },
            results: [{ id: '2', status: 'skipped', reason: 'in_use' }],
        });
        expect(aloneResult).not.toHaveProperty('undo');
        const several = await backend.fetch(
            '/panneau/api/resources/pages/actions/delete',
            json({ selection: { ids: ['1', '2', '3'] } }, { method: 'POST' }),
        );
        expect(await several.json()).toMatchObject({
            summary: { succeeded: 2, failed: 0, skipped: 1 },
            results: [{ id: '2', status: 'skipped', reason: 'in_use' }],
            undo: { action: 'restore', items: ['1', '3'] },
        });
        expect(backend.items('pages').map((item) => item.id)).toEqual(['2']);
    });

    it('offers the items that go with a delete in its dry run, deletes the chosen ones, and puts them back with the undo (decision 0137)', async () => {
        const definition = createDefinition();
        const [pages, , , messages] = definition.resources;
        pages?.actions?.push({
            id: 'delete',
            undoable: true,
            related: true,
            scope: ['item', 'selection'],
        });
        if (messages !== undefined) {
            messages.actions = [
                ...(messages.actions ?? []),
                { id: 'delete', undoable: true, scope: ['item', 'selection'] },
            ];
        }
        const backend = createMockBackend({
            definition,
            items: {
                pages: [{ title: { fr: 'A' } }, { title: { fr: 'B' } }],
                messages: [
                    { id: 'm1', subject: 'About A', page: '1' },
                    { id: 'm2', subject: 'About A too', page: '1' },
                    { id: 'm3', subject: 'About B', page: '2' },
                    { id: 'm4', subject: 'Locked', page: '1', abilities: { delete: false } },
                ],
            },
            deletesWith: {
                pages: [
                    {
                        id: 'messages',
                        resource: 'messages',
                        checked: true,
                        goesWith: (message, page) => message.page === page.id,
                    },
                ],
            },
        });
        const run = (body: unknown, action = 'delete') =>
            backend.fetch(
                `/panneau/api/resources/pages/actions/${action}`,
                json(body, { method: 'POST' }),
            );
        // The dry run lists the messages of the page that the user may delete
        const dryRun = await run({ selection: { ids: ['1'] }, dryRun: true });
        expect(await dryRun.json()).toMatchObject({
            related: [
                {
                    id: 'messages',
                    resource: 'messages',
                    label: 'messages',
                    items: [
                        { id: 'm1', title: 'About A' },
                        { id: 'm2', title: 'About A too' },
                    ],
                    total: 2,
                    checked: true,
                    undoable: true,
                },
            ],
        });
        // Only the chosen ones that go with the page are deleted; the others are left out, and why
        const deleted = await run({
            selection: { ids: ['1'] },
            related: { messages: ['m1', 'm3', 'm4'] },
        });
        const result = (await deleted.json()) as {
            related: unknown;
            undo: { action: string; items: string[]; related: Record<string, string[]> };
        };
        expect(result.related).toEqual([
            {
                id: 'messages',
                resource: 'messages',
                label: 'messages',
                items: [{ id: 'm1', title: 'About A' }],
                total: 1,
                results: [
                    { id: 'm3', status: 'skipped', reason: 'not_found' },
                    { id: 'm4', status: 'skipped', reason: 'forbidden' },
                ],
            },
        ]);
        expect(result.undo).toEqual({
            action: 'restore',
            items: ['1'],
            related: { messages: ['m1'] },
        });
        expect(backend.items('messages').map((item) => item.id)).toEqual(['m2', 'm3', 'm4']);
        // The undo puts them back
        await run(
            { selection: { ids: result.undo.items }, related: result.undo.related },
            'restore',
        );
        expect(
            backend
                .items('messages')
                .map((item) => item.id)
                .sort(),
        ).toEqual(['m1', 'm2', 'm3', 'm4']);
        // Without `related`, a delete deletes the item alone
        await run({ selection: { ids: ['2'] } });
        expect(backend.items('messages').map((item) => item.id)).toContain('m3');
    });

    it('leaves out the items of an exclusive group that go with another item too (decision 0137)', async () => {
        const definition = createDefinition();
        const [pages] = definition.resources;
        pages?.actions?.push({ id: 'delete', related: true, scope: ['item', 'selection'] });
        const backend = createMockBackend({
            definition,
            items: {
                pages: [{ title: { fr: 'A' } }, { title: { fr: 'B' } }],
                messages: [
                    { id: 'm1', subject: 'Only A', pages: ['1'] },
                    { id: 'm2', subject: 'A and B', pages: ['1', '2'] },
                ],
            },
            deletesWith: {
                pages: [
                    {
                        id: 'messages',
                        resource: 'messages',
                        exclusive: true,
                        goesWith: (message, page) =>
                            (message.pages as string[]).includes(String(page.id)),
                    },
                ],
            },
        });
        const dryRun = async (ids: string[]) =>
            (await (
                await backend.fetch(
                    '/panneau/api/resources/pages/actions/delete',
                    json({ selection: { ids }, dryRun: true }, { method: 'POST' }),
                )
            ).json()) as { related?: { items: { id: string }[] }[] };
        expect((await dryRun(['1'])).related?.[0]?.items.map(({ id }) => id)).toEqual(['m1']);
        // With every item it goes with, it is offered
        expect((await dryRun(['1', '2'])).related?.[0]?.items.map(({ id }) => id)).toEqual([
            'm1',
            'm2',
        ]);
    });

    it('answers a dry run of an action with dryRun, without changing anything', async () => {
        const backend = createBackend();
        const before = backend.items('pages').map((item) => item.id);
        const response = await backend.fetch(
            '/panneau/api/resources/pages/actions/publish',
            json({ selection: { query: {} }, dryRun: true }, { method: 'POST' }),
        );
        expect(response.status).toBe(200);
        expect(await response.json()).toMatchObject({
            summary: { succeeded: before.length, failed: 0, skipped: 0 },
        });
        expect(backend.items('pages').map((item) => item.id)).toEqual(before);
        // An action without `dryRun` (the built-in `delete` answers them)
        const unsupported = await backend.fetch(
            '/panneau/api/resources/pages/actions/archive',
            json({ selection: { query: {} }, dryRun: true }, { method: 'POST' }),
        );
        expect(unsupported.status).toBe(400);
        expect(backend.items('pages').map((item) => item.id)).toEqual(before);
    });

    it('stores the upload a file value references, and refuses an unknown one', async () => {
        const backend = createMockBackend({ definition: createExampleDefinition() });
        const signed = (await (
            await backend.fetch(
                '/panneau/api/uploads/sign',
                json(
                    { method: 'PUT', key: 'terms.pdf', contentType: 'application/pdf' },
                    { method: 'POST' },
                ),
            )
        ).json()) as { upload: string };
        await backend.fetch(
            `/panneau/api/uploads/${signed.upload}/complete`,
            json({ name: 'terms.pdf' }, { method: 'POST' }),
        );
        const values = { title: { fr: 'Conditions', en: 'Terms' }, status: 'draft' };

        const created = await backend.fetch(
            '/panneau/api/resources/pages',
            json(
                { ...values, attachment: { upload: signed.upload, mime: 'application/pdf' } },
                { method: 'POST' },
            ),
        );
        expect(created.status).toBe(201);
        expect(
            ((await created.json()) as { data: Record<string, unknown> }).data.attachment,
        ).toEqual({
            name: 'terms.pdf',
            url: `https://storage.test/uploads/${signed.upload}`,
            mime: 'application/pdf',
            size: null,
        });

        const unknown = await backend.fetch(
            '/panneau/api/resources/pages',
            json({ ...values, attachment: { upload: 'upl_unknown' } }, { method: 'POST' }),
        );
        expect(unknown.status).toBe(422);
        expect(await unknown.json()).toMatchObject({
            errors: { attachment: ['This upload does not exist.'] },
        });
    });

    it('makes media from uploads, filters them by type, and references them', async () => {
        const backend = createMockBackend({ definition: createExampleDefinition() });
        const post = async (path: string, body: unknown) =>
            backend.fetch(`/panneau/api${path}`, json(body, { method: 'POST' }));
        const signed = (await (
            await post('/uploads/sign', { method: 'PUT', key: 'portrait.jpg' })
        ).json()) as { upload: string };
        await post(`/uploads/${signed.upload}/complete`, { name: 'portrait.jpg' });

        const created = await post('/resources/media', {
            file: { upload: signed.upload, mime: 'image/jpeg', size: 2048 },
            name: 'Portrait',
            media: { type: 'video' },
        });
        expect(created.status).toBe(201);
        const media = ((await created.json()) as { data: { id: string; media: unknown } }).data;
        expect(media.media).toEqual({
            type: 'image',
            mime: 'image/jpeg',
            size: 2048,
            url: `https://storage.test/uploads/${signed.upload}`,
            thumbnailUrl: `https://storage.test/uploads/${signed.upload}`,
            status: 'ready',
        });

        const images = await backend.fetch('/panneau/api/resources/media?filter[type]=image');
        expect(((await images.json()) as { data: unknown[] }).data).toHaveLength(1);
        const videos = await backend.fetch('/panneau/api/resources/media?filter[type]=video');
        expect(((await videos.json()) as { data: unknown[] }).data).toHaveLength(0);

        const author = await post('/resources/authors', {
            name: 'Ada',
            photo: { id: media.id, transform: { rotate: 90 } },
        });
        expect(((await author.json()) as { data: Record<string, unknown> }).data.photo).toEqual({
            id: media.id,
            label: 'Portrait',
            media: expect.objectContaining({ type: 'image' }),
            transform: { rotate: 90 },
        });
        const unknown = await post('/resources/authors', { name: 'Grace', photo: 'med_unknown' });
        expect(unknown.status).toBe(422);
        expect(await unknown.json()).toMatchObject({
            errors: { photo: ['This media does not exist.'] },
        });
    });

    it('references images, checks the crop rule, and gives the own transform of a media', async () => {
        const definition = createExampleDefinition();
        const library = definition.resources.find((resource) => resource.id === 'media');
        const authors = definition.resources.find((resource) => resource.id === 'authors');
        if (library === undefined || authors === undefined) {
            throw new Error('The example has no media library or no authors.');
        }
        library.fields.push({ name: 'transform', type: 'transform' });
        authors.fields.push({
            name: 'cover',
            type: 'image',
            rules: [{ rule: 'crop', value: { ratios: ['16:9'], required: true } }],
        });
        const backend = createMockBackend({ definition });
        const post = async (path: string, body: unknown) =>
            backend.fetch(`/panneau/api${path}`, json(body, { method: 'POST' }));
        const signed = (await (
            await post('/uploads/sign', { method: 'PUT', key: 'hiker.jpg' })
        ).json()) as { upload: string };
        await post(`/uploads/${signed.upload}/complete`, { name: 'hiker.jpg' });

        // A photo stored sideways, which its library turns upright.
        const created = await post('/resources/media', {
            file: { upload: signed.upload, mime: 'image/jpeg', size: 2048 },
            name: 'Hiker',
            transform: { rotate: 90 },
        });
        const media = ((await created.json()) as { data: { id: string; media: unknown } }).data;
        expect(media.media).toEqual(expect.objectContaining({ transform: { rotate: 90 } }));

        const uncropped = await post('/resources/authors', { name: 'Ada', cover: media.id });
        expect(uncropped.status).toBe(422);
        expect(await uncropped.json()).toMatchObject({
            errors: { cover: ['Crop this image to 16:9.'] },
        });

        const transform = {
            base: 'media',
            baseTransform: { rotate: 90 },
            crop: { x: 0, y: 900, width: 3024, height: 1701 },
        };
        const author = await post('/resources/authors', {
            name: 'Ada',
            cover: { id: media.id, transform },
        });
        expect(author.status).toBe(201);
        const cover = ((await author.json()) as { data: Record<string, unknown> }).data.cover;
        expect(cover).toEqual({
            id: media.id,
            label: 'Hiker',
            media: expect.objectContaining({ transform: { rotate: 90 } }),
            transform,
        });

        // The media's own transform changes: its references give the new one.
        const updated = await backend.fetch(
            `/panneau/api/resources/media/${media.id}`,
            json({ transform: { rotate: 270 } }, { method: 'PATCH' }),
        );
        expect(((await updated.json()) as { data: { media: unknown } }).data.media).toEqual(
            expect.objectContaining({ transform: { rotate: 270 } }),
        );
    });

    it('needs the library of the media of a field that allows several', async () => {
        const definition = createExampleDefinition();
        const library = definition.resources.find((resource) => resource.id === 'media');
        const authors = definition.resources.find((resource) => resource.id === 'authors');
        if (library === undefined || authors === undefined) {
            throw new Error('The example has no media library or no authors.');
        }
        definition.resources.push({ ...library, id: 'documents' });
        authors.fields.push({ name: 'files', type: 'media', multiple: true });
        const backend = createMockBackend({ definition });
        const post = async (path: string, body: unknown) =>
            backend.fetch(`/panneau/api${path}`, json(body, { method: 'POST' }));
        const make = async (resource: string, name: string) => {
            const signed = (await (
                await post('/uploads/sign', { method: 'PUT', key: `${name}.pdf` })
            ).json()) as { upload: string };
            await post(`/uploads/${signed.upload}/complete`, { name: `${name}.pdf` });
            const created = await post(`/resources/${resource}`, {
                file: { upload: signed.upload, mime: 'application/pdf', size: 1024 },
                name,
            });
            return ((await created.json()) as { data: { id: string } }).data.id;
        };
        const image = await make('media', 'Poster');
        const document = await make('documents', 'Contract');

        const author = await post('/resources/authors', {
            name: 'Ada',
            files: [
                { id: image, resource: 'media' },
                { id: document, resource: 'documents' },
            ],
        });
        expect(author.status).toBe(201);
        expect(((await author.json()) as { data: Record<string, unknown> }).data.files).toEqual([
            expect.objectContaining({ id: image, resource: 'media', label: 'Poster' }),
            expect.objectContaining({ id: document, resource: 'documents', label: 'Contract' }),
        ]);

        // Ids are unique only within their library: an id alone is ambiguous.
        const unnamed = await post('/resources/authors', { name: 'Grace', files: [image] });
        expect(unnamed.status).toBe(422);
        expect(await unnamed.json()).toMatchObject({
            errors: { 'files.0': ['This field allows several libraries: name the library.'] },
        });
        const elsewhere = await post('/resources/authors', {
            name: 'Grace',
            files: [{ id: image, resource: 'documents' }],
        });
        expect(await elsewhere.json()).toMatchObject({
            errors: { 'files.0': ['This media does not exist.'] },
        });
    });

    it('returns a preview URL of an item with the posted values', async () => {
        const backend = createBackend();
        const [first] = backend.items('pages');
        const response = await backend.fetch(
            `/panneau/api/resources/pages/${first?.id ?? ''}/preview`,
            json({ title: { fr: 'Accueil <modifié>' } }, { method: 'POST' }),
        );
        expect(response.status).toBe(200);
        const { url, expiresAt } = (await response.json()) as { url: string; expiresAt: string };
        expect(url.startsWith('data:text/html')).toBe(true);
        expect(decodeURIComponent(url)).toContain('Accueil &#60;modifié&#62;');
        expect(Number.isNaN(Date.parse(expiresAt))).toBe(false);

        const custom = createMockBackend({
            definition: createDefinition(),
            items: { pages: [{ id: '1', title: { fr: 'Accueil' } }] },
            previewUrl: ({ resource, item }) => `https://example.com/${resource}/${item.id}`,
        });
        const answer = await custom.fetch(
            '/panneau/api/resources/pages/1/preview',
            json({}, { method: 'POST' }),
        );
        expect(await answer.json()).toMatchObject({ url: 'https://example.com/pages/1' });
        expect(
            (await custom.fetch('/panneau/api/resources/pages/2/preview', { method: 'POST' }))
                .status,
        ).toBe(404);
    });

    it('searches the resources with a list search, from 2 characters', async () => {
        const backend = createBackend();
        const search = async (query: string) => {
            const response = await backend.fetch(`/panneau/api/search?${query}`);
            return {
                status: response.status,
                body: (await response.json()) as {
                    data: { resource: string; items: { title: unknown }[]; total: number }[];
                    errors?: Record<string, string[]>;
                },
            };
        };
        const { body } = await search('q=acc');
        expect(body.data.map(({ resource, total }) => [resource, total])).toEqual([['pages', 1]]);
        expect(body.data[0]?.items[0]?.title).toEqual({ fr: 'Accueil' });

        // "Accueil" and "Contact"
        const limited = await search('q=ac&limit=1&resources=pages');
        expect(limited.status).toBe(200);
        expect(limited.body.data.map(({ items, total }) => [items.length, total])).toEqual([
            [1, 2],
        ]);
    });

    it('refuses an invalid search with a 422 problem', async () => {
        const backend = createBackend();
        const errors = async (query: string) => {
            const response = await backend.fetch(`/panneau/api/search?${query}`);
            expect(response.status).toBe(422);
            expect(response.headers.get('Content-Type')).toBe('application/problem+json');
            return Object.keys(((await response.json()) as { errors: object }).errors);
        };
        expect(await errors('q=a')).toEqual(['q']);
        expect(await errors('q=acc&limit=0')).toEqual(['limit']);
        expect(await errors('q=acc&limit=21')).toEqual(['limit']);
        expect(await errors('q=acc&resources=unknown')).toEqual(['resources']);
    });

    it('checks a slug per locale, and suggests a free one', async () => {
        const backend = createMockBackend({
            definition: createExampleDefinition(),
            items: {
                pages: [
                    { id: '1', title: { fr: 'Été' }, slug: { fr: 'ete', en: 'summer' } },
                    { id: '2', title: { fr: 'Été 2' }, slug: { fr: 'ete-2' } },
                ],
            },
        });
        const check = async (body: unknown, field = 'slug') =>
            backend.fetch(
                `/panneau/api/resources/pages/fields/${field}/check`,
                json(body, { method: 'POST' }),
            );

        expect(await (await check({ value: 'ete', locale: 'fr', id: null })).json()).toEqual({
            available: false,
            suggestion: 'ete-3',
            prefix: 'https://example.com/',
            url: 'https://example.com/ete',
        });
        // The item's own slug, and another locale
        expect(await (await check({ value: 'ete', locale: 'fr', id: '1' })).json()).toMatchObject({
            available: true,
            suggestion: null,
        });
        expect(await (await check({ value: 'ete', locale: 'en', id: null })).json()).toMatchObject({
            available: true,
        });
        expect((await check({ value: 'x' }, 'title')).status).toBe(404);
        expect((await check({ locale: 'fr' })).status).toBe(422);
    });

    it('checks the providers of an embed with the portable rules', async () => {
        const definition = createDefinition();
        const authors = definition.resources.find((resource) => resource.id === 'authors');
        authors?.fields.push({
            name: 'video',
            type: 'embed',
            rules: [{ rule: 'providers', value: ['YouTube', 'Vimeo'] }],
        });
        const backend = createMockBackend({ definition });
        const create = (video: unknown) =>
            backend.fetch(
                '/panneau/api/resources/authors',
                json({ name: 'Ada', video }, { method: 'POST' }),
            );
        const refused = await create({ url: 'https://open.spotify.com/1', provider: 'Spotify' });
        expect(refused.status).toBe(422);
        expect(await refused.json()).toMatchObject({
            errors: { video: ['This embed must come from YouTube or Vimeo.'] },
        });
        expect((await create({ url: 'https://vimeo.com/1', provider: 'vimeo' })).status).toBe(201);
    });

    it('resolves embeds, and refuses URLs it can not embed', async () => {
        const backend = createBackend();
        const embed = async (url: string) =>
            backend.fetch(`/panneau/api/embeds?url=${encodeURIComponent(url)}`);
        const video = await embed('https://www.youtube.com/watch?v=abc');
        expect(await video.json()).toMatchObject({
            data: {
                url: 'https://www.youtube.com/watch?v=abc',
                type: 'video',
                provider: 'YouTube',
            },
        });
        expect(await (await embed('https://example.com/a')).json()).toMatchObject({
            data: { type: 'link', title: 'example.com' },
        });
        expect((await embed('not a url')).status).toBe(422);
    });

    it('reads the abilities of resources, items and fields (decision 0046)', async () => {
        const definition = createDefinition();
        const [pages, authors] = definition.resources;
        if (pages === undefined || authors === undefined) {
            throw new Error('No resources.');
        }
        pages.fields.push(
            { name: 'notes', type: 'textarea', abilities: { view: false } },
            { name: 'code', type: 'text', abilities: { update: false } },
        );
        authors.abilities = { viewAny: false, create: false };
        const backend = createMockBackend({
            definition,
            items: {
                pages: [
                    { title: { fr: 'Accueil' }, notes: 'Internal', code: 'a' },
                    {
                        title: { fr: 'Contact' },
                        abilities: { view: false, update: false, delete: false },
                    },
                ],
                authors: [{ id: 'ada', name: 'Ada' }],
            },
        });
        const api = (path: string, init?: RequestInit) =>
            backend.fetch(`/panneau/api/resources/${path}`, init);

        expect((await api('authors')).status).toBe(403);
        expect((await api('authors', json({ name: 'Grace' }, { method: 'POST' }))).status).toBe(
            403,
        );
        // Items leave out the values of hidden fields
        const list = (await (await api('pages')).json()) as { data: Record<string, unknown>[] };
        expect(list.data[0]).not.toHaveProperty('notes');
        expect(list.data[0]).toMatchObject({ code: 'a' });
        // Values of fields the user can't see or update are ignored
        const updated = await api(
            'pages/1',
            json({ status: 'draft', notes: 'Changed', code: 'b' }, { method: 'PATCH' }),
        );
        expect(updated.status).toBe(200);
        expect(backend.items('pages')[0]).toMatchObject({
            status: 'draft',
            notes: 'Internal',
            code: 'a',
        });
        // An item without `view`, `update` or `delete`
        expect((await api('pages/2')).status).toBe(403);
        expect((await api('pages/2', json({}, { method: 'PATCH' }))).status).toBe(403);
        expect((await api('pages/2', { method: 'DELETE' })).status).toBe(403);
    });

    it('ignores the values of the fields that forms leave out (decision 0071)', async () => {
        const definition = createDefinition();
        definition.resources[0]?.fields.push({ name: 'url', type: 'text', notInForm: true });
        const backend = createMockBackend({
            definition,
            items: { pages: [{ title: { fr: 'Accueil' }, url: '/accueil' }] },
        });
        const updated = await backend.fetch(
            '/panneau/api/resources/pages/1',
            json({ status: 'draft', url: '/autre' }, { method: 'PATCH' }),
        );
        expect(updated.status).toBe(200);
        expect(backend.items('pages')[0]).toMatchObject({ status: 'draft', url: '/accueil' });
        const created = await backend.fetch(
            '/panneau/api/resources/pages',
            json(
                { title: { fr: 'Contact', en: 'Contact' }, status: 'draft', url: '/contact' },
                { method: 'POST' },
            ),
        );
        expect(created.status).toBe(201);
        expect(backend.items('pages')[1]).not.toHaveProperty('url');
    });

    it('answers unknown routes with a 404 problem', async () => {
        const response = await createBackend().fetch('/panneau/api/resources/unknown');
        expect(response.status).toBe(404);
        expect(response.headers.get('Content-Type')).toBe('application/problem+json');
    });
});

describe('the auth of the mock backend', () => {
    function createAuthBackend(onMail: (mail: MockMail) => void = () => undefined) {
        const definition = createDefinition();
        definition.auth = { mode: 'panneau', passwordReset: true, emailVerification: true };
        return createMockBackend({
            definition,
            auth: {
                users: [
                    { email: 'ada@example.com', password: 'secret', name: 'Ada' },
                    { email: 'eve@example.com', password: 'secret', emailVerified: false },
                ],
                loggedIn: null,
                onMail,
            },
        });
    }

    it('refuses guests, and logs in and out', async () => {
        const backend = createAuthBackend();
        const api = (path: string, init?: RequestInit) =>
            backend.fetch(`/panneau/api/${path}`, init);

        expect((await api('definition')).status).toBe(401);
        expect((await api('auth/session')).status).toBe(401);
        const wrong = await api(
            'auth/login',
            json({ email: 'ada@example.com', password: 'wrong' }, { method: 'POST' }),
        );
        expect(wrong.status).toBe(422);

        const login = await api(
            'auth/login',
            json({ email: 'ada@example.com', password: 'secret' }, { method: 'POST' }),
        );
        expect(await login.json()).toEqual({
            user: { id: '1', name: 'Ada', email: 'ada@example.com', abilities: {} },
        });
        const definition = (await (await api('definition')).json()) as { user: { id: string } };
        expect(definition.user.id).toBe('1');

        expect((await api('auth/logout', { method: 'POST' })).status).toBe(204);
        expect((await api('definition')).status).toBe(401);
    });

    it('resets a password through the link of its email', async () => {
        const mails: MockMail[] = [];
        const backend = createAuthBackend((mail) => mails.push(mail));
        const post = (path: string, body: unknown) =>
            backend.fetch(`/panneau/api/${path}`, json(body, { method: 'POST' }));

        expect((await post('auth/password/forgot', { email: 'nobody@example.com' })).status).toBe(
            204,
        );
        expect(mails).toEqual([]);
        expect((await post('auth/password/forgot', { email: 'not an email' })).status).toBe(422);
        expect((await post('auth/password/forgot', { email: 'ada@example.com' })).status).toBe(204);
        const [mail] = mails;
        expect(mail).toMatchObject({ kind: 'password-reset', to: 'ada@example.com' });
        expect(mail?.path).toBe(
            `auth/reset-password?token=${mail?.token ?? ''}&email=ada%40example.com`,
        );

        const reset = { token: mail?.token, email: 'ada@example.com', password: 'new password' };
        expect((await post('auth/password/reset', { ...reset, token: 'wrong' })).status).toBe(422);
        expect((await post('auth/password/reset', { ...reset, password: 'short' })).status).toBe(
            422,
        );
        expect((await post('auth/password/reset', reset)).status).toBe(204);
        // The token is used, and the reset doesn't log in
        expect((await post('auth/password/reset', reset)).status).toBe(422);
        expect((await backend.fetch('/panneau/api/definition')).status).toBe(401);
        const login = await post('auth/login', {
            email: 'ada@example.com',
            password: 'new password',
        });
        expect(login.status).toBe(200);
    });

    it('lets an invited user choose their password through the link of the invitation', async () => {
        const mails: MockMail[] = [];
        const definition = createDefinition();
        definition.auth = { mode: 'panneau', invitations: true };
        const backend = createMockBackend({
            definition,
            auth: {
                users: [
                    { email: 'ada@example.com', password: 'secret' },
                    { email: 'grace@example.com', password: 'unusable', invited: true },
                ],
                loggedIn: null,
                onMail: (mail) => mails.push(mail),
            },
        });
        const post = (path: string, body: unknown) =>
            backend.fetch(`/panneau/api/${path}`, json(body, { method: 'POST' }));

        const [mail] = mails;
        expect(mails).toHaveLength(1);
        expect(mail).toMatchObject({ kind: 'invitation', to: 'grace@example.com' });
        expect(mail?.path).toBe(
            `auth/invitation?token=${mail?.token ?? ''}&email=grace%40example.com`,
        );
        // No usable password before the invitation is accepted
        expect(
            (await post('auth/login', { email: 'grace@example.com', password: 'unusable' })).status,
        ).toBe(422);

        const accept = { token: mail?.token, email: 'grace@example.com', password: 'new password' };
        const wrong = await post('auth/invitation', { ...accept, token: 'wrong' });
        expect(wrong.status).toBe(422);
        expect(Object.keys(((await wrong.json()) as { errors: object }).errors)).toEqual(['email']);
        expect(
            (await post('auth/invitation', { ...accept, email: 'ada@example.com' })).status,
        ).toBe(422);
        const short = await post('auth/invitation', { ...accept, password: 'short' });
        expect(Object.keys(((await short.json()) as { errors: object }).errors)).toEqual([
            'password',
        ]);
        // Accepted: the user is logged in, and the link is used
        expect((await post('auth/invitation', accept)).status).toBe(204);
        expect((await backend.fetch('/panneau/api/auth/session')).status).toBe(200);
        expect((await post('auth/invitation', accept)).status).toBe(422);
    });

    it('has no invitations without auth.invitations', async () => {
        const mails: MockMail[] = [];
        const definition = createDefinition();
        definition.auth = { mode: 'panneau' };
        const backend = createMockBackend({
            definition,
            auth: {
                users: [{ email: 'grace@example.com', password: 'x', invited: true }],
                loggedIn: null,
                onMail: (mail) => mails.push(mail),
            },
        });
        expect(mails).toEqual([]);
        const answer = await backend.fetch(
            '/panneau/api/auth/invitation',
            json(
                { token: 't', email: 'grace@example.com', password: 'new password' },
                { method: 'POST' },
            ),
        );
        expect(answer.status).toBe(404);
    });

    it('refuses users whose address is not verified until they verify it', async () => {
        const mails: MockMail[] = [];
        const backend = createAuthBackend((mail) => mails.push(mail));
        const post = (path: string, body?: unknown) =>
            backend.fetch(`/panneau/api/${path}`, json(body ?? {}, { method: 'POST' }));

        expect((await post('auth/email/verification')).status).toBe(401);
        await post('auth/login', { email: 'eve@example.com', password: 'secret' });
        const refused = await backend.fetch('/panneau/api/definition');
        expect(refused.status).toBe(403);
        expect(await refused.json()).toMatchObject({ type: EMAIL_UNVERIFIED_PROBLEM_TYPE });

        expect((await post('auth/email/verification')).status).toBe(204);
        const [mail] = mails;
        expect(mail).toMatchObject({ kind: 'email-verification', to: 'eve@example.com' });
        expect(mail?.path).toBe(`auth/verify-email?token=${mail?.token ?? ''}`);

        expect((await post('auth/email/verify', { token: 'wrong' })).status).toBe(422);
        expect((await post('auth/email/verify', { token: mail?.token })).status).toBe(204);
        expect((await backend.fetch('/panneau/api/definition')).status).toBe(200);
    });
});

describe('two-factor authentication in the mock backend', () => {
    function createTwoFactorBackend(users: MockUser[]) {
        const definition = createDefinition();
        definition.auth = { mode: 'panneau', twoFactor: true };
        return createMockBackend({ definition, auth: { users, loggedIn: null } });
    }
    const post = (backend: ReturnType<typeof createMockBackend>, path: string, body?: unknown) =>
        backend.fetch(`/panneau/api/${path}`, json(body ?? {}, { method: 'POST' }));

    it('asks for a code or a recovery code after the password', async () => {
        const backend = createTwoFactorBackend([
            {
                email: 'ada@example.com',
                password: 'secret',
                twoFactor: true,
                recoveryCodes: ['r1'],
            },
        ]);
        const credentials = { email: 'ada@example.com', password: 'secret' };

        expect((await post(backend, 'auth/two-factor/challenge', { code: '123456' })).status).toBe(
            422,
        );
        const login = await post(backend, 'auth/login', credentials);
        expect(login.status).toBe(202);
        expect(await login.json()).toEqual({ twoFactor: true });
        expect((await backend.fetch('/panneau/api/definition')).status).toBe(401);
        expect((await post(backend, 'auth/two-factor/challenge', { code: '000000' })).status).toBe(
            422,
        );
        expect((await post(backend, 'auth/two-factor/challenge', { code: '123456' })).status).toBe(
            200,
        );
        expect((await backend.fetch('/panneau/api/definition')).status).toBe(200);

        await post(backend, 'auth/logout');
        await post(backend, 'auth/login', credentials);
        const recovery = { recoveryCode: 'r1' };
        expect((await post(backend, 'auth/two-factor/challenge', recovery)).status).toBe(200);
        await post(backend, 'auth/logout');
        await post(backend, 'auth/login', credentials);
        // A recovery code logs in once
        expect((await post(backend, 'auth/two-factor/challenge', recovery)).status).toBe(422);
    });

    it('sets it up, and refuses a user who must have it until then', async () => {
        const backend = createTwoFactorBackend([
            { email: 'ada@example.com', password: 'secret', twoFactorRequired: true },
        ]);
        const account = (init?: RequestInit, path = '') =>
            backend.fetch(`/panneau/api/account/two-factor${path}`, init);

        expect((await account()).status).toBe(401);
        await post(backend, 'auth/login', { email: 'ada@example.com', password: 'secret' });
        const refused = await backend.fetch('/panneau/api/definition');
        expect(refused.status).toBe(403);
        expect(await refused.json()).toMatchObject({ type: TWO_FACTOR_REQUIRED_PROBLEM_TYPE });
        expect(await (await account()).json()).toEqual({ status: 'disabled', required: true });

        expect((await account(undefined, '/recovery-codes')).status).toBe(404);
        expect((await post(backend, 'account/two-factor/recovery-codes')).status).toBe(409);
        const setup = await post(backend, 'account/two-factor');
        expect(await setup.json()).toMatchObject({ secret: expect.any(String) });
        expect(await (await account()).json()).toMatchObject({ status: 'pending' });
        expect((await post(backend, 'account/two-factor/confirm', { code: '1' })).status).toBe(422);
        const confirmed = await post(backend, 'account/two-factor/confirm', { code: '123456' });
        const { recoveryCodes } = (await confirmed.json()) as { recoveryCodes: string[] };
        expect(recoveryCodes).toHaveLength(8);
        expect((await backend.fetch('/panneau/api/definition')).status).toBe(200);
        // Required: it can't be turned off
        expect((await account({ method: 'DELETE' })).status).toBe(409);
    });

    it('confirms the password of the user', async () => {
        const backend = createTwoFactorBackend([{ email: 'ada@example.com', password: 'secret' }]);

        expect((await post(backend, 'auth/password/confirm', { password: 'secret' })).status).toBe(
            401,
        );
        await post(backend, 'auth/login', { email: 'ada@example.com', password: 'secret' });
        expect((await post(backend, 'auth/password/confirm', { password: 'wrong' })).status).toBe(
            422,
        );
        expect((await post(backend, 'auth/password/confirm', { password: 'secret' })).status).toBe(
            204,
        );
    });
});

describe('the account in the mock backend', () => {
    it('saves the name and the email, and changes the password', async () => {
        const mails: MockMail[] = [];
        const definition = createDefinition();
        definition.auth = { mode: 'panneau', account: true, emailVerification: true };
        const backend = createMockBackend({
            definition,
            auth: {
                users: [
                    { email: 'ada@example.com', password: 'secret', name: 'Ada' },
                    { email: 'eve@example.com', password: 'secret' },
                ],
                onMail: (mail) => mails.push(mail),
            },
        });
        const api = (path: string, init?: RequestInit) =>
            backend.fetch(`/panneau/api/${path}`, init);

        expect(await (await api('account')).json()).toMatchObject({
            data: { name: 'Ada', email: 'ada@example.com' },
        });
        const taken = await api(
            'account',
            json({ name: 'Ada', email: 'eve@example.com' }, { method: 'PATCH' }),
        );
        expect(taken.status).toBe(422);
        const saved = await api(
            'account',
            json({ name: 'Ada L.', email: 'ada@example.org' }, { method: 'PATCH' }),
        );
        expect(await saved.json()).toMatchObject({
            data: { name: 'Ada L.', email: 'ada@example.org' },
        });
        // A new address is verified again
        expect(mails).toMatchObject([{ kind: 'email-verification', to: 'ada@example.org' }]);
        expect((await api('definition')).status).toBe(403);
        expect((await api('account')).status).toBe(403);
        await api('auth/email/verify', json({ token: mails[0]?.token }, { method: 'POST' }));

        const change = (body: unknown) => api('account/password', json(body, { method: 'PUT' }));
        expect((await change({ currentPassword: 'wrong', password: 'new password' })).status).toBe(
            422,
        );
        expect((await change({ currentPassword: 'secret', password: 'new password' })).status).toBe(
            204,
        );
    });
});

describe('passkeys in the mock backend', () => {
    it('adds a passkey, logs in with it, and removes it', async () => {
        const definition = createDefinition();
        definition.auth = { mode: 'panneau', account: true, passkeys: true };
        const backend = createMockBackend({
            definition,
            auth: { users: [{ email: 'ada@example.com', password: 'secret' }] },
        });
        const api = (path: string, init?: RequestInit) =>
            backend.fetch(`/panneau/api/${path}`, init);
        const post = (path: string, body?: unknown) =>
            api(path, json(body ?? {}, { method: 'POST' }));

        const creation = (await (await post('account/passkeys/options')).json()) as {
            options: { challenge: string; user: { id: string } };
        };
        expect(creation.options.user.id).toBe('MQ');
        expect((await post('account/passkeys', { name: 'Laptop' })).status).toBe(422);
        const added = await post('account/passkeys', {
            name: 'Laptop',
            credential: { id: 'cred-1', type: 'public-key', response: {} },
        });
        expect(added.status).toBe(201);
        expect(await (await api('account/passkeys')).json()).toMatchObject({
            data: [{ id: '1', name: 'Laptop', lastUsedAt: null }],
        });

        await post('auth/logout');
        const request = (await (await post('auth/passkeys/options')).json()) as {
            options: { challenge: string };
        };
        expect(request.options.challenge).toEqual(expect.any(String));
        expect((await post('auth/passkeys/login', { credential: { id: 'other' } })).status).toBe(
            422,
        );
        expect((await post('auth/passkeys/login', { credential: { id: 'cred-1' } })).status).toBe(
            200,
        );
        expect((await api('account/passkeys/1', { method: 'DELETE' })).status).toBe(204);
        expect(await (await api('account/passkeys')).json()).toEqual({ data: [] });
    });
});

describe('connections in the mock backend', () => {
    function createConnectionsBackend(tokens?: boolean) {
        const definition = createDefinition();
        definition.auth = { mode: 'panneau' };
        definition.agents = {
            mcp: { url: '/panneau/mcp', ...(tokens !== undefined ? { tokens } : {}) },
        };
        const backend = createMockBackend({
            definition,
            auth: {
                users: [
                    {
                        email: 'ada@example.com',
                        password: 'secret',
                        connections: [{ name: 'Claude', type: 'client', write: true }],
                    },
                ],
            },
        });
        const api = (path: string, init?: RequestInit) =>
            backend.fetch(`/panneau/api/account/connections${path}`, init);
        return { api, post: (body: unknown) => api('/tokens', json(body, { method: 'POST' })) };
    }

    it('lists, makes and revokes the connections of the user', async () => {
        const { api, post } = createConnectionsBackend(true);
        expect(ConnectionsResponseSchema.parse(await (await api('')).json()).data).toMatchObject([
            { id: 'client:1', type: 'client', name: 'Claude', write: true, lastUsedAt: null },
        ]);

        expect((await post({})).status).toBe(422);
        expect((await post({ name: 'Laptop', write: 'yes' })).status).toBe(422);
        const made = await post({ name: 'Laptop', write: true });
        expect(made.status).toBe(201);
        const { token, connection } = ConnectionTokenResponseSchema.parse(await made.json());
        expect(token).not.toBe('');
        expect(connection).toMatchObject({ type: 'token', name: 'Laptop', write: true });

        const listed = ConnectionsResponseSchema.parse(await (await api('')).json());
        expect(listed.data.map(({ id }) => id)).toEqual([connection.id, 'client:1']);

        expect((await api('/client:1', { method: 'DELETE' })).status).toBe(204);
        expect((await api('/client:1', { method: 'DELETE' })).status).toBe(404);
        expect(ConnectionsResponseSchema.parse(await (await api('')).json()).data).toHaveLength(1);
    });

    it("refuses a token when the account can't make one", async () => {
        for (const tokens of [false, undefined]) {
            const { post } = createConnectionsBackend(tokens);
            const refused = await post({ name: 'Laptop' });
            expect(refused.status).toBe(409);
            expect(await refused.json()).toMatchObject({ status: 409, detail: expect.any(String) });
        }
    });

    it('has no connections without agents.mcp', async () => {
        const definition = createDefinition();
        definition.auth = { mode: 'panneau', account: true };
        const backend = createMockBackend({
            definition,
            auth: { users: [{ email: 'ada@example.com', password: 'secret' }] },
        });
        expect((await backend.fetch('/panneau/api/account/connections')).status).toBe(404);
    });
});

describe('OAuth providers in the mock backend', () => {
    it('logs in at once, and goes to next', async () => {
        const definition = createDefinition();
        definition.auth = {
            mode: 'panneau',
            providers: [
                {
                    id: 'google',
                    label: 'Google',
                    url: '/panneau/api/auth/providers/google/redirect',
                },
                {
                    id: 'github',
                    label: 'GitHub',
                    url: '/panneau/api/auth/providers/github/redirect',
                },
            ],
        };
        const backend = createMockBackend({
            definition,
            auth: {
                users: [{ email: 'ada@example.com', password: 'secret' }],
                loggedIn: null,
                providerUsers: { google: 'ada@example.com' },
            },
        });
        const redirect = (path: string) =>
            backend.fetch(`/panneau/api/auth/providers/${path}`, { redirect: 'manual' });

        const refused = await redirect('github/redirect');
        expect(refused.status).toBe(302);
        expect(refused.headers.get('Location')).toBe('/?authError=access');
        expect((await backend.fetch('/panneau/api/definition')).status).toBe(401);

        const google = await redirect('google/redirect?next=%2Fpanneau%2Fresources%2Fpages');
        expect(google.headers.get('Location')).toBe('/panneau/resources/pages');
        expect((await backend.fetch('/panneau/api/definition')).status).toBe(200);
        expect((await redirect('unknown/redirect')).status).toBe(404);
    });
});

describe('createExampleDefinition', () => {
    it('is a valid definition', async () => {
        const { validateDefinition } = await import('../validate');
        const { createExampleDefinition } = await import('.');
        expect(validateDefinition(createExampleDefinition()).success).toBe(true);
    });
});

describe('the resource types of the mock backend (decision 0077)', () => {
    function createTypedBackend() {
        const definition = createDefinition();
        definition.resources.push({
            id: 'posts',
            label: { singular: 'post', plural: 'posts' },
            fields: [
                { name: 'title', type: 'text', rules: [{ rule: 'required' }] },
                { name: 'type', type: 'select', notInForm: true },
            ],
            types: [
                { id: 'home', label: 'Home', fields: [], abilities: { create: false } },
                {
                    id: 'event',
                    label: 'Event',
                    fields: [
                        { name: 'venue', type: 'text', rules: [{ rule: 'required' }] },
                        { name: 'code', type: 'slug', from: 'title', check: true },
                    ],
                },
            ],
        });
        return createMockBackend({
            definition,
            items: { posts: [{ id: 'home', title: 'Home', type: 'home' }] },
        });
    }

    it('needs the type of a new item, among those that can be created', async () => {
        const backend = createTypedBackend();
        const create = (body: Record<string, unknown>) =>
            backend.fetch('/panneau/api/resources/posts', json(body, { method: 'POST' }));

        const untyped = await create({ title: 'Untyped' });
        expect(untyped.status).toBe(422);
        expect(await untyped.json()).toMatchObject({
            errors: { type: ['The type is not a type of this resource.'] },
        });
        expect((await create({ title: 'Other', type: 'other' })).status).toBe(422);
        // The home page is a singleton
        expect((await create({ title: 'Home 2', type: 'home' })).status).toBe(403);

        // The fields of the type are checked
        const invalid = await create({ title: 'Concert', type: 'event' });
        expect(invalid.status).toBe(422);
        expect(await invalid.json()).toMatchObject({
            errors: { venue: ['This field is required.'] },
        });

        const created = await create({ title: 'Concert', type: 'event', venue: 'Hall' });
        expect(created.status).toBe(201);
        expect(await created.json()).toMatchObject({
            data: { title: 'Concert', type: 'event', venue: 'Hall' },
        });
    });

    it('updates an item with the fields of its type, and keeps its type', async () => {
        const backend = createTypedBackend();
        const created = await backend.fetch(
            '/panneau/api/resources/posts',
            json({ title: 'Concert', type: 'event', venue: 'Hall' }, { method: 'POST' }),
        );
        const { data } = (await created.json()) as { data: { id: string } };

        const invalid = await backend.fetch(
            `/panneau/api/resources/posts/${data.id}`,
            json({ venue: '' }, { method: 'PATCH' }),
        );
        expect(invalid.status).toBe(422);

        const updated = await backend.fetch(
            `/panneau/api/resources/posts/${data.id}`,
            json({ venue: 'Park', type: 'home' }, { method: 'PATCH' }),
        );
        expect(updated.status).toBe(200);
        expect(await updated.json()).toMatchObject({
            data: { title: 'Concert', type: 'event', venue: 'Park' },
        });
        // The home page can still be edited
        const home = await backend.fetch(
            '/panneau/api/resources/posts/home',
            json({ title: 'Welcome' }, { method: 'PATCH' }),
        );
        expect(home.status).toBe(200);
    });

    it('checks the fields of the types', async () => {
        const response = await createTypedBackend().fetch(
            '/panneau/api/resources/posts/fields/code/check',
            json({ value: 'concert' }, { method: 'POST' }),
        );
        expect(response.status).toBe(200);
    });
});
