import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import { queryKeys, storeFlowRun, useDataAdapter } from '@panneau/data/query';
import type { Definition, FlowRun } from '@panneau/protocol';

import type { AppRoute } from '../routes';
import { findFlow } from './flows';
import { setFlowOrigin, takeFlowLaunch } from './origin';

function flowOf(route: AppRoute): string | null {
    return route.name === 'flow' || route.name === 'flow.run' ? route.flow : null;
}

/**
 * Follows the routes of flows (decision 0132), in the shell: entering a flow from another page
 * keeps that page as where it was started, and leaving an open run of a flow that isn't
 * `resumable` cancels it, keeping what it saved, as Cancel does.
 */
export function useFlowOrigins(definition: Definition, route: AppRoute, pathname: string): void {
    const queryClient = useQueryClient();
    const adapter = useDataAdapter();
    const previous = useRef<{ route: AppRoute; href: string } | null>(null);
    const routeKey = JSON.stringify(route);
    useEffect(() => {
        const next = JSON.parse(routeKey) as AppRoute;
        const before = previous.current;
        const flow = flowOf(next);
        if (flow === null) {
            previous.current = {
                route: next,
                href: `${pathname}${window.location.search}`,
            };
        } else if (before !== null && flowOf(before.route) !== flow) {
            // Into a flow from another page
            const list = takeFlowLaunch(flow);
            setFlowOrigin(flow, { href: before.href, ...(list !== undefined && { list }) });
            previous.current = { route: next, href: before.href };
        } else {
            previous.current = { route: next, href: before?.href ?? pathname };
        }
        const left = before?.route;
        if (
            left?.name === 'flow.run' &&
            (next.name !== 'flow.run' || next.flow !== left.flow || next.run !== left.run) &&
            findFlow(definition, left.flow)?.resumable === false
        ) {
            const run = queryClient.getQueryData<FlowRun>(queryKeys.flowRun(left.flow, left.run));
            if (run?.status === 'open' && adapter.cancelFlowRun !== undefined) {
                void adapter.cancelFlowRun(left.flow, left.run).then(
                    (cancelled) => storeFlowRun(queryClient, cancelled),
                    () => undefined,
                );
            }
        }
    }, [routeKey, pathname, definition, queryClient, adapter]);
}
