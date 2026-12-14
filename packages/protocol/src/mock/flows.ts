// The guided flows of a mock backend (decision 0132): runs in memory, per user.
import { checkValues } from '../rules';
import type { Flow, FlowRun, FlowRunItem, FlowRunStep, FlowRunSummary } from '../schemas';
import type { Item } from '../schemas/api';
import { isRecord } from '../values';
import { json, message, problem } from './http';
import type { MockState } from './state';
import type { MockFlowRunView, MockFlowStep, Values } from './types';

interface StoredStep {
    status: FlowRunStep['status'];
    reason?: NonNullable<FlowRunStep['reason']>;
    values: Values;
    items: FlowRunItem[];
}

interface StoredRun {
    id: string;
    flow: string;
    user: string;
    status: FlowRun['status'];
    step: string | null;
    steps: Map<string, StoredStep>;
    /** The items the steps saved, by their key in the run. */
    items: Map<string, { resource: string; id: string }>;
    /** The values kept for an item that a later step creates, by its key. */
    collected: Map<string, Values>;
    createdAt: string;
    updatedAt: string;
}

const NOT_FOUND = 'Flow run not found.';

/** The flows of a mock backend: their endpoints, and the data of their `flow` widgets. */
export function createMockFlows(state: MockState) {
    const { options, definition, auth, store, makeItem } = state;
    const runs = new Map<string, StoredRun>();
    let nextRun = 1;

    const userKey = (): string => {
        const user = auth?.user() ?? null;
        return user !== null ? String(user.id) : 'user';
    };
    const flowOf = (id: string): Flow | undefined =>
        (definition.flows ?? []).find((flow) => flow.id === id) as Flow | undefined;
    const hookOf = (flow: string, step: string): MockFlowStep =>
        options.flows?.[flow]?.[step] ?? {};
    const resourceOf = (id: string) =>
        definition.resources.find((candidate) => candidate.id === id);
    const findItem = (resource: string, id: string): Item | undefined =>
        (store.get(resource) ?? []).find((candidate) => candidate.id === id);

    const viewOf = (run: StoredRun): MockFlowRunView => ({
        item: (key) => {
            const saved = run.items.get(key);
            return saved !== undefined ? findItem(saved.resource, saved.id) : undefined;
        },
        values: (step) => run.steps.get(step)?.values ?? {},
    });

    const titleOf = (resource: string, item: Item): string | null => {
        const key = resourceOf(resource)?.itemTitle;
        const value = key !== undefined ? item[key] : undefined;
        if (typeof value === 'string') {
            return value;
        }
        if (isRecord(value)) {
            const localized = Object.values(value).find(
                (candidate): candidate is string => typeof candidate === 'string',
            );
            return localized ?? null;
        }
        return null;
    };

    /**
     * The values of a step when the run reaches it: those of its item when it saved one, read
     * again, those it was submitted with, or the starting values of its hook.
     */
    const valuesOf = (flow: Flow, run: StoredRun, stepId: string): Values => {
        const step = flow.steps.find((candidate) => candidate.id === stepId);
        const stored = run.steps.get(stepId);
        const hook = hookOf(flow.id, stepId);
        if (stored?.status === 'done') {
            const saved = run.items.get(hook.item ?? stepId);
            const item =
                hook.resource !== undefined && saved !== undefined && !hook.collect
                    ? findItem(saved.resource, saved.id)
                    : undefined;
            if (item === undefined) {
                return stored.values;
            }
            const names = (step?.fields ?? []).map((field) => field.name);
            return Object.fromEntries(
                names.filter((name) => name in item).map((name) => [name, item[name]]),
            );
        }
        return hook.values?.(viewOf(run)) ?? stored?.values ?? {};
    };

    const summaryOf = (run: StoredRun): FlowRunSummary => ({
        id: run.id,
        flow: run.flow,
        status: run.status,
        step: run.step,
        createdAt: run.createdAt,
        updatedAt: run.updatedAt,
        expiresAt: null,
    });

    const present = (flow: Flow, run: StoredRun): FlowRun => ({
        ...summaryOf(run),
        steps: flow.steps.map((step) => {
            // Only the steps the run reached have values: those before the current one, and it
            const stored = run.steps.get(step.id);
            return {
                id: step.id,
                status: stored?.status ?? null,
                ...(stored?.reason !== undefined ? { reason: stored.reason } : {}),
                ...(stored !== undefined ? { values: valuesOf(flow, run, step.id) } : {}),
                ...(stored !== undefined && stored.items.length > 0 ? { items: stored.items } : {}),
            };
        }),
        discardable: run.status === 'open' && run.items.size > 0,
        ...(run.status === 'finished' ? { result: {} } : {}),
    });

    const touch = (run: StoredRun) => {
        run.updatedAt = new Date().toISOString();
    };

    /** Moves the run to the step after `after` (or to its first), or finishes it after its last. */
    const advance = (flow: Flow, run: StoredRun, after: string | null) => {
        const start = after === null ? 0 : flow.steps.findIndex((step) => step.id === after) + 1;
        const next = flow.steps.slice(start).find((step) => {
            const stored = run.steps.get(step.id);
            // The steps the server passed over stay passed over
            return !(stored?.status === 'skipped' && stored.reason !== 'user');
        });
        if (next === undefined) {
            run.status = 'finished';
            run.step = null;
            return;
        }
        run.step = next.id;
        const stored = run.steps.get(next.id);
        if (stored === undefined || stored.status === null) {
            run.steps.set(next.id, {
                status: null,
                values: hookOf(flow.id, next.id).values?.(viewOf(run)) ?? {},
                items: [],
            });
        }
    };

    const validation = (errors: Record<string, string[]>) =>
        problem(422, 'The given data was invalid.', {
            type: 'urn:panneau:problem:validation',
            errors,
        });

    /** Runs a submitted step: its values checked, then saved into its resource, or kept. */
    const submit = (
        flow: Flow,
        run: StoredRun,
        stepId: string,
        values: Values,
    ): Response | null => {
        const step = flow.steps.find((candidate) => candidate.id === stepId);
        if (step === undefined) {
            return problem(404, 'Step not found.');
        }
        const failures = checkValues(step.fields ?? [], values, {
            mode: 'create',
            locales: definition.locales,
        });
        if (Object.keys(failures).length > 0) {
            return validation(
                Object.fromEntries(
                    Object.entries(failures).map(([path, list]) => [path, list.map(message)]),
                ),
            );
        }
        const hook = hookOf(flow.id, stepId);
        const key = hook.item ?? stepId;
        const items: FlowRunItem[] = [];
        if (hook.resource !== undefined) {
            const resource = resourceOf(hook.resource);
            if (resource === undefined) {
                return problem(500, `No resource \`${hook.resource}\`.`);
            }
            const merged = {
                ...run.collected.get(key),
                ...values,
                ...hook.with?.(viewOf(run)),
            };
            if (hook.collect === true) {
                run.collected.set(key, merged);
            } else {
                const saved = run.items.get(key);
                const list = store.get(resource.id) ?? [];
                const current =
                    saved !== undefined ? findItem(saved.resource, saved.id) : undefined;
                const refused = state.validationProblem(
                    resource,
                    merged,
                    current !== undefined ? 'update' : 'create',
                    current,
                );
                if (refused !== null) {
                    return refused;
                }
                let item: Item;
                if (current !== undefined) {
                    item = {
                        ...current,
                        ...merged,
                        id: current.id,
                        abilities: current.abilities,
                        version: String(Number(current.version ?? '0') + 1),
                    };
                    store.set(
                        resource.id,
                        list.map((candidate) => (candidate.id === current.id ? item : candidate)),
                    );
                } else {
                    item = makeItem(resource, merged);
                    store.set(resource.id, [...list, item]);
                    run.items.set(key, { resource: resource.id, id: item.id });
                }
                run.collected.delete(key);
                items.push({
                    resource: resource.id,
                    id: item.id,
                    title: titleOf(resource.id, item),
                });
            }
        }
        run.steps.set(stepId, { status: 'done', values, items });
        return null;
    };

    // `GET /flows/runs`, and the routes under `/flows/{flow}/runs`. `null` for another route.
    const answerFlows = async (
        segments: string[],
        method: string,
        url: URL,
        readBody: () => Promise<Values>,
    ): Promise<Response | null> => {
        if (segments[0] !== 'flows') {
            return null;
        }
        const user = userKey();
        if (segments.length === 2 && segments[1] === 'runs') {
            if (method !== 'GET') {
                return problem(405, 'Method not allowed.');
            }
            const status = url.searchParams.get('status') ?? 'open';
            const flow = url.searchParams.get('flow');
            const data = [...runs.values()]
                .filter(
                    (run) =>
                        run.user === user &&
                        run.status === status &&
                        (flow === null || run.flow === flow),
                )
                .reverse()
                .map(summaryOf);
            return json(200, { data });
        }
        const flow = flowOf(segments[1] ?? '');
        if (flow === undefined || segments[2] !== 'runs') {
            return problem(404, 'Flow not found.');
        }
        if (segments.length === 3) {
            if (method !== 'POST') {
                return problem(405, 'Method not allowed.');
            }
            if (flow.abilities?.start === false) {
                return problem(403, 'This flow can’t be started.');
            }
            const open = [...runs.values()].find(
                (run) => run.user === user && run.flow === flow.id && run.status === 'open',
            );
            if (open !== undefined) {
                return json(200, { run: present(flow, open) });
            }
            const now = new Date().toISOString();
            const run: StoredRun = {
                id: `run_${String(nextRun++)}`,
                flow: flow.id,
                user,
                status: 'open',
                step: null,
                steps: new Map(),
                items: new Map(),
                collected: new Map(),
                createdAt: now,
                updatedAt: now,
            };
            advance(flow, run, null);
            runs.set(run.id, run);
            return json(201, { run: present(flow, run) });
        }
        const run = runs.get(segments[3] ?? '');
        if (run === undefined || run.user !== user || run.flow !== flow.id) {
            return problem(404, NOT_FOUND);
        }
        if (segments.length === 4) {
            if (method === 'GET') {
                return json(200, { run: present(flow, run) });
            }
            if (method !== 'DELETE') {
                return problem(405, 'Method not allowed.');
            }
            if (run.status !== 'open') {
                return problem(409, 'This run is not open.');
            }
            const discard = ['1', 'true'].includes(url.searchParams.get('discard') ?? '');
            if (discard) {
                if (run.items.size === 0) {
                    return problem(409, 'This run saved nothing to delete.');
                }
                run.items.forEach(({ resource, id }) => {
                    store.set(
                        resource,
                        (store.get(resource) ?? []).filter((candidate) => candidate.id !== id),
                    );
                });
            }
            run.status = 'cancelled';
            run.step = null;
            touch(run);
            return json(200, { run: present(flow, run) });
        }
        if (segments.length !== 6 || segments[4] !== 'steps') {
            return problem(404, 'Not found.');
        }
        if (method !== 'POST') {
            return problem(405, 'Method not allowed.');
        }
        const stepId = segments[5] ?? '';
        const index = flow.steps.findIndex((step) => step.id === stepId);
        const step = flow.steps[index];
        if (step === undefined) {
            return problem(404, 'Step not found.');
        }
        if (run.status !== 'open') {
            return problem(409, 'This run is not open.');
        }
        const stored = run.steps.get(stepId);
        const reached = stepId === run.step || (stored !== undefined && stored.status !== null);
        if (!reached || (stored?.status === 'skipped' && stored.reason !== 'user')) {
            return problem(409, 'This step can’t be submitted now.');
        }
        const body = await readBody();
        if (body.skip === true) {
            if (step.optional !== true) {
                return problem(409, 'This step can’t be skipped.');
            }
            run.steps.set(stepId, { status: 'skipped', reason: 'user', values: {}, items: [] });
        } else {
            const values = isRecord(body.values) ? body.values : {};
            const refused = submit(flow, run, stepId, values);
            if (refused !== null) {
                return refused;
            }
        }
        advance(flow, run, stepId);
        touch(run);
        return json(200, { run: present(flow, run) });
    };

    /** The data of a `flow` widget: the user's open run of its flow, or `null`. */
    const flowWidgetData = (flow: string): Record<string, unknown> => {
        const user = userKey();
        const open = [...runs.values()].find(
            (run) => run.user === user && run.flow === flow && run.status === 'open',
        );
        return { run: open !== undefined ? summaryOf(open) : null };
    };

    return { answerFlows, flowWidgetData };
}
