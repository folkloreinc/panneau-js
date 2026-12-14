import {
    type QueryClient,
    type UseMutationResult,
    type UseQueryResult,
    queryOptions,
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import type { FlowRun, FlowRunSummary } from '@panneau/protocol';

import type { DataAdapter, FlowRunStart, Values } from '../adapter';
import { useDataAdapter } from './context';
import type { QueryHookOptions } from './hooks';
import { queryKeys } from './keys';
import type { DataQueryOptions } from './options';

/**
 * Query options of a run of a guided flow, with its steps (decision 0132). Without
 * `getFlowRun()` in the adapter, it fails.
 */
export function flowRunQueryOptions(
    adapter: DataAdapter,
    flow: string,
    run: string,
): DataQueryOptions<FlowRun, ReturnType<typeof queryKeys.flowRun>> {
    return queryOptions({
        queryKey: queryKeys.flowRun(flow, run),
        queryFn: ({ signal }) =>
            adapter.getFlowRun !== undefined
                ? adapter.getFlowRun(flow, run, { signal })
                : Promise.reject(new Error('The data adapter has no getFlowRun().')),
    });
}

/**
 * Query options of the user's open runs, of every flow or of one, newest first: where the app
 * offers "Continue". Without `getOpenFlowRuns()` in the adapter, there are none.
 */
export function openFlowRunsQueryOptions(
    adapter: DataAdapter,
    flow?: string,
): DataQueryOptions<FlowRunSummary[], ReturnType<typeof queryKeys.openFlowRuns>> {
    return queryOptions({
        queryKey: queryKeys.openFlowRuns(flow),
        queryFn: ({ signal }) =>
            adapter.getOpenFlowRuns !== undefined
                ? adapter.getOpenFlowRuns({ signal, ...(flow !== undefined && { flow }) })
                : Promise.resolve([]),
        staleTime: 30_000,
    });
}

/** A run of a guided flow, with its steps (`GET /flows/{flow}/runs/{run}`, decision 0132). */
export function useFlowRun(
    flow: string,
    run: string,
    options: QueryHookOptions<FlowRun, ReturnType<typeof queryKeys.flowRun>> = {},
): UseQueryResult<FlowRun> {
    const adapter = useDataAdapter();
    return useQuery({ ...flowRunQueryOptions(adapter, flow, run), ...options });
}

/** The user's open runs, of every flow or of one (`GET /flows/runs?status=open`). */
export function useOpenFlowRuns(
    flow?: string,
    options: QueryHookOptions<FlowRunSummary[], ReturnType<typeof queryKeys.openFlowRuns>> = {},
): UseQueryResult<FlowRunSummary[]> {
    const adapter = useDataAdapter();
    return useQuery({ ...openFlowRunsQueryOptions(adapter, flow), ...options });
}

/**
 * Keeps a run the backend answered (decision 0132), and refreshes what it changed: the open runs,
 * the lists and items of the resources its steps saved into, and the `flow` widgets, which are
 * marked stale and load again where they show next. The hooks of flows call it; call it with a run
 * from the adapter itself.
 */
export function storeFlowRun(client: QueryClient, run: FlowRun): Promise<void> {
    client.setQueryData(queryKeys.flowRun(run.flow, String(run.id)), run);
    const resources = new Set(
        run.steps.flatMap(({ items }) => (items ?? []).map(({ resource }) => resource)),
    );
    return Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.openFlowRuns() }),
        client.invalidateQueries({ queryKey: ['panneau', 'dashboard'], refetchType: 'none' }),
        ...[...resources].map((resource) =>
            client.invalidateQueries({ queryKey: queryKeys.resource(resource) }),
        ),
    ]).then(() => undefined);
}

function requireMethod<T>(method: T | undefined, name: string): T {
    if (method === undefined) {
        throw new Error(`The data adapter has no ${name}().`);
    }
    return method;
}

/**
 * Starts a run of a flow (`POST /flows/{flow}/runs`), or answers the user's open run of it, which
 * `resumed` says.
 */
export function useStartFlow(): UseMutationResult<FlowRunStart, Error, string> {
    const adapter = useDataAdapter();
    const client = useQueryClient();
    return useMutation({
        mutationFn: (flow: string) =>
            requireMethod(adapter.startFlow, 'startFlow').call(adapter, flow),
        onSuccess: ({ run }) => storeFlowRun(client, run),
    });
}

/** What `useSubmitFlowStep()` sends: the values of a step, or its skip. */
export type SubmitFlowStepVariables =
    { step: string; values: Values; skip?: never } | { step: string; skip: true; values?: never };

/**
 * Submits a step of a run, or skips it (`POST /flows/{flow}/runs/{run}/steps/{step}`): the run, now
 * at its next step. It refreshes the lists of the resources the run saved into.
 */
export function useSubmitFlowStep(
    flow: string,
    run: string,
): UseMutationResult<FlowRun, Error, SubmitFlowStepVariables> {
    const adapter = useDataAdapter();
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ step, values, skip }: SubmitFlowStepVariables) =>
            requireMethod(adapter.submitFlowStep, 'submitFlowStep').call(
                adapter,
                flow,
                run,
                step,
                skip === true ? { skip: true } : { values },
            ),
        onSuccess: (next) => storeFlowRun(client, next),
    });
}

/**
 * Cancels an open run (`DELETE /flows/{flow}/runs/{run}`), keeping what it saved, or deleting it
 * with `discard`.
 */
export function useCancelFlowRun(
    flow: string,
    run: string,
): UseMutationResult<FlowRun, Error, { discard?: boolean } | undefined> {
    const adapter = useDataAdapter();
    const client = useQueryClient();
    return useMutation({
        mutationFn: (variables?: { discard?: boolean }) =>
            requireMethod(adapter.cancelFlowRun, 'cancelFlowRun').call(adapter, flow, run, {
                ...(variables?.discard === true && { discard: true }),
            }),
        onSuccess: (cancelled) => storeFlowRun(client, cancelled),
    });
}
