import { type LazyExoticComponent, Suspense, lazy, useState } from 'react';

import { getFieldLabel } from '@panneau/protocol/runtime';
import { LoadingRegion, Skeleton } from '@panneau/ui';

import styles from './FieldEntrySkeleton.module.css';
import type { FieldEntry, FieldEntryProps } from './types';

/** The height of the control of a type, while its code loads: one line, unless it says otherwise. */
const HEIGHTS: Readonly<Record<string, string>> = {
    json: '8rem',
    file: '6rem',
    location: '16rem',
    address: '12rem',
    embed: '6rem',
    link: '6rem',
    repeater: '6rem',
};

/**
 * A field whose code loads (decision 0034): its label, unless it is hidden, and a block of the
 * height of its control.
 */
export function FieldEntrySkeleton({
    field,
    hideLabel,
}: Pick<FieldEntryProps, 'field' | 'hideLabel'>) {
    const label = getFieldLabel(field);
    return (
        <LoadingRegion className={styles.root}>
            {hideLabel === true ? null : (
                <Skeleton
                    className={styles.label}
                    width={`${String(Math.max(4, Math.min(label.length, 40)))}ch`}
                />
            )}
            <Skeleton
                shape="rect"
                height={HEIGHTS[field.type] ?? 'var(--panneau-control-height)'}
            />
        </LoadingRegion>
    );
}

/**
 * The code of a field couldn't be loaded: the network failed, or the page is older than the
 * files on the server. `cause` is what the load threw.
 */
export class FieldLoadError extends Error {
    constructor(cause: unknown) {
        super('The code of a field could not be loaded.', { cause });
        this.name = 'FieldLoadError';
    }
}

/** One load of the code of a field: a failed one is replaced the next time the field mounts. */
interface Load {
    Entry: LazyExoticComponent<FieldEntry>;
    failed: boolean;
}

/**
 * A field entry whose component loads on first use, with the skeleton of the field until then
 * (#346). The built-in types with heavy code (phone numbers, maps, links, addresses…) are loaded
 * this way, so that the forms without them don't load it. Plugins can do the same for theirs:
 *
 * ```ts
 * const fields = { chart: lazyFieldEntry(async () => (await import('./ChartField')).ChartFieldEntry) };
 * ```
 *
 * A load that fails throws a `FieldLoadError` to the error boundary around the field. The field
 * loads its code again when it mounts again, as the "Try again" of a form does: a failed load
 * isn't kept.
 */
export function lazyFieldEntry(load: () => Promise<FieldEntry>): FieldEntry {
    let current: Load | null = null;
    const start = (): Load => {
        if (current === null || current.failed) {
            const next: Load = {
                failed: false,
                Entry: lazy(async () => {
                    try {
                        return { default: await load() };
                    } catch (cause) {
                        next.failed = true;
                        throw new FieldLoadError(cause);
                    }
                }),
            };
            current = next;
        }
        return current;
    };
    return function LazyFieldEntry(props: FieldEntryProps) {
        // The load of this mount: the field keeps it while it is mounted, so that a failure
        // reaches the error boundary instead of starting another load
        const [{ Entry }] = useState(start);
        return (
            <Suspense
                fallback={<FieldEntrySkeleton field={props.field} hideLabel={props.hideLabel} />}
            >
                <Entry {...props} />
            </Suspense>
        );
    };
}
