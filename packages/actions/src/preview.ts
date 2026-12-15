import type { ActionRelatedGroup } from '@panneau/protocol';

import { getTargetSelection } from './request';
import type { ActionAdapter, ActionTarget } from './types';

/**
 * What a dry run of an action told: how many items it would apply to, and skip, and the groups of
 * items that go with them, for an action with `related` (decision 0137).
 */
export interface ActionPreview {
    succeeded: number;
    skipped: number;
    related?: readonly ActionRelatedGroup[];
}

/**
 * Whether the backend can say what an action would do before it runs: a `server` action with
 * `dryRun`, on every item matching a query, or with `related` (decision 0137), on any item or
 * selection, whose dry run lists the items that go with them. Other selected ids need no dry run,
 * since the list knows their abilities.
 */
export function canPreviewAction(target: ActionTarget): boolean {
    const { action, selection } = target;
    if ((action.kind ?? 'server') !== 'server') {
        return false;
    }
    if (action.related === true) {
        return getTargetSelection(target) !== undefined;
    }
    return action.dryRun === true && selection !== undefined && 'query' in selection;
}

/**
 * Asks the backend what an action would do, without running it (a dry run, `"dryRun": true` in the
 * request), and resolves with the counts of its summary and its related items, or with `null` for
 * an action that can't be previewed (`canPreviewAction()`).
 */
export async function previewAction(
    adapter: Pick<ActionAdapter, 'runAction'>,
    resource: string,
    target: ActionTarget,
    options: { signal?: AbortSignal } = {},
): Promise<ActionPreview | null> {
    if (!canPreviewAction(target)) {
        return null;
    }
    const response = await adapter.runAction(
        resource,
        target.action.id,
        { selection: getTargetSelection(target), dryRun: true },
        options,
    );
    const summary = response.result?.summary;
    const related = response.result?.related ?? [];
    return summary !== undefined
        ? {
              succeeded: summary.succeeded,
              skipped: summary.skipped,
              ...(related.length > 0 ? { related } : {}),
          }
        : null;
}
