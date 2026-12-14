import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { FlowRun } from '@panneau/protocol';

import type { DataAdapter } from '../adapter';
import { DataAdapterProvider } from './context';
import {
    useCancelFlowRun,
    useFlowRun,
    useOpenFlowRuns,
    useStartFlow,
    useSubmitFlowStep,
} from './flows';
import { queryKeys } from './keys';

const RUN: FlowRun = {
    id: 'run-1',
    flow: 'new-edition',
    status: 'open',
    step: 'edition',
    steps: [{ id: 'edition', status: null }],
};

const NEXT: FlowRun = {
    ...RUN,
    step: 'selection',
    steps: [
        {
            id: 'edition',
            status: 'done',
            items: [{ resource: 'editions', id: '12', title: '2027' }],
        },
        { id: 'selection', status: null },
    ],
};

function setup(adapter: Partial<DataAdapter>) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>
            <DataAdapterProvider adapter={adapter as DataAdapter}>{children}</DataAdapterProvider>
        </QueryClientProvider>
    );
    return { client, wrapper };
}

describe('flow hooks (decision 0132)', () => {
    it('reads a run and the open runs', async () => {
        const { wrapper } = setup({
            getFlowRun: vi.fn(() => Promise.resolve(RUN)),
            getOpenFlowRuns: vi.fn(() => Promise.resolve([RUN])),
        });
        const run = renderHook(() => useFlowRun('new-edition', 'run-1'), { wrapper });
        const open = renderHook(() => useOpenFlowRuns(), { wrapper });
        await waitFor(() => expect(run.result.current.data).toEqual(RUN));
        await waitFor(() => expect(open.result.current.data).toEqual([RUN]));
    });

    it('has no open run without getOpenFlowRuns()', async () => {
        const { wrapper } = setup({});
        const open = renderHook(() => useOpenFlowRuns(), { wrapper });
        await waitFor(() => expect(open.result.current.data).toEqual([]));
    });

    it('keeps the run a submission answers, and refreshes the resources it saved into', async () => {
        const submitFlowStep = vi.fn(() => Promise.resolve(NEXT));
        const { client, wrapper } = setup({
            startFlow: vi.fn(() => Promise.resolve({ run: RUN, resumed: false })),
            submitFlowStep,
            cancelFlowRun: vi.fn(() => Promise.resolve({ ...NEXT, status: 'cancelled' as const })),
        });
        const invalidate = vi.spyOn(client, 'invalidateQueries');
        const start = renderHook(() => useStartFlow(), { wrapper });
        await act(() => start.result.current.mutateAsync('new-edition'));
        expect(client.getQueryData(queryKeys.flowRun('new-edition', 'run-1'))).toEqual(RUN);
        const submit = renderHook(() => useSubmitFlowStep('new-edition', 'run-1'), { wrapper });
        await act(() =>
            submit.result.current.mutateAsync({ step: 'edition', values: { year: 1 } }),
        );
        expect(submitFlowStep).toHaveBeenCalledWith('new-edition', 'run-1', 'edition', {
            values: { year: 1 },
        });
        expect(client.getQueryData(queryKeys.flowRun('new-edition', 'run-1'))).toEqual(NEXT);
        expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.resource('editions') });
        await act(() => submit.result.current.mutateAsync({ step: 'selection', skip: true }));
        expect(submitFlowStep).toHaveBeenLastCalledWith('new-edition', 'run-1', 'selection', {
            skip: true,
        });
        const cancel = renderHook(() => useCancelFlowRun('new-edition', 'run-1'), { wrapper });
        await act(() => cancel.result.current.mutateAsync({ discard: true }));
        expect(
            client.getQueryData<FlowRun>(queryKeys.flowRun('new-edition', 'run-1'))?.status,
        ).toBe('cancelled');
    });
});
