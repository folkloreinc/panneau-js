import type { Flow, FlowRun, FlowRunItem, FlowRunStep, FlowStep } from '@panneau/protocol';

import type { Values } from './values';

/** Where a step of a run stands, for the progress (decision 0132). */
export type FlowStepStatus = 'done' | 'skipped' | 'current' | 'upcoming';

/** A step of a flow, with where it stands in a run. */
export interface FlowStepState {
    id: string;
    label: string;
    /** The step, as the definition declares it: its fields, its layout or its component. */
    step: FlowStep;
    status: FlowStepStatus;
    /** Why a `skipped` step was skipped: by the user, or by the server. */
    reason: FlowRunStep['reason'];
    /** Whether the user can show it: a step done or skipped by the user, or the current one. */
    reachable: boolean;
    /** The values of its form, as the run gives them. */
    values: Values;
    /** The items it saved. */
    items: readonly FlowRunItem[];
}

/** A run of a flow, read for the UI (decision 0132): its steps, and what the user can do. */
export interface FlowState {
    /** Every step of the flow, in order: the server's statuses, and the current one. */
    steps: readonly FlowStepState[];
    /** The step the run is at, or `null` once it is finished or cancelled. */
    current: FlowStepState | null;
    /** The step shown: the one asked for when the user can show it, else the current one. */
    shown: FlowStepState | null;
    /** The position of `shown` among the steps, from 1, and their number: "Step 2 of 3". */
    position: number;
    total: number;
    /** The step before `shown` that the user can go back to, if any. */
    previous: string | null;
    /** Whether the user can skip `shown`: an optional step. */
    canSkip: boolean;
    /**
     * Whether submitting `shown` may finish the run: no step after it is left to do. Its button
     * says "Finish".
     */
    isLast: boolean;
    finished: boolean;
    cancelled: boolean;
    /** The items that every step of the run saved, in order. */
    items: readonly FlowRunItem[];
}

const NO_VALUES: Values = {};
const NO_ITEMS: readonly FlowRunItem[] = [];

/**
 * Reads a run of a flow for the UI (decision 0132): the status of each step for the progress, the
 * step shown, the step "Back" goes to, and whether the shown step can be skipped or finishes the
 * run. The server decides the order and what is skipped: this only reads what the run says. `step`
 * is the step the user asked to see, such as a step done they went back to: a step they can't show
 * gives the current one.
 */
export function getFlowState(flow: Flow, run: FlowRun, step?: string | null): FlowState {
    const byId = new Map(run.steps.map((runStep) => [runStep.id, runStep]));
    const open = run.status === 'open';
    const currentIndex = open ? flow.steps.findIndex(({ id }) => id === run.step) : -1;
    const steps = flow.steps.map((definition, index): FlowStepState => {
        const runStep = byId.get(definition.id);
        const isCurrent = index === currentIndex;
        const status: FlowStepStatus = isCurrent
            ? 'current'
            : runStep?.status === 'done'
              ? 'done'
              : runStep?.status === 'skipped'
                ? 'skipped'
                : 'upcoming';
        const reachable =
            open &&
            (isCurrent ||
                (index < currentIndex &&
                    (status === 'done' || (status === 'skipped' && runStep?.reason === 'user'))));
        return {
            id: definition.id,
            label: definition.label,
            step: definition,
            status,
            reason: runStep?.reason,
            reachable,
            values: runStep?.values ?? NO_VALUES,
            items: runStep?.items ?? NO_ITEMS,
        };
    });
    const current = currentIndex >= 0 ? (steps[currentIndex] ?? null) : null;
    const asked = step !== undefined && step !== null ? steps.find(({ id }) => id === step) : null;
    const shown = asked?.reachable === true ? asked : current;
    const shownIndex = shown !== null ? steps.indexOf(shown) : -1;
    const previous =
        shownIndex > 0
            ? (steps
                  .slice(0, shownIndex)
                  .reverse()
                  .find(({ reachable }) => reachable)?.id ?? null)
            : null;
    const isLast =
        shown !== null &&
        steps
            .slice(shownIndex + 1)
            .every(
                ({ status, reason }) =>
                    status === 'done' || (status === 'skipped' && reason !== 'user'),
            );
    return {
        steps,
        current,
        shown,
        position: shownIndex + 1,
        total: steps.length,
        previous,
        canSkip: shown !== null && shown.step.optional === true,
        isLast,
        finished: run.status === 'finished',
        cancelled: run.status === 'cancelled',
        items: steps.flatMap(({ items }) => items),
    };
}
