import { can } from '@panneau/core';
import type { Definition, Flow, FlowRun, FlowRunItem, FlowRunSummary } from '@panneau/protocol';

import { routePath } from '../routes';

/** A flow of the definition (decision 0132), by its id. */
export function findFlow(definition: Pick<Definition, 'flows'>, id: string): Flow | undefined {
    return definition.flows?.find((flow) => flow.id === id);
}

/** Whether the user can start a flow: its `abilities.start`. */
export function canStartFlow(flow: Flow): boolean {
    return can(flow.abilities, 'start');
}

/** Where a run is: its current step, its number and the number of steps. */
export interface RunPosition {
    number: number;
    total: number;
    step: string;
}

/** The current step of a run, or `null` when it has none (a run that isn't open). */
export function getRunPosition(
    flow: Flow,
    run: Pick<FlowRunSummary, 'step' | 'status'>,
): RunPosition | null {
    const index = flow.steps.findIndex(({ id }) => id === run.step);
    const step = flow.steps[index];
    return run.status === 'open' && step !== undefined
        ? { number: index + 1, total: flow.steps.length, step: step.label }
        : null;
}

/** The path that starts a flow, or continues the user's open run of it. */
export function getFlowPath(basePath: string, flow: string): string {
    return routePath({ name: 'flow', flow }, basePath);
}

/** The path of a run: one of its steps, or without one its current step, or its end. */
export function getRunPath(
    basePath: string,
    run: Pick<FlowRun, 'flow' | 'id'>,
    step?: string | null,
): string {
    return routePath(
        {
            name: 'flow.run',
            flow: run.flow,
            run: String(run.id),
            ...(step !== null && step !== undefined ? { step } : {}),
        },
        basePath,
    );
}

/** The user's open run of a flow, among their open runs. */
export function findOpenRun(
    runs: readonly FlowRunSummary[] | undefined,
    flow: string,
): FlowRunSummary | undefined {
    return runs?.find((run) => run.flow === flow && run.status === 'open');
}

/** The items a run saved, once each, in the order of its steps. */
export function getRunItems(run: Pick<FlowRun, 'steps'>): FlowRunItem[] {
    const seen = new Set<string>();
    return run.steps.flatMap(({ items }) =>
        (items ?? []).filter((item) => {
            const key = `${item.resource}\u0000${item.id}`;
            if (seen.has(key)) {
                return false;
            }
            seen.add(key);
            return true;
        }),
    );
}
