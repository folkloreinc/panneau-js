import type { ActionRequest, ActionResult, RouteReference } from '@panneau/protocol';

import type { ActionTarget } from './types';

/**
 * The request of an action: its selection (none for the resource), its parameter values, and the
 * related items chosen to run it on too (decision 0137).
 */
export function buildActionRequest(
    target: ActionTarget,
    values: Record<string, unknown> = {},
): ActionRequest {
    const related = getChosenRelated(target);
    const selection = getTargetSelection(target);
    return {
        ...(selection !== undefined ? { selection } : {}),
        values,
        ...(related !== undefined ? { related } : {}),
    };
}

/** The selection of a target: its item, or its selection. None for the whole resource. */
export function getTargetSelection(target: ActionTarget): ActionRequest['selection'] {
    if (target.scope === 'item' && target.item !== undefined) {
        return { ids: [target.item.id] };
    }
    if (target.scope === 'selection' && target.selection !== undefined) {
        return target.selection;
    }
    return undefined;
}

/** The related items of a target, without the empty groups: `undefined` when none is left. */
function getChosenRelated(target: ActionTarget): ActionRequest['related'] {
    const groups = Object.entries(target.related ?? {}).filter(([, ids]) => ids.length > 0);
    return groups.length > 0 ? Object.fromEntries(groups) : undefined;
}

/** Where a `link` action goes: its `url` with `{id}` replaced, or its `route` with the item's id. */
export function getLinkTarget(target: ActionTarget): string | RouteReference | null {
    const { action, item } = target;
    if (action.url !== undefined) {
        if (action.url.includes('{id}') && item === undefined) {
            return null;
        }
        return item !== undefined
            ? action.url.replaceAll('{id}', encodeURIComponent(item.id))
            : action.url;
    }
    if (action.route !== undefined) {
        return { route: action.route, params: item !== undefined ? { id: item.id } : {} };
    }
    return null;
}

const FINISHED = new Set(['succeeded', 'partial', 'failed', 'cancelled']);

/** Whether a run has finished, successfully or not. */
export function isFinished(status: string): boolean {
    return FINISHED.has(status);
}

/** The counts of a result, from its summary or, without one, from its per-item results. */
export function getResultCounts(result: ActionResult): {
    succeeded: number | null;
    failed: number;
    skipped: number;
} {
    if (result.summary !== undefined) {
        return result.summary;
    }
    const results = result.results ?? [];
    return {
        succeeded: null,
        failed: results.filter((entry) => entry.status === 'failed').length,
        skipped: results.filter((entry) => entry.status === 'skipped').length,
    };
}
