import { describe, expect, it } from 'vitest';

import type { Flow, FlowRun } from '@panneau/protocol';

import { getFlowState } from './flow';

const flow: Flow = {
    id: 'new-edition',
    label: 'New edition',
    steps: [
        { id: 'edition', label: 'Year and dates', fields: [] },
        { id: 'selection', label: 'Selection', fields: [] },
        { id: 'films', label: 'Films', optional: true, fields: [] },
    ],
};

function run(overrides: Partial<FlowRun> = {}): FlowRun {
    return {
        id: '1',
        flow: 'new-edition',
        status: 'open',
        step: 'selection',
        steps: [
            {
                id: 'edition',
                status: 'done',
                values: { year: 2027 },
                items: [{ resource: 'editions', id: '12', title: '2027' }],
            },
            { id: 'selection', status: null, values: { title: 'Selection 2027' } },
            { id: 'films', status: null },
        ],
        ...overrides,
    };
}

describe('getFlowState', () => {
    it('reads the statuses, the current step and the step Back goes to', () => {
        const state = getFlowState(flow, run());
        expect(state.steps.map(({ status }) => status)).toEqual(['done', 'current', 'upcoming']);
        expect(state.shown?.id).toBe('selection');
        expect(state.shown?.values).toEqual({ title: 'Selection 2027' });
        expect(state.position).toBe(2);
        expect(state.total).toBe(3);
        expect(state.previous).toBe('edition');
        expect(state.canSkip).toBe(false);
        expect(state.isLast).toBe(false);
        expect(state.items).toEqual([{ resource: 'editions', id: '12', title: '2027' }]);
    });

    it('shows a step done that the user goes back to, and not a step after the current one', () => {
        expect(getFlowState(flow, run(), 'edition').shown?.id).toBe('edition');
        expect(getFlowState(flow, run(), 'edition').previous).toBeNull();
        expect(getFlowState(flow, run(), 'films').shown?.id).toBe('selection');
        expect(getFlowState(flow, run(), 'nothing').shown?.id).toBe('selection');
    });

    it('can skip an optional step, which is last', () => {
        const state = getFlowState(
            flow,
            run({
                step: 'films',
                steps: [
                    { id: 'edition', status: 'done' },
                    { id: 'selection', status: 'done' },
                    { id: 'films', status: null },
                ],
            }),
        );
        expect(state.canSkip).toBe(true);
        expect(state.isLast).toBe(true);
    });

    it("can't go back to a step the server skipped, but can to one the user skipped", () => {
        const byServer = getFlowState(
            flow,
            run({
                step: 'films',
                steps: [
                    { id: 'edition', status: 'done' },
                    { id: 'selection', status: 'skipped', reason: 'done' },
                    { id: 'films', status: null },
                ],
            }),
        );
        expect(byServer.steps[1]?.reachable).toBe(false);
        expect(byServer.previous).toBe('edition');
        const byUser = getFlowState(
            flow,
            run({
                step: 'films',
                steps: [
                    { id: 'edition', status: 'done' },
                    { id: 'selection', status: 'skipped', reason: 'user' },
                    { id: 'films', status: null },
                ],
            }),
        );
        expect(byUser.steps[1]?.reachable).toBe(true);
        expect(byUser.previous).toBe('selection');
    });

    it('treats a step after the shown one that the server skipped as nothing left to do', () => {
        const state = getFlowState(
            flow,
            run({
                step: 'selection',
                steps: [
                    { id: 'edition', status: 'done' },
                    { id: 'selection', status: null },
                    { id: 'films', status: 'skipped', reason: 'forbidden' },
                ],
            }),
        );
        expect(state.isLast).toBe(true);
    });

    it('has no step to show once the run is finished', () => {
        const state = getFlowState(
            flow,
            run({
                status: 'finished',
                step: null,
                steps: [
                    { id: 'edition', status: 'done' },
                    { id: 'selection', status: 'done' },
                    { id: 'films', status: 'skipped', reason: 'user' },
                ],
            }),
        );
        expect(state.finished).toBe(true);
        expect(state.shown).toBeNull();
        expect(state.steps.every(({ reachable }) => !reachable)).toBe(true);
    });
});
