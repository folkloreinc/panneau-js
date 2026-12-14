import { findResource } from '@panneau/core/internal';
import type { Definition, FlowRun } from '@panneau/protocol';

import { getListPathBack } from '../listLocation';
import { navigate } from '../location';
import { setCreatedItem } from '../pages/createdItem';
import { getItemPath } from '../pages/itemLinks';
import { routePath } from '../routes';
import { getRunItems } from './flows';
import { clearFlowOrigin, getFlowOrigin } from './origin';

/** Where leaving a flow goes: where it was started, or the home without one. */
export function getFlowExit(definition: Definition, basePath: string, flow: string): string {
    const origin = getFlowOrigin(flow);
    if (origin?.list !== undefined) {
        // Back to the list as the user left it (decision 0102)
        return getListPathBack(basePath, definition.user?.id, origin.list.resource);
    }
    return origin?.href ?? routePath({ name: 'home' }, basePath);
}

/**
 * "Done" at the end of a run (decision 0132): back where the flow was started. A list started
 * from its create button shows the item of its resource that the run created, highlighted, as
 * after a create (decision 0066); one started from an action loads again, as the run refreshed
 * the lists it saved into.
 */
export function finishFlow(definition: Definition, basePath: string, run: FlowRun): void {
    const origin = getFlowOrigin(run.flow);
    const exit = getFlowExit(definition, basePath, run.flow);
    clearFlowOrigin(run.flow);
    if (origin?.list?.from === 'create') {
        const resource = findResource(definition, origin.list.resource);
        const created = getRunItems(run).find((item) => item.resource === origin.list?.resource);
        if (resource !== undefined && created !== undefined) {
            setCreatedItem({
                resource: resource.id,
                id: created.id,
                title: created.title ?? null,
                href: getItemPath(resource, created, basePath, '', definition),
            });
        }
    }
    navigate(exit);
}
