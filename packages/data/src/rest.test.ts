// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { BASE_URL, createBackend, createStubFetch, jsonResponse } from './__fixtures__/backend';
import {
    ApiError,
    ConflictError,
    ForbiddenError,
    InvalidResponseError,
    NetworkError,
    NotFoundError,
    PasswordConfirmationError,
    RateLimitedError,
    UnauthorizedError,
    ValidationError,
} from './errors';
import { createRestAdapter } from './rest';

function setup() {
    const backend = createBackend();
    const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch: backend.fetch });
    return { backend, adapter };
}

describe('createRestAdapter', () => {
    it('loads the definition and applies its defaults', async () => {
        const { adapter } = setup();
        const definition = await adapter.getDefinition();
        expect(definition.name).toBe('Test site');
        expect(definition.resources[0]?.actions?.[0]?.kind).toBe('server');
    });

    it('rejects with a NetworkError when the request gets no answer', async () => {
        const failure = new TypeError('Failed to fetch');
        const adapter = createRestAdapter({
            baseUrl: BASE_URL,
            fetch: () => Promise.reject(failure),
        });
        const error = await adapter.getDefinition().catch((caught: unknown) => caught);
        expect(error).toBeInstanceOf(NetworkError);
        expect((error as NetworkError).cause).toBe(failure);
    });

    it('keeps the AbortError of an aborted request', async () => {
        const controller = new AbortController();
        const adapter = createRestAdapter({
            baseUrl: BASE_URL,
            fetch: (_input, init) =>
                new Promise((_resolve, reject) => {
                    init?.signal?.addEventListener('abort', () =>
                        reject(new DOMException('Aborted', 'AbortError')),
                    );
                }),
        });
        const request = adapter.getDefinition({ signal: controller.signal });
        controller.abort();
        const error = await request.catch((caught: unknown) => caught);
        expect(error).not.toBeInstanceOf(NetworkError);
        expect((error as Error).name).toBe('AbortError');
    });

    it('sends the values of the context with every request, keeping its headers', async () => {
        const { fetch, requests } = createStubFetch(() =>
            jsonResponse(200, { data: [{ value: '12', label: 'Summer' }] }),
        );
        const adapter = createRestAdapter({
            baseUrl: BASE_URL,
            fetch,
            headers: { Authorization: 'Bearer token' },
        });
        const scoped = adapter.withContext?.({ client: '4', contest: '12' });
        const choices = await scoped?.getContextOptions?.('round', { q: 'fin' });
        expect(choices).toEqual([{ value: '12', label: 'Summer' }]);
        const [request] = requests;
        expect(new URL(request?.url ?? '').pathname).toBe('/panneau/api/context/round/options');
        expect(new URL(request?.url ?? '').searchParams.get('q')).toBe('fin');
        expect(request?.headers.get('Panneau-Context')).toBe('client=4&contest=12');
        expect(request?.headers.get('Authorization')).toBe('Bearer token');

        // Without values, no header: the adapter is as it was
        await adapter.withContext?.({}).getContextOptions?.('client');
        expect(requests[1]?.headers.has('Panneau-Context')).toBe(false);
    });

    it('rejects an invalid definition', async () => {
        const { fetch } = createStubFetch(() => jsonResponse(200, { protocol: 2 }));
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });
        const error = await adapter.getDefinition().catch((caught: unknown) => caught);
        expect(error).toBeInstanceOf(InvalidResponseError);
        expect((error as InvalidResponseError).issues.map((issue) => issue.path)).toContain(
            'protocol',
        );
    });

    it('lists items with the query string format of the protocol', async () => {
        const { adapter, backend } = setup();
        const page = await adapter.list('pages', {
            filter: { status: ['draft'] },
            sort: ['-title'],
            perPage: 1,
            page: 2,
        });
        expect(page.data.map((item) => item.id)).toEqual(['2']);
        expect(page.meta).toEqual({ page: 2, perPage: 1, total: 2, lastPage: 2 });
        const url = new URL(backend.requests[0]?.url ?? '');
        expect(url.pathname).toBe('/panneau/api/resources/pages');
        expect(url.searchParams.get('sort')).toBe('-title');
        expect(url.searchParams.getAll('filter[status][]')).toEqual(['draft']);
    });

    it('gets, creates, updates and deletes items', async () => {
        const { adapter } = setup();
        expect(await adapter.get('pages', '1')).toMatchObject({ id: '1', version: '1' });

        const created = await adapter.create('pages', {
            title: { en: 'New', fr: 'Nouvelle' },
            status: 'draft',
        });
        expect(created).toMatchObject({ id: '4', version: '1', status: 'draft' });

        const updated = await adapter.update(
            'pages',
            created.id,
            { status: 'published' },
            { version: created.version },
        );
        expect(updated).toMatchObject({ id: '4', version: '2', status: 'published' });

        await adapter.delete('pages', created.id);
        await expect(adapter.get('pages', created.id)).rejects.toBeInstanceOf(NotFoundError);
    });

    it('duplicates an item, and gives the copy', async () => {
        const { adapter } = setup();
        const copy = await adapter.duplicate?.('pages', '1');
        expect(copy).toMatchObject({ id: '4', version: '1' });
        expect(await adapter.get('pages', '4')).toMatchObject({ id: '4' });
    });

    it('gets the preview URL of an item with unsaved values', async () => {
        const { adapter, backend } = setup();
        const preview = await adapter.previewItem?.('pages', '1', { status: 'published' });
        expect(preview?.url.startsWith('data:text/html')).toBe(true);
        const request = backend.requests.at(-1);
        expect(request?.method).toBe('POST');
        expect(new URL(request?.url ?? '').pathname).toBe('/panneau/api/resources/pages/1/preview');
    });

    it('sends the item version as If-Match', async () => {
        const { adapter, backend } = setup();
        await adapter.update('pages', '1', { status: 'draft' }, { version: '1' });
        await adapter.update('pages', '1', { status: 'draft' });
        await adapter.update('pages', '1', { status: 'draft' }, { version: null });
        expect(backend.requests.map((request) => request.headers.get('If-Match'))).toEqual([
            '"1"',
            null,
            null,
        ]);
        expect(backend.requests[0]?.method).toBe('PATCH');
        expect(backend.requests[0]?.headers.get('Content-Type')).toBe('application/json');
    });

    it('rejects a stale version with a ConflictError that carries the current item', async () => {
        const { adapter } = setup();
        await adapter.update('pages', '1', { status: 'draft' }, { version: '1' });
        const error = await adapter
            .update('pages', '1', { status: 'published' }, { version: '1' })
            .catch((caught: unknown) => caught);
        expect(error).toBeInstanceOf(ConflictError);
        expect(error).toBeInstanceOf(ApiError);
        const conflict = error as ConflictError;
        expect(conflict.status).toBe(412);
        expect(conflict.current).toMatchObject({ id: '1', version: '2', status: 'draft' });
        expect(conflict.problem.type).toBe('urn:panneau:problem:version-conflict');
    });

    it('rejects invalid values with a ValidationError keyed by dot paths', async () => {
        const { adapter } = setup();
        const error = await adapter
            .create('pages', { title: { en: 'x'.repeat(41) }, status: 'archived' })
            .catch((caught: unknown) => caught);
        expect(error).toBeInstanceOf(ValidationError);
        expect((error as ValidationError).errors).toEqual({
            'title.en': ['This value must be at most 40.'],
            'title.fr': ['This field is required.'],
            status: ['This value is not one of the choices.'],
        });
    });

    it('runs actions and returns their result', async () => {
        const { adapter, backend } = setup();
        const response = await adapter.runAction('pages', 'delete', {
            selection: { query: { filter: { status: 'draft' } }, except: ['3'] },
        });
        expect(response.result).toMatchObject({
            summary: { succeeded: 1, failed: 0, skipped: 0 },
            refresh: 'list',
        });
        expect(backend.items('pages').map((item) => item.id)).toEqual(['1', '3']);
        await expect(adapter.runAction('pages', 'unknown', {})).rejects.toBeInstanceOf(
            NotFoundError,
        );
    });

    it('returns the run of a queued action', async () => {
        const run = {
            id: 'run_1',
            action: 'export',
            resource: 'pages',
            status: 'queued',
            progress: 0,
            total: 3,
        };
        const { fetch } = createStubFetch(() => jsonResponse(202, { run }));
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });
        expect(await adapter.runAction('pages', 'export', {})).toEqual({ run });
    });

    it('creates an item with a chosen file as multipart form data', async () => {
        const { fetch, requests } = createStubFetch(() =>
            jsonResponse(201, { data: { id: '1', version: '1', abilities: {} } }),
        );
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });
        const file = new File(['png'], 'photo.png', { type: 'image/png' });
        await adapter.create('media', { file, alt: { fr: 'Photo' } });
        const body = await requests[0]?.formData();
        expect(requests[0]?.method).toBe('POST');
        expect(requests[0]?.headers.get('Content-Type')).toMatch(/^multipart\/form-data/);
        expect(body?.get('file')).toBeInstanceOf(File);
        expect((body?.get('file') as File | null)?.name).toBe('photo.png');
        expect(body?.get('alt[fr]')).toBe('Photo');
    });

    it('sends values with files as multipart form data', async () => {
        const { fetch, requests } = createStubFetch(() =>
            jsonResponse(200, { message: 'Imported.' }),
        );
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });
        const file = new Blob(['title\nHome'], { type: 'text/csv' });
        await adapter.runAction('pages', 'import', {
            values: { file, columns: ['title'], header: true },
        });
        const body = await requests[0]?.formData();
        expect(requests[0]?.headers.get('Content-Type')).toMatch(/^multipart\/form-data/);
        expect(body?.get('values[file]')).toBeInstanceOf(Blob);
        expect(body?.getAll('values[columns][0]')).toEqual(['title']);
        expect(body?.has('values[columns][]')).toBe(false);
        expect(body?.get('values[header]')).toBe('1');
    });

    it('sends the review of an action with a file as multipart form data (decision 0144)', async () => {
        const { fetch, requests } = createStubFetch(() =>
            jsonResponse(200, { review: { columns: [], rows: [] } }),
        );
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });
        const file = new File(['title\nHome'], 'pages.csv', { type: 'text/csv' });
        const response = await adapter.runAction('pages', 'import', {
            values: { file },
            review: true,
        });
        const body = await requests[0]?.formData();
        expect(body?.get('values[file]')).toBeInstanceOf(File);
        expect(body?.get('review')).toBe('1');
        expect(response.result?.review).toEqual({ columns: [], rows: [] });
    });

    describe('multipart encoding', () => {
        const file = () => new File(['png'], 'photo.png', { type: 'image/png' });

        /** Decodes bracket keys as PHP does (`parse_str`), into plain objects keyed by strings. */
        function decode(body: FormData): Record<string, unknown> {
            const root: Record<string, unknown> = {};
            body.forEach((value, key) => {
                const [first = '', ...rest] = key.split('[');
                const path = [first, ...rest.map((part) => part.replace(/\]$/, ''))];
                let target = root;
                path.forEach((name, index) => {
                    if (index === path.length - 1) {
                        target[name] = value;
                    } else {
                        target[name] ??= {};
                        target = target[name] as Record<string, unknown>;
                    }
                });
            });
            return root;
        }

        async function send(values: Record<string, unknown>): Promise<FormData> {
            const { fetch, requests } = createStubFetch(() =>
                jsonResponse(201, { data: { id: '1', version: '1', abilities: {} } }),
            );
            const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });
            await adapter.create('pages', { file: file(), ...values });
            const body = await requests[0]?.formData();
            if (body === undefined) {
                throw new Error('No request body.');
            }
            return body;
        }

        it('keeps the objects of an array together with indexed keys', async () => {
            const body = await send({
                blocks: [{ type: 'text', body: 'x', title: { fr: 'a' } }, { type: 'image' }],
                authors: [
                    { id: '1', label: 'Ada' },
                    { id: '2', label: 'Grace' },
                ],
            });
            expect([...body.keys()]).toEqual([
                'file',
                'blocks[0][type]',
                'blocks[0][body]',
                'blocks[0][title][fr]',
                'blocks[1][type]',
                'authors[0][id]',
                'authors[0][label]',
                'authors[1][id]',
                'authors[1][label]',
            ]);
            const { file: _file, ...values } = decode(body);
            expect(values).toEqual({
                blocks: {
                    0: { type: 'text', body: 'x', title: { fr: 'a' } },
                    1: { type: 'image' },
                },
                authors: {
                    0: { id: '1', label: 'Ada' },
                    1: { id: '2', label: 'Grace' },
                },
            });
        });

        it('sends an empty array, an empty object and null as empty strings', async () => {
            const body = await send({ tags: [], title: {}, image: null, skipped: undefined });
            expect([...body.keys()]).toEqual(['file', 'tags', 'title', 'image']);
            expect(body.get('tags')).toBe('');
            expect(body.get('title')).toBe('');
            expect(body.get('image')).toBe('');
        });

        it('sends an emptied relation, media list and repeater as empty strings', async () => {
            // Laravel turns '' into null, and laravel-panneau empties a list given null: a
            // multiple relation is synced to no items, a media list and a repeater are saved null
            const body = await send({ authors: [], gallery: [], blocks: [] });
            expect(
                Object.fromEntries([...body.entries()].filter(([key]) => key !== 'file')),
            ).toEqual({ authors: '', gallery: '', blocks: '' });
        });

        it('sends a date as JSON does, in ISO 8601', async () => {
            const body = await send({
                published_at: new Date('2026-10-15T12:00:00Z'),
                dates: { start: new Date('2026-01-01T00:00:00Z') },
                invalid: new Date(Number.NaN),
            });
            expect(body.get('published_at')).toBe('2026-10-15T12:00:00.000Z');
            expect(body.get('dates[start]')).toBe('2026-01-01T00:00:00.000Z');
            expect(body.get('invalid')).toBe('');
        });

        it('sends numbers as strings and booleans as 1 and 0', async () => {
            const body = await send({
                price: { amount: 1500, currency: 'CAD' },
                ratio: 0.5,
                dates: { start: '2026-01-01', end: '2026-01-02', allDay: true },
                featured: false,
            });
            expect(body.get('price[amount]')).toBe('1500');
            expect(body.get('ratio')).toBe('0.5');
            expect(body.get('dates[allDay]')).toBe('1');
            expect(body.get('featured')).toBe('0');
        });

        it('keeps a file inside an array as a file part', async () => {
            const body = await send({ gallery: [{ image: file(), caption: 'A' }] });
            expect(body.get('gallery[0][image]')).toBeInstanceOf(File);
            expect(body.get('gallery[0][caption]')).toBe('A');
        });
    });

    describe('multipartMethodOverride', () => {
        const item = { data: { id: '1', version: '3', abilities: {} } };
        const file = () => new File(['png'], 'photo.png', { type: 'image/png' });

        it('sends a multipart PATCH as is by default', async () => {
            const { fetch, requests } = createStubFetch(() => jsonResponse(200, item));
            const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });
            await adapter.update('media', '1', { file: file() }, { version: '2' });
            const body = await requests[0]?.formData();
            expect(requests[0]?.method).toBe('PATCH');
            expect(body?.has('_method')).toBe(false);
        });

        it('sends a multipart PATCH as POST with the method in the given field', async () => {
            const { fetch, requests } = createStubFetch(() => jsonResponse(200, item));
            const adapter = createRestAdapter({
                baseUrl: BASE_URL,
                fetch,
                headers: { 'Accept-Language': 'fr' },
                multipartMethodOverride: '_method',
            });
            await adapter.update(
                'media',
                '1',
                { file: file(), alt: { fr: 'Photo' }, _method: 'DELETE' },
                { version: '2' },
            );
            const request = requests[0];
            const body = await request?.formData();
            expect(request?.method).toBe('POST');
            expect(request?.url).toBe('http://panneau.test/panneau/api/resources/media/1');
            expect(request?.headers.get('Content-Type')).toMatch(/^multipart\/form-data/);
            expect(request?.headers.get('If-Match')).toBe('"2"');
            expect(request?.headers.get('Accept-Language')).toBe('fr');
            // The field replaces a value of the same name
            expect(body?.getAll('_method')).toEqual(['PATCH']);
            expect((body?.get('file') as File | null)?.name).toBe('photo.png');
            expect(body?.get('alt[fr]')).toBe('Photo');
        });

        it('overrides other methods with a multipart body, and keeps POST and JSON as is', async () => {
            const { fetch, requests } = createStubFetch(() => jsonResponse(200, item));
            const adapter = createRestAdapter({
                baseUrl: BASE_URL,
                fetch,
                multipartMethodOverride: '_verb',
            });
            await adapter.updateAccount?.({ name: 'Ada', avatar: file() } as never);
            await adapter.updatePassword?.({ avatar: file() } as never);
            await adapter.update('pages', '1', { title: 'Home' }, { version: '2' });
            await adapter.create('media', { file: file() });
            await adapter.withContext?.({ site: 'a' }).update('media', '1', { file: file() });

            expect(requests.map((request) => request.method)).toEqual([
                'POST',
                'POST',
                'PATCH',
                'POST',
                'POST',
            ]);
            expect((await requests[0]?.formData())?.get('_verb')).toBe('PATCH');
            expect((await requests[1]?.formData())?.get('_verb')).toBe('PUT');
            expect(requests[2]?.headers.get('Content-Type')).toBe('application/json');
            expect(requests[2]?.headers.get('If-Match')).toBe('"2"');
            expect(await requests[2]?.json()).toEqual({ title: 'Home' });
            expect((await requests[3]?.formData())?.has('_verb')).toBe(false);
            expect((await requests[4]?.formData())?.get('_verb')).toBe('PATCH');
        });
    });

    it.each([
        [401, UnauthorizedError],
        [403, ForbiddenError],
        [404, NotFoundError],
        [409, ApiError],
        [500, ApiError],
    ])('maps a %i problem to its error', async (status, ErrorClass) => {
        const { fetch } = createStubFetch(() =>
            jsonResponse(
                status,
                { type: 'about:blank', title: 'Nope.', detail: 'Details.', status },
                'application/problem+json',
            ),
        );
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });
        const error = await adapter.get('pages', '1').catch((caught: unknown) => caught);
        expect(error).toBeInstanceOf(ErrorClass);
        expect(error).toMatchObject({ status, message: 'Details.', problem: { title: 'Nope.' } });
    });

    it('builds a problem from responses that are not problems', async () => {
        const responses = [
            jsonResponse(422, { message: 'Invalid.', errors: { title: 'Required.' } }),
            new Response('<h1>Error</h1>', { status: 500, statusText: 'Server Error' }),
        ];
        const { fetch } = createStubFetch(() => responses.shift() ?? jsonResponse(200, {}));
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });

        const validation = await adapter.create('pages', {}).catch((caught: unknown) => caught);
        expect(validation).toBeInstanceOf(ValidationError);
        expect((validation as ValidationError).errors).toEqual({ title: ['Required.'] });
        expect((validation as ValidationError).problem).toMatchObject({
            type: 'about:blank',
            title: 'Invalid.',
            status: 422,
        });

        const server = await adapter.get('pages', '1').catch((caught: unknown) => caught);
        expect(server).toBeInstanceOf(ApiError);
        expect(server).toMatchObject({ status: 500, message: 'Server Error' });
    });

    it('rejects too many requests with a RateLimitedError that says how long to wait', async () => {
        const problem = { type: 'about:blank', title: 'Too many requests.', status: 429 };
        const responses = [
            new Response(JSON.stringify(problem), {
                status: 429,
                headers: { 'Content-Type': 'application/problem+json', 'Retry-After': '12' },
            }),
            jsonResponse(429, problem),
        ];
        const { fetch } = createStubFetch(() => responses.shift() ?? jsonResponse(200, {}));
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });

        const limited = await adapter.search('été').catch((caught: unknown) => caught);
        expect(limited).toBeInstanceOf(RateLimitedError);
        expect(limited).toMatchObject({ status: 429, retryAfter: 12 });
        expect(await adapter.search('été').catch((caught: unknown) => caught)).toMatchObject({
            retryAfter: null,
        });
    });

    it('adds headers and credentials to every request', async () => {
        const { fetch, requests } = createStubFetch(() => jsonResponse(200, { data: [] }));
        let token = 'a';
        const adapter = createRestAdapter({
            baseUrl: `${BASE_URL}/`,
            fetch,
            headers: () => ({ Authorization: `Bearer ${token}` }),
            credentials: 'include',
        });
        await adapter.listActionRuns();
        token = 'b';
        await adapter.listActionRuns();
        expect(requests.map((request) => request.headers.get('Authorization'))).toEqual([
            'Bearer a',
            'Bearer b',
        ]);
        expect(requests[0]?.headers.get('Accept')).toBe(
            'application/json, application/problem+json',
        );
        expect(requests[0]?.credentials).toBe('include');
        expect(new URL(requests[0]?.url ?? '').pathname).toBe('/panneau/api/actions/runs');
    });

    it('lets createError replace the default errors', async () => {
        const { fetch } = createStubFetch(() => jsonResponse(418, {}));
        class TeapotError extends ApiError {}
        const adapter = createRestAdapter({
            baseUrl: BASE_URL,
            fetch,
            createError: (problem) =>
                problem.status === 418 ? new TeapotError(problem) : undefined,
        });
        await expect(adapter.get('pages', '1')).rejects.toBeInstanceOf(TeapotError);
    });

    it('resolves embeds', async () => {
        const { adapter } = setup();
        expect(await adapter.resolveEmbed?.('https://youtu.be/abc')).toMatchObject({
            url: 'https://youtu.be/abc',
            provider: 'YouTube',
        });
        await expect(adapter.resolveEmbed?.('nope')).rejects.toBeInstanceOf(ValidationError);
    });

    it('calls the other endpoints of the protocol', async () => {
        const run = { id: 'run/1', action: 'export', resource: 'pages', status: 'running' };
        const { fetch, requests } = createStubFetch((request) => {
            const { pathname } = new URL(request.url);
            if (request.method === 'DELETE' || pathname.endsWith('/logout')) {
                return new Response(null, { status: 204 });
            }
            if (pathname.startsWith('/panneau/api/actions/runs/')) {
                return jsonResponse(200, { run });
            }
            return jsonResponse(200, { user: { id: 'u1', name: 'Ada' }, data: [] });
        });
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });

        expect(await adapter.getActionRun('run/1')).toEqual(run);
        await adapter.cancelActionRun('run/1');
        expect(await adapter.getSession()).toMatchObject({ user: { name: 'Ada' } });
        await adapter.login({ email: 'ada@example.com', password: 'secret' });
        await adapter.logout();
        await adapter.search('été');
        await adapter.search('été', { limit: 20, resources: ['pages', 'articles'] });
        await adapter.getWidgetData('pages-count');
        await adapter.getWidgetData('pages-count', { page: 'home' });
        await adapter.getWidgetData('sign ups', { page: 'activity log' });
        await adapter.getWidgetData('health', {
            resource: 'pages',
            query: { filter: { status: 'draft' }, q: 'été' },
        });
        await adapter.getWidgetData('sign ups', {
            period: { option: '7d', from: '2026-11-11', to: '2026-11-17' },
        });
        await adapter.getWidgetData('views', { page: 'content-stats', params: { content: '4 2' } });
        await adapter.getDashboardPage?.('content-stats', { params: { content: '4 2' } });
        await adapter.getItemWidgetData?.('contents', '4 2', 'views');
        await adapter.getItemWidgetData?.('contents', '42', 'views', {
            period: { option: '30d', from: '2026-11-05', to: '2026-12-04' },
        });
        await adapter.getItemHeader?.('contents', '4 2');
        await adapter.getResourceAggregate?.('pages', {
            filter: { status: 'draft', published_at: { from: '2026-10-01' } },
            q: 'été',
            measure: 'sum:price',
            group: 'week:published_at',
        });

        expect(
            requests.map((request) => {
                const url = new URL(request.url);
                return `${request.method} ${url.pathname}${url.search}`;
            }),
        ).toEqual([
            'GET /panneau/api/actions/runs/run%2F1',
            'DELETE /panneau/api/actions/runs/run%2F1',
            'GET /panneau/api/auth/session',
            'POST /panneau/api/auth/login',
            'POST /panneau/api/auth/logout',
            'GET /panneau/api/search?q=%C3%A9t%C3%A9',
            'GET /panneau/api/search?q=%C3%A9t%C3%A9&limit=20&resources=pages%2Carticles',
            'GET /panneau/api/dashboard/widgets/pages-count',
            'GET /panneau/api/dashboard/widgets/pages-count',
            'GET /panneau/api/dashboard/widgets/sign%20ups?page=activity+log',
            'GET /panneau/api/dashboard/widgets/health?resource=pages&filter%5Bstatus%5D=draft&q=%C3%A9t%C3%A9',
            'GET /panneau/api/dashboard/widgets/sign%20ups?period%5Boption%5D=7d&period%5Bfrom%5D=2026-11-11&period%5Bto%5D=2026-11-17',
            'GET /panneau/api/dashboard/widgets/views?page=content-stats&params%5Bcontent%5D=4+2',
            'GET /panneau/api/dashboard/pages/content-stats?params%5Bcontent%5D=4+2',
            'GET /panneau/api/resources/contents/4%202/widgets/views',
            'GET /panneau/api/resources/contents/42/widgets/views?period%5Boption%5D=30d&period%5Bfrom%5D=2026-11-05&period%5Bto%5D=2026-12-04',
            'GET /panneau/api/resources/contents/4%202/header',
            'GET /panneau/api/resources/pages/aggregate?filter%5Bstatus%5D=draft&filter%5Bpublished_at%5D%5Bfrom%5D=2026-10-01&q=%C3%A9t%C3%A9&measure=sum%3Aprice&group=week%3Apublished_at',
        ]);
        expect(await requests[3]?.json()).toEqual({
            email: 'ada@example.com',
            password: 'secret',
        });
    });

    it('logs in with a token', async () => {
        const { fetch, requests } = createStubFetch(() =>
            jsonResponse(200, { user: { id: 'u1', name: 'Operator' } }),
        );
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });
        await adapter.login({ token: 's3cret' });
        expect(new URL(requests[0]?.url ?? '').pathname).toBe('/panneau/api/auth/login');
        expect(await requests[0]?.json()).toEqual({ token: 's3cret' });
    });

    it('accepts an invitation with the token and the email of its link', async () => {
        const { fetch, requests } = createStubFetch(() => new Response(null, { status: 204 }));
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });

        await adapter.acceptInvitation?.({
            token: 't1',
            email: 'grace@example.com',
            password: 'correct horse',
        });

        expect(requests[0]?.method).toBe('POST');
        expect(new URL(requests[0]?.url ?? '').pathname).toBe('/panneau/api/auth/invitation');
        expect(await requests[0]?.json()).toEqual({
            token: 't1',
            email: 'grace@example.com',
            password: 'correct horse',
        });
    });

    it('resets a password and verifies an email address', async () => {
        const { fetch, requests } = createStubFetch(() => new Response(null, { status: 204 }));
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });

        await adapter.forgotPassword?.('ada@example.com');
        await adapter.resetPassword?.({ token: 't1', email: 'ada@example.com', password: 'new' });
        await adapter.sendEmailVerification?.();
        await adapter.verifyEmail?.('t2');

        expect(
            requests.map((request) => `${request.method} ${new URL(request.url).pathname}`),
        ).toEqual([
            'POST /panneau/api/auth/password/forgot',
            'POST /panneau/api/auth/password/reset',
            'POST /panneau/api/auth/email/verification',
            'POST /panneau/api/auth/email/verify',
        ]);
        expect(await requests[0]?.json()).toEqual({ email: 'ada@example.com' });
        expect(await requests[1]?.json()).toEqual({
            token: 't1',
            email: 'ada@example.com',
            password: 'new',
        });
        expect(await requests[3]?.json()).toEqual({ token: 't2' });
    });

    it('logs in with a second factor, and sets one up', async () => {
        const { fetch, requests } = createStubFetch((request) => {
            const { pathname } = new URL(request.url);
            if (pathname.endsWith('/auth/login')) {
                return jsonResponse(202, { twoFactor: true });
            }
            if (pathname.endsWith('/auth/password/confirm') || request.method === 'DELETE') {
                return new Response(null, { status: 204 });
            }
            if (pathname.endsWith('/confirm') || pathname.endsWith('/recovery-codes')) {
                return jsonResponse(200, { recoveryCodes: ['a-b'] });
            }
            if (pathname.endsWith('/account/two-factor') && request.method === 'POST') {
                return jsonResponse(200, { secret: 'S', otpauthUrl: 'otpauth://totp/x' });
            }
            if (pathname.endsWith('/account/two-factor')) {
                return jsonResponse(200, { status: 'disabled', required: false });
            }
            return jsonResponse(200, { user: { id: 'u1', name: 'Ada' } });
        });
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });

        expect(await adapter.login({ email: 'ada@example.com', password: 'secret' })).toEqual({
            twoFactor: true,
        });
        expect(await adapter.twoFactorChallenge?.({ code: '123456' })).toMatchObject({
            user: { id: 'u1' },
        });
        await adapter.confirmPassword?.('secret');
        expect(await adapter.getTwoFactor?.()).toEqual({ status: 'disabled', required: false });
        expect(await adapter.enableTwoFactor?.()).toMatchObject({ secret: 'S' });
        expect(await adapter.confirmTwoFactor?.('123456')).toEqual({ recoveryCodes: ['a-b'] });
        expect(await adapter.regenerateRecoveryCodes?.()).toEqual({ recoveryCodes: ['a-b'] });
        await adapter.disableTwoFactor?.();

        expect(
            requests.map((request) => `${request.method} ${new URL(request.url).pathname}`),
        ).toEqual([
            'POST /panneau/api/auth/login',
            'POST /panneau/api/auth/two-factor/challenge',
            'POST /panneau/api/auth/password/confirm',
            'GET /panneau/api/account/two-factor',
            'POST /panneau/api/account/two-factor',
            'POST /panneau/api/account/two-factor/confirm',
            'POST /panneau/api/account/two-factor/recovery-codes',
            'DELETE /panneau/api/account/two-factor',
        ]);
        expect(await requests[1]?.json()).toEqual({ code: '123456' });
        expect(await requests[5]?.json()).toEqual({ code: '123456' });
    });

    it('reads and saves the account', async () => {
        const { fetch, requests } = createStubFetch((request) =>
            request.method === 'PUT'
                ? new Response(null, { status: 204 })
                : jsonResponse(200, { data: { id: 'u1', name: 'Ada' } }),
        );
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });

        expect(await adapter.getAccount?.()).toEqual({ id: 'u1', name: 'Ada' });
        expect(await adapter.updateAccount?.({ name: 'Ada', email: 'ada@example.com' })).toEqual({
            id: 'u1',
            name: 'Ada',
        });
        await adapter.updatePassword?.({ currentPassword: 'old', password: 'new' });
        expect(
            requests.map((request) => `${request.method} ${new URL(request.url).pathname}`),
        ).toEqual([
            'GET /panneau/api/account',
            'PATCH /panneau/api/account',
            'PUT /panneau/api/account/password',
        ]);
        expect(await requests[2]?.json()).toEqual({ currentPassword: 'old', password: 'new' });
    });

    it('logs in with a passkey, and manages the passkeys of the account', async () => {
        const passkey = {
            id: 'pk/1',
            name: 'Laptop',
            createdAt: '2026-11-03T00:00:00Z',
            lastUsedAt: null,
        };
        const { fetch, requests } = createStubFetch((request) => {
            const { pathname } = new URL(request.url);
            if (request.method === 'DELETE') {
                return new Response(null, { status: 204 });
            }
            if (pathname.endsWith('/options')) {
                return jsonResponse(200, { options: { challenge: 'abc' } });
            }
            if (pathname.endsWith('/login')) {
                return jsonResponse(200, { user: { id: 'u1', name: 'Ada' } });
            }
            return jsonResponse(request.method === 'POST' ? 201 : 200, {
                data: request.method === 'POST' ? passkey : [passkey],
            });
        });
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });

        expect(await adapter.passkeyLoginOptions?.()).toEqual({ options: { challenge: 'abc' } });
        await adapter.passkeyLogin?.({ credential: { id: 'c1' }, remember: true });
        expect(await adapter.listPasskeys?.()).toEqual([passkey]);
        await adapter.passkeyRegistrationOptions?.();
        expect(await adapter.addPasskey?.({ name: 'Laptop', credential: { id: 'c2' } })).toEqual(
            passkey,
        );
        await adapter.deletePasskey?.('pk/1');
        expect(
            requests.map((request) => `${request.method} ${new URL(request.url).pathname}`),
        ).toEqual([
            'POST /panneau/api/auth/passkeys/options',
            'POST /panneau/api/auth/passkeys/login',
            'GET /panneau/api/account/passkeys',
            'POST /panneau/api/account/passkeys/options',
            'POST /panneau/api/account/passkeys',
            'DELETE /panneau/api/account/passkeys/pk%2F1',
        ]);
        expect(await requests[1]?.json()).toEqual({ credential: { id: 'c1' }, remember: true });
    });

    it('lists the connections of the account, makes a personal token and revokes one', async () => {
        const connection = {
            id: 'token:1',
            type: 'token',
            name: 'Claude',
            write: false,
            createdAt: '2026-11-24T10:00:00Z',
            lastUsedAt: null,
            expiresAt: null,
        };
        const { fetch, requests } = createStubFetch((request) => {
            if (request.method === 'DELETE') {
                return new Response(null, { status: 204 });
            }
            return request.method === 'POST'
                ? jsonResponse(201, { token: 'mcp_secret', connection })
                : jsonResponse(200, { data: [connection] });
        });
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });

        expect(await adapter.listConnections?.()).toEqual([connection]);
        expect(await adapter.createConnectionToken?.({ name: 'Claude', write: true })).toEqual({
            token: 'mcp_secret',
            connection,
        });
        await adapter.revokeConnection?.('client:9/a');
        expect(
            requests.map((request) => `${request.method} ${new URL(request.url).pathname}`),
        ).toEqual([
            'GET /panneau/api/account/connections',
            'POST /panneau/api/account/connections/tokens',
            'DELETE /panneau/api/account/connections/client%3A9%2Fa',
        ]);
        expect(await requests[1]?.json()).toEqual({ name: 'Claude', write: true });
    });

    it('rejects with a PasswordConfirmationError on a 423', async () => {
        const { fetch } = createStubFetch(
            () =>
                new Response(
                    JSON.stringify({
                        type: 'urn:panneau:problem:password-confirmation',
                        title: 'Password confirmation required.',
                        status: 423,
                    }),
                    { status: 423, headers: { 'Content-Type': 'application/problem+json' } },
                ),
        );
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });
        await expect(adapter.enableTwoFactor?.()).rejects.toBeInstanceOf(PasswordConfirmationError);
    });

    it('checks a value of a field', async () => {
        const { fetch, requests } = createStubFetch(() =>
            jsonResponse(200, { available: false, suggestion: 'ete-2', prefix: null, url: null }),
        );
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });

        expect(
            await adapter.checkField?.('pages', 'slug', { value: 'ete', locale: 'fr', id: null }),
        ).toEqual({ available: false, suggestion: 'ete-2', prefix: null, url: null });
        const request = requests[0];
        expect(request?.method).toBe('POST');
        expect(new URL(request?.url ?? '').pathname).toBe(
            '/panneau/api/resources/pages/fields/slug/check',
        );
        expect(await request?.json()).toEqual({ value: 'ete', locale: 'fr', id: null });
    });

    it('creates a media from a file uploaded directly to storage', async () => {
        const { fetch, requests } = createStubFetch(() =>
            jsonResponse(201, { data: { id: 'med_1', version: '1', abilities: {} } }),
        );
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });
        await adapter.create('media', { file: { upload: 'upl_1' }, name: 'Video' });
        const request = requests[0];
        expect(new URL(request?.url ?? '').pathname).toBe('/panneau/api/resources/media');
        expect(request?.headers.get('Content-Type')).toBe('application/json');
        expect(await request?.json()).toEqual({ file: { upload: 'upl_1' }, name: 'Video' });
    });

    it('signs and completes direct uploads with its headers, cookies and errors', async () => {
        const responses = [
            jsonResponse(200, {
                url: 'https://storage.test/u/upl_1?sig',
                key: 'u/upl_1',
                upload: 'upl_1',
            }),
            jsonResponse(200, { data: { id: 'upl_1', key: 'u/upl_1', name: 'clip.mp4' } }),
            jsonResponse(
                404,
                { title: 'Upload not found.', status: 404 },
                'application/problem+json',
            ),
        ];
        const { fetch, requests } = createStubFetch(
            () => responses.shift() ?? jsonResponse(500, {}),
        );
        const adapter = createRestAdapter({
            baseUrl: BASE_URL,
            fetch,
            headers: { 'X-Test': '1' },
            credentials: 'include',
        });
        const uploads = adapter.presignedUploads?.();

        expect(await uploads?.signRequest({ method: 'POST', key: 'clip.mp4' })).toEqual({
            url: 'https://storage.test/u/upl_1?sig',
            key: 'u/upl_1',
        });
        expect(await uploads?.complete('u/upl_1', { name: 'clip.mp4' })).toMatchObject({
            id: 'upl_1',
        });
        await expect(uploads?.complete('u/upl_2')).rejects.toBeInstanceOf(NotFoundError);

        expect(requests.map((request) => new URL(request.url).pathname)).toEqual([
            '/panneau/api/uploads/sign',
            '/panneau/api/uploads/upl_1/complete',
            '/panneau/api/uploads/upl_2/complete',
        ]);
        expect(requests[0]?.headers.get('X-Test')).toBe('1');
        expect(requests[0]?.credentials).toBe('include');
    });

    it('sends direct uploads to the endpoint of the definition', async () => {
        const { fetch, requests } = createStubFetch(() =>
            jsonResponse(200, { url: 'https://storage.test/x', key: 'x', upload: 'upl_1' }),
        );
        await createRestAdapter({ baseUrl: BASE_URL, fetch })
            .presignedUploads?.({ endpoint: 'https://files.test/uploads' })
            .signRequest({ method: 'PUT', key: 'x' });
        expect(requests[0]?.url).toBe('https://files.test/uploads/sign');
    });
});
