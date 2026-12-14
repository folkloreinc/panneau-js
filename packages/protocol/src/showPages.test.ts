import { describe, expect, it } from 'vitest';

import { createDefinition } from './__fixtures__/definition';
import { getItemHeaderKeys, readItemWidgetDataQuery, toWidgetDataParams } from './dashboards';
import { createMockBackend } from './mock';
import type { DefinitionInput, ResourceInput } from './schemas';
import { ResourceSchema } from './schemas';
import { validateDefinition } from './validate';

/** The fixture, whose resource `messages` opens its items in their page, with this `show`. */
function withShow(show: ResourceInput['show'], open: ResourceInput['open'] = 'show') {
    const definition = createDefinition();
    return {
        ...definition,
        resources: definition.resources.map((resource) =>
            resource.id === 'messages' ? { ...resource, open, show } : resource,
        ),
    } satisfies DefinitionInput;
}

const messages = (definition: DefinitionInput) => {
    const result = validateDefinition(definition);
    return result.success ? [] : result.issues.map((issue) => `${issue.path}: ${issue.message}`);
};

const index = createDefinition().resources.findIndex((resource) => resource.id === 'messages');

describe('the page of an item (decision 0123)', () => {
    it('takes `"open": "show"` and a `show` whose properties are all optional', () => {
        const resource = createDefinition().resources[index];
        expect(ResourceSchema.safeParse({ ...resource, open: 'show' }).success).toBe(true);
        expect(ResourceSchema.safeParse({ ...resource, open: 'show', show: {} }).success).toBe(
            true,
        );
        expect(
            ResourceSchema.safeParse({ ...resource, show: { fields: 'no' } }).error?.issues[0]
                ?.path,
        ).toEqual(['show', 'fields']);
        expect(messages(createDefinition())).toEqual([]);
        expect(messages(withShow(undefined))).toEqual([]);
        // A `show` that the user's items don't open, which clients ignore
        expect(messages(withShow({ fields: false }, 'edit'))).toEqual([]);
    });

    it('checks its widgets and its period as those of a dashboard page', () => {
        expect(
            messages(
                withShow({
                    widgets: [
                        { id: 'replies', type: 'stat' },
                        { id: 'replies', type: 'stat', settings: { period: false } },
                    ],
                    period: { options: ['7d', '7d'], default: 'year' },
                }),
            ),
        ).toEqual([
            `resources.${index}.show.period.options: Each period is offered once.`,
            `resources.${index}.show.period.default: \`year\` isn't one of the options.`,
            `resources.${index}.show.widgets.1.id: Duplicate widget id \`replies\`.`,
        ]);
        expect(
            messages(
                withShow({
                    widgets: [{ id: 'replies', type: 'stat', settings: { period: false } }],
                }),
            ),
        ).toEqual([
            `resources.${index}.show.widgets.0.settings.period: Its page has no \`period\`.`,
        ]);
    });

    it('reads the period of a request of the widget of an item, and nothing else', () => {
        const period = { option: '7d', from: '2026-11-28', to: '2026-12-04' } as const;
        expect(readItemWidgetDataQuery(toWidgetDataParams({ period }))).toEqual({ period });
        expect(readItemWidgetDataQuery(new URLSearchParams('page=home&q=x'))).toEqual({
            period: null,
        });
        expect(readItemWidgetDataQuery(new URLSearchParams('period[option]=2d')).errors).toEqual({
            period: ['The period must be one of 7d, 30d, 90d, month and year.'],
        });
    });

    describe('the mock backend', () => {
        function createBackend(definition: DefinitionInput = createDefinition()) {
            return createMockBackend({
                definition,
                items: {
                    messages: [
                        { subject: 'Hello' },
                        { subject: 'Secret', abilities: { view: false } },
                        { subject: 'Down' },
                    ],
                },
                widgets: {
                    replies: ({ item, period }) =>
                        item?.data.subject === 'Down'
                            ? new Response(null, { status: 503 })
                            : {
                                  value: String(item?.data.subject).length,
                                  ...(period !== null && { previous: 0 }),
                              },
                },
            });
        }
        const get = (path: string, definition?: DefinitionInput) =>
            createBackend(definition).fetch(`/panneau/api/resources/messages/${path}`);

        it('answers the widgets of an item with the item, found and authorized as the item is', async () => {
            const reply = await get('1/widgets/replies');
            expect(reply.status).toBe(200);
            expect(await reply.json()).toEqual({ value: 5 });
            const period = await get(
                '1/widgets/replies?period[option]=7d&period[from]=2026-11-28&period[to]=2026-12-04',
            );
            expect(await period.json()).toEqual({ value: 5, previous: 0 });
            // An item that doesn't exist, a widget that isn't declared
            expect((await get('9/widgets/replies')).status).toBe(404);
            expect((await get('1/widgets/views')).status).toBe(404);
            // An item the user can't view, a source that fails, a wrong period
            expect((await get('2/widgets/replies')).status).toBe(403);
            expect((await get('3/widgets/replies')).status).toBe(503);
            expect((await get('1/widgets/replies?period[option]=2d')).status).toBe(422);
        });

        it('answers a 404 for any id of a resource whose items have no page for the user', async () => {
            const definition = withShow({ widgets: [{ id: 'replies', type: 'stat' }] }, 'edit');
            expect((await get('1/widgets/replies', definition)).status).toBe(404);
            expect((await get('2/widgets/replies', definition)).status).toBe(404);
        });

        it('answers the header of an item: what its page needs without its fields, as the item is found', async () => {
            const definition = {
                ...withShow({ fields: false }),
            };
            const reply = await get('1/header', definition);
            expect(reply.status).toBe(200);
            const { data } = (await reply.json()) as { data: Record<string, unknown> };
            expect(Object.keys(data).sort()).toEqual(['abilities', 'id', 'subject', 'version']);
            expect(data).toMatchObject({ id: '1', subject: 'Hello' });
            expect((await get('9/header', definition)).status).toBe(404);
            expect((await get('2/header', definition)).status).toBe(403);
        });
    });

    it('names the keys of the header of an item: its title, and what its link actions read', () => {
        expect(
            getItemHeaderKeys({
                itemTitle: 'title',
                actions: [
                    { id: 'site', scope: ['item'], kind: 'link', url: '/{section}/{slug}' },
                    { id: 'edit', scope: ['item'] },
                ],
            }),
        ).toEqual(['id', 'version', 'abilities', 'type', 'siteUrl', 'title', 'section', 'slug']);
    });
});
