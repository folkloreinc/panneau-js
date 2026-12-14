import { describe, expect, it } from 'vitest';

import { createDefinition } from './__fixtures__/definition';
import { type MockBackendOptions, createMockBackend } from './mock';
import type { DefinitionInput, FlowRun } from './schemas';
import { ActionSchema, FlowSchema, FlowStepSchema } from './schemas';
import { validateDefinition } from './validate';
import { checkWidgetData } from './widgets';

const messages = (definition: DefinitionInput) => {
    const result = validateDefinition(definition);
    return result.success ? [] : result.issues.map((issue) => `${issue.path}: ${issue.message}`);
};

const authors = createDefinition().resources.findIndex((resource) => resource.id === 'authors');

/** The flow of the example definition. */
const exampleFlow = () => {
    const [flow] = createDefinition().flows ?? [];
    if (flow === undefined) {
        throw new Error('The example definition has no flow.');
    }
    return flow;
};

describe('flows in the definition (decision 0132)', () => {
    it('takes the flow of the example definition', () => {
        expect(messages(createDefinition())).toEqual([]);
    });

    it('needs `fields` or a `component` in a step, not both', () => {
        expect(FlowStepSchema.safeParse({ id: 'a', label: 'A', fields: [] }).success).toBe(true);
        expect(FlowStepSchema.safeParse({ id: 'a', label: 'A', component: 'video' }).success).toBe(
            true,
        );
        expect(
            FlowStepSchema.safeParse({ id: 'a', label: 'A' }).error?.issues.map(
                (issue) => issue.message,
            ),
        ).toEqual(['A step needs `fields` or a `component`.']);
        expect(
            FlowStepSchema.safeParse({ id: 'a', label: 'A', fields: [], component: 'video' }).error
                ?.issues[0]?.path,
        ).toEqual(['component']);
    });

    it('refuses a flow without steps, and steps with the same id', () => {
        expect(FlowSchema.safeParse({ id: 'f', label: 'F', steps: [] }).success).toBe(false);
        expect(
            FlowSchema.safeParse({
                id: 'f',
                label: 'F',
                steps: [
                    { id: 'a', label: 'A', fields: [] },
                    { id: 'a', label: 'B', fields: [] },
                ],
            }).error?.issues[0]?.message,
        ).toBe('Duplicate step id `a`.');
    });

    it('refuses flows with the same id', () => {
        const flow = exampleFlow();
        expect(messages({ ...createDefinition(), flows: [flow, flow] })).toEqual([
            'flows.1.id: Duplicate flow id `new-author`.',
        ]);
    });

    it('takes `flow` actions on the whole resource only, with a flow', () => {
        const action = { id: 'import', label: 'Import', kind: 'flow', flow: 'import' };
        expect(ActionSchema.safeParse({ ...action, scope: ['resource'] }).success).toBe(true);
        expect(
            ActionSchema.safeParse({ ...action, scope: ['item'] }).error?.issues[0]?.path,
        ).toEqual(['scope']);
        expect(
            ActionSchema.safeParse({ ...action, flow: undefined, scope: ['resource'] }).error
                ?.issues[0]?.message,
        ).toBe('A `flow` action needs a `flow`.');
    });

    it('checks that the places that start a flow name one, and the layouts of steps', () => {
        const definition = createDefinition();
        expect(
            messages({
                ...definition,
                flows: [
                    {
                        ...exampleFlow(),
                        steps: [
                            {
                                id: 'a',
                                label: 'A',
                                fields: [{ name: 'name', type: 'text' }],
                                layout: [{ type: 'field', name: 'other' }],
                            },
                        ],
                    },
                ],
                resources: definition.resources.map((resource) =>
                    resource.id === 'authors'
                        ? {
                              ...resource,
                              createFlows: ['nope'],
                              actions: [
                                  {
                                      id: 'go',
                                      label: 'Go',
                                      kind: 'flow',
                                      flow: 'nope',
                                      scope: ['resource'],
                                  },
                              ],
                          }
                        : resource,
                ),
                menus: {
                    main: [
                        { type: 'flow', flow: 'new-author' },
                        {
                            type: 'group',
                            label: 'More',
                            children: [{ type: 'flow', flow: 'nope' }],
                        },
                        { type: 'flow' },
                    ],
                },
                dashboard: {
                    widgets: [
                        { id: 'start', type: 'flow', settings: { flow: 'new-author' } },
                        { id: 'other', type: 'flow', settings: { flow: 'nope' } },
                        { id: 'empty', type: 'flow' },
                        { id: 'count', type: 'stat', settings: { flow: 'new-author' } },
                    ],
                },
            }),
        ).toEqual([
            'dashboard.widgets.1.settings.flow: No flow `nope`.',
            'dashboard.widgets.2.settings: A `flow` widget needs `settings.flow`.',
            'dashboard.widgets.3.settings.flow: Only a `flow` widget has `flow`.',
            'flows.0.steps.0.layout.0.name: No field named `other`.',
            `resources.${authors}.createFlows.0: No flow \`nope\`.`,
            `resources.${authors}.actions.0.flow: No flow \`nope\`.`,
            'menus.main.1.children.0.flow: No flow `nope`.',
            'menus.main.2: A `flow` entry needs a `flow`.',
        ]);
    });

    it('checks the data of a `flow` widget', () => {
        expect(checkWidgetData('flow', { run: null })).toEqual([]);
        expect(
            checkWidgetData('flow', {
                run: { id: 'run_1', flow: 'new-author', status: 'open', step: 'page' },
            }),
        ).toEqual([]);
        expect(checkWidgetData('flow', { run: { id: 'run_1', status: 'late', step: 3 } })).toEqual([
            'run.flow',
            'run.status',
            'run.step',
        ]);
    });
});

/** The example definition, with what the steps of its flow save. */
function backend(options: Partial<MockBackendOptions> = {}) {
    return createMockBackend({
        definition: {
            ...createDefinition(),
            dashboard: {
                widgets: [{ id: 'start', type: 'flow', settings: { flow: 'new-author' } }],
            },
        },
        flows: {
            'new-author': {
                author: { resource: 'authors' },
                page: {
                    resource: 'pages',
                    values: (run) => ({
                        title: { fr: `Bienvenue, ${String(run.item('author')?.name)}` },
                    }),
                    with: (run) => ({ status: 'draft', author: run.item('author')?.id }),
                },
                photo: { resource: 'authors', item: 'author' },
            },
        },
        ...options,
    });
}

const base = '/panneau/api';

async function call(
    api: ReturnType<typeof createMockBackend>,
    method: string,
    path: string,
    body?: unknown,
) {
    const response = await api.fetch(`${base}${path}`, {
        method,
        ...(body !== undefined
            ? { body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }
            : {}),
    });
    return { status: response.status, body: (await response.json()) as Record<string, unknown> };
}

const runOf = (body: Record<string, unknown>) => body.run as FlowRun;

describe('the runs of a flow in the mock backend (decision 0132)', () => {
    it('starts a run at its first step, and answers the open one after that', async () => {
        const api = backend();
        const started = await call(api, 'POST', '/flows/new-author/runs');
        expect(started.status).toBe(201);
        const run = runOf(started.body);
        expect(run).toMatchObject({ flow: 'new-author', status: 'open', step: 'author' });
        expect(run.steps.map((step) => [step.id, step.status])).toEqual([
            ['author', null],
            ['page', null],
            ['photo', null],
        ]);
        expect(run.steps[0]?.values).toEqual({});
        expect(run.steps[1]?.values).toBeUndefined();
        const again = await call(api, 'POST', '/flows/new-author/runs');
        expect(again.status).toBe(200);
        expect(runOf(again.body).id).toBe(run.id);
        expect((await call(api, 'POST', '/flows/nope/runs')).status).toBe(404);
    });

    it('saves each step into its resource, and passes the ids from step to step', async () => {
        const api = backend();
        const { id } = runOf((await call(api, 'POST', '/flows/new-author/runs')).body);
        const path = `/flows/new-author/runs/${id}`;

        const invalid = await call(api, 'POST', `${path}/steps/author`, { values: {} });
        expect(invalid.status).toBe(422);
        expect(invalid.body.errors).toEqual({ name: ['This field is required.'] });

        const author = runOf(
            (await call(api, 'POST', `${path}/steps/author`, { values: { name: 'Ada' } })).body,
        );
        const [created] = api.items('authors').slice(-1);
        expect(created?.name).toBe('Ada');
        expect(author.step).toBe('page');
        expect(author.steps[0]).toMatchObject({
            status: 'done',
            items: [{ resource: 'authors', id: created?.id }],
        });
        // The starting values of the next step, from the item of the first one
        expect(author.steps[1]?.values).toEqual({ title: { fr: 'Bienvenue, Ada' } });
        expect(author.discardable).toBe(true);

        const page = runOf(
            (
                await call(api, 'POST', `${path}/steps/page`, {
                    values: { title: { fr: 'Bonjour', en: 'Hello' } },
                })
            ).body,
        );
        expect(page.step).toBe('photo');
        expect(api.items('pages').slice(-1)[0]).toMatchObject({
            title: { fr: 'Bonjour', en: 'Hello' },
            status: 'draft',
            author: created?.id,
        });

        const skipped = runOf(
            (await call(api, 'POST', `${path}/steps/photo`, { skip: true })).body,
        );
        expect(skipped).toMatchObject({ status: 'finished', step: null, result: {} });
        expect(skipped.steps[2]).toMatchObject({ status: 'skipped', reason: 'user' });
    });

    it('updates the item of a step submitted again after Back, and refuses steps out of order', async () => {
        const api = backend();
        const { id } = runOf((await call(api, 'POST', '/flows/new-author/runs')).body);
        const path = `/flows/new-author/runs/${id}`;
        expect((await call(api, 'POST', `${path}/steps/page`, { values: {} })).status).toBe(409);
        expect((await call(api, 'POST', `${path}/steps/author`, { skip: true })).status).toBe(409);
        expect((await call(api, 'POST', `${path}/steps/nope`, { values: {} })).status).toBe(404);
        await call(api, 'POST', `${path}/steps/author`, { values: { name: 'Ada' } });
        const count = api.items('authors').length;
        const back = runOf(
            (await call(api, 'POST', `${path}/steps/author`, { values: { name: 'Ada L.' } })).body,
        );
        expect(api.items('authors')).toHaveLength(count);
        expect(api.items('authors').slice(-1)[0]?.name).toBe('Ada L.');
        expect(back.steps[0]?.values).toEqual({ name: 'Ada L.' });
        expect(back.step).toBe('page');
    });

    it('cancels a run, keeping what it saved, or deleting it with `discard`', async () => {
        const api = backend();
        const count = api.items('authors').length;
        const first = runOf((await call(api, 'POST', '/flows/new-author/runs')).body);
        await call(api, 'POST', `/flows/new-author/runs/${first.id}/steps/author`, {
            values: { name: 'Kept' },
        });
        const kept = await call(api, 'DELETE', `/flows/new-author/runs/${first.id}`);
        expect(runOf(kept.body)).toMatchObject({ status: 'cancelled', step: null });
        expect(api.items('authors')).toHaveLength(count + 1);
        expect((await call(api, 'DELETE', `/flows/new-author/runs/${first.id}`)).status).toBe(409);

        const second = runOf((await call(api, 'POST', '/flows/new-author/runs')).body);
        expect(second.id).not.toBe(first.id);
        expect(
            (await call(api, 'DELETE', `/flows/new-author/runs/${second.id}?discard=1`)).status,
        ).toBe(409);
        await call(api, 'POST', `/flows/new-author/runs/${second.id}/steps/author`, {
            values: { name: 'Gone' },
        });
        await call(api, 'DELETE', `/flows/new-author/runs/${second.id}?discard=1`);
        expect(api.items('authors')).toHaveLength(count + 1);
    });

    it('answers the open runs of the user, and the data of a `flow` widget', async () => {
        const api = backend();
        expect((await call(api, 'GET', '/dashboard/widgets/start')).body).toEqual({ run: null });
        const run = runOf((await call(api, 'POST', '/flows/new-author/runs')).body);
        const open = await call(api, 'GET', '/flows/runs');
        expect(open.body.data).toEqual([expect.objectContaining({ id: run.id, step: 'author' })]);
        expect((await call(api, 'GET', '/flows/runs?flow=other')).body.data).toEqual([]);
        expect((await call(api, 'GET', '/dashboard/widgets/start')).body).toEqual({
            run: expect.objectContaining({ id: run.id, status: 'open' }),
        });
        expect((await call(api, 'GET', `/flows/new-author/runs/${run.id}`)).status).toBe(200);
        expect((await call(api, 'GET', '/flows/new-author/runs/run_404')).status).toBe(404);
    });

    it('keeps the values of a step without a resource in the run', async () => {
        const api = createMockBackend({ definition: createDefinition() });
        const { id } = runOf((await call(api, 'POST', '/flows/new-author/runs')).body);
        const count = api.items('authors').length;
        const run = runOf(
            (
                await call(api, 'POST', `/flows/new-author/runs/${id}/steps/author`, {
                    values: { name: 'Ada' },
                })
            ).body,
        );
        expect(api.items('authors')).toHaveLength(count);
        expect(run.steps[0]).toMatchObject({ status: 'done', values: { name: 'Ada' } });
        expect(run.discardable).toBe(false);
    });

    it('refuses to start a flow that the user can’t start', async () => {
        const definition = createDefinition();
        const api = createMockBackend({
            definition: {
                ...definition,
                flows: (definition.flows ?? []).map((flow) => ({
                    ...flow,
                    abilities: { start: false },
                })),
            },
        });
        expect((await call(api, 'POST', '/flows/new-author/runs')).status).toBe(403);
    });
});
