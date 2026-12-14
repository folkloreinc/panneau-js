import type { Field, LayoutNode, Resource } from '@panneau/protocol';

/**
 * How the items of a resource are published (decision 0133): the fields of its `publication` panel
 * or component (decisions 0065 and 0075), with their defaults, and which one says whether an item
 * is live.
 */
export interface ItemPublication {
    /** `flag`: the `published` boolean. `status`: the status, one of whose options is the published one. `date`: the date alone. */
    readonly by: 'flag' | 'status' | 'date';
    /** The field that says whether the item is published, a `boolean`. */
    readonly published: string;
    /** The field of the publication date. */
    readonly publishedAt: string;
    /** The field of the status. */
    readonly status: string;
    /** The status of a published item. */
    readonly publishedStatus: string;
}

function findPublicationNode(nodes: readonly LayoutNode[] | undefined): LayoutNode | null {
    for (const node of nodes ?? []) {
        if (
            (node.type === 'sidebar' && node.panel === 'publication') ||
            (node.type === 'component' && node.component === 'publication')
        ) {
            return node;
        }
        const found = findPublicationNode(node.children);
        if (found !== null) {
            return found;
        }
    }
    return null;
}

/**
 * The publication of a resource's items, from the `publication` panel or component of its form,
 * or `null` for a resource without one: its items have no notion of publication. As the panel's
 * Publish button, the `published` field says whether an item is live when the resource has it, or
 * else the status when one of its options is the published status, or else the date alone.
 */
export function getItemPublication(
    resource: Pick<Resource, 'fields' | 'form'>,
): ItemPublication | null {
    const node = findPublicationNode(resource.form?.layout);
    if (node === null) {
        return null;
    }
    const props = (node as { props?: Record<string, unknown> }).props ?? {};
    const name = (key: string, fallback: string) =>
        typeof props[key] === 'string' && props[key] !== '' ? props[key] : fallback;
    const published = name('published', 'published');
    const publishedAt = name('publishedAt', 'published_at');
    const status = name('status', 'status');
    const publishedStatus = name('publishedStatus', 'published');
    const fields = new Map<string, Field>(resource.fields.map((field) => [field.name, field]));
    let by: ItemPublication['by'] = 'date';
    if (fields.has(published)) {
        by = 'flag';
    } else if (
        fields.get(status)?.options?.some((option) => String(option.value) === publishedStatus) ===
        true
    ) {
        by = 'status';
    } else if (!fields.has(publishedAt)) {
        // Nothing says whether an item is published
        return null;
    }
    return { by, published, publishedAt, status, publishedStatus };
}

function toTime(value: unknown): number | null {
    if (typeof value !== 'string' && typeof value !== 'number') {
        return null;
    }
    const time = new Date(value).getTime();
    return Number.isNaN(time) ? null : time;
}

// A boolean as backends send it: `true`, or `1` from a column without a cast
function isTrue(value: unknown): boolean {
    return value === true || value === 1 || value === '1';
}

/**
 * Whether an item is live, as the site shows it: published, by its `published` field or its
 * status, and not scheduled for later. A date in the future is a scheduled item, not live yet.
 */
export function isItemLive(
    item: Readonly<Record<string, unknown>>,
    publication: ItemPublication,
    now: number = Date.now(),
): boolean {
    const date = toTime(item[publication.publishedAt]);
    const scheduled = date !== null && date > now;
    switch (publication.by) {
        case 'flag':
            return isTrue(item[publication.published]) && !scheduled;
        case 'status':
            return String(item[publication.status]) === publication.publishedStatus && !scheduled;
        default:
            return date !== null && !scheduled;
    }
}
