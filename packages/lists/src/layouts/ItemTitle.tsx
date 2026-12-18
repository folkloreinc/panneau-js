import { type ReactNode, useEffect, useId, useRef } from 'react';
import { Link } from 'react-aria-components';

import { usePanneauIntl } from '@panneau/ui';

import { messages } from '../messages';
import styles from './link.module.css';

/**
 * How long the pointer rests on the link of an item before the list calls `onItemIntent`: a
 * pointer crossing rows calls nothing.
 */
export const INTENT_DELAY = 100;

/** Whether an item has a subtitle to show (`getItemSubtitle` of the layout): not empty. */
export function hasContent(node: ReactNode): boolean {
    return node !== null && node !== undefined && node !== false && node !== '';
}

/**
 * The whole subtitle of an item, for the tooltip of its line, which a long one is cut on: only
 * text has one.
 */
export function subtitleText(node: ReactNode): string | undefined {
    return typeof node === 'string' ? node : undefined;
}

/**
 * The title of an item, as a link to it when the list has one. Links go through React Aria, so an
 * app's `RouterProvider` handles them with its router.
 */
export function ItemTitle({
    href,
    current = false,
    unpublished = false,
    onIntent,
    children,
}: {
    href: string | null;
    /** The item is the one shown next to the list: its link is the current page. */
    current?: boolean;
    /**
     * The item isn't live (decision 0133): its row is dimmed, and its title says so to screen
     * readers, in the description of its link, which keeps the title as its name.
     */
    unpublished?: boolean;
    /**
     * The user is about to open the item: the pointer rested on its link for `INTENT_DELAY`, or
     * the link got the focus. Hover from touch doesn't count.
     */
    onIntent?: (() => void) | undefined;
    children: ReactNode;
}) {
    const intl = usePanneauIntl();
    const descriptionId = useId();
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const cancel = () => {
        if (timer.current !== null) {
            clearTimeout(timer.current);
            timer.current = null;
        }
    };
    useEffect(() => {
        const pending = timer;
        return () => {
            if (pending.current !== null) {
                clearTimeout(pending.current);
            }
        };
    }, []);
    const unpublishedLabel = intl.formatMessage(messages.unpublishedItem);
    if (href === null) {
        return unpublished ? (
            <>
                {children}
                <span className={styles.visuallyHidden}>{`, ${unpublishedLabel}`}</span>
            </>
        ) : (
            children
        );
    }
    const intentProps =
        onIntent !== undefined
            ? {
                  // React Aria's hover ignores the emulated hover of touch.
                  onHoverStart: () => {
                      cancel();
                      timer.current = setTimeout(() => {
                          timer.current = null;
                          onIntent();
                      }, INTENT_DELAY);
                  },
                  onHoverEnd: cancel,
                  onFocus: () => {
                      cancel();
                      onIntent();
                  },
              }
            : {};
    return (
        <>
            <Link
                className={styles.link}
                href={href}
                aria-current={current ? 'page' : undefined}
                aria-describedby={unpublished ? descriptionId : undefined}
                {...intentProps}
            >
                {children}
            </Link>
            {unpublished ? (
                <span id={descriptionId} className={styles.visuallyHidden}>
                    {unpublishedLabel}
                </span>
            ) : null}
        </>
    );
}
