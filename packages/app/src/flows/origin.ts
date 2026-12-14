// Where a flow was started, so that "Done" and "Finish later" go back there (decision 0132): the
// home, the page the palette was opened on, a list. Kept per flow in the tab, as the user has at
// most one open run of a flow, so that the end of a run started before a reload goes back too.

/** Where a flow was started. */
export interface FlowOrigin {
    /** The path of the page. */
    href: string;
    /**
     * The list that started it: from its create button (`create`), which then highlights the item
     * of its resource that the flow created (decision 0066), or from an action (`action`).
     */
    list?: { resource: string; from: 'create' | 'action' };
}

const PREFIX = 'panneau:flow-origin:';

// When the storage of the tab is blocked: as long as the page
const fallback = new Map<string, FlowOrigin>();

function storage(): Storage | null {
    try {
        return window.sessionStorage;
    } catch {
        return null;
    }
}

function isOrigin(value: unknown): value is FlowOrigin {
    return (
        value !== null &&
        typeof value === 'object' &&
        typeof (value as Record<string, unknown>).href === 'string'
    );
}

/** Keeps where a flow was started. */
export function setFlowOrigin(key: string, origin: FlowOrigin): void {
    fallback.set(key, origin);
    try {
        storage()?.setItem(`${PREFIX}${key}`, JSON.stringify(origin));
    } catch {
        // Full or blocked: the page keeps it
    }
}

/** Where a flow was started, or `null` when it was opened from a link. */
export function getFlowOrigin(key: string): FlowOrigin | null {
    const kept = fallback.get(key);
    if (kept !== undefined) {
        return kept;
    }
    try {
        const value: unknown = JSON.parse(storage()?.getItem(`${PREFIX}${key}`) ?? 'null');
        return isOrigin(value) ? value : null;
    } catch {
        return null;
    }
}

/** Forgets where a flow was started, once its run is done. */
export function clearFlowOrigin(key: string): void {
    fallback.delete(key);
    try {
        storage()?.removeItem(`${PREFIX}${key}`);
    } catch {
        // Blocked: nothing kept
    }
}

// The list that is starting a flow, until the flow's route opens
let launching: { flow: string; list: NonNullable<FlowOrigin['list']> } | null = null;

/**
 * Says that a list starts a flow, from its create button or an action: the route of the flow,
 * which opens next, keeps it with the path of the list.
 */
export function markFlowLaunch(flow: string, list: NonNullable<FlowOrigin['list']>): void {
    launching = { flow, list };
}

/** The list that is starting a flow, once: `undefined` for another flow. */
export function takeFlowLaunch(flow: string): FlowOrigin['list'] {
    const taken = launching;
    launching = null;
    return taken?.flow === flow ? taken.list : undefined;
}
