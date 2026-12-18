import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type ReactNode, useContext, useLayoutEffect, useState } from 'react';
import {
    Tab as AriaTab,
    TabList as AriaTabList,
    type TabListProps as AriaTabListProps,
    TabPanel as AriaTabPanel,
    type TabPanelProps as AriaTabPanelProps,
    type TabProps as AriaTabProps,
    Tabs as AriaTabs,
    type TabsProps as AriaTabsProps,
    TabListStateContext,
} from 'react-aria-components';

import { Icon } from '../icon/Icon';
import { cx } from '../utils/cx';
import styles from './Tabs.module.css';

export interface TabsProps extends Omit<AriaTabsProps, 'className' | 'style'> {
    className?: string;
}

/** Tabs: a `TabList` of `Tab`s, then a `TabPanel` per tab, matched by `id`. */
export function Tabs({ className, ...props }: TabsProps) {
    return <AriaTabs {...props} className={cx('panneau-tabs', styles.tabs, className)} />;
}

export interface TabListProps<T extends object> extends Omit<
    AriaTabListProps<T>,
    'className' | 'style'
> {
    className?: string;
}

/** Which sides of a row of tabs have more tabs past the edge. */
interface Overflow {
    left: boolean;
    right: boolean;
}

function overflowOf(list: HTMLElement): Overflow {
    const max = list.scrollWidth - list.clientWidth;
    // In right to left, `scrollLeft` goes from 0 (the start, on the right) down to `-max`.
    const fromLeft =
        getComputedStyle(list).direction === 'rtl' ? list.scrollLeft + max : list.scrollLeft;
    return { left: fromLeft > 1, right: fromLeft < max - 1 };
}

/** Scrolls the list, not the page, so that the tab is clear of the fades at its edges. */
function scrollIntoList(list: HTMLElement, tab: HTMLElement) {
    const box = list.getBoundingClientRect();
    const pad = Number.parseFloat(getComputedStyle(list).scrollPaddingLeft) || 0;
    const rect = tab.getBoundingClientRect();
    const before = rect.left - (box.left + pad);
    const after = rect.right - (box.right - pad);
    if (before < 0) {
        list.scrollBy({ left: before });
    } else if (after > 0) {
        list.scrollBy({ left: after });
    }
}

/**
 * The row of tabs. When the tabs don't fit, on phones, it scrolls sideways: the side that has more
 * tabs fades, with a button that scrolls it, and the selected tab is scrolled into view.
 */
export function TabList<T extends object>({ className, ...props }: TabListProps<T>) {
    const [list, setList] = useState<HTMLDivElement | null>(null);
    const [left, setLeft] = useState(false);
    const [right, setRight] = useState(false);
    const selectedKey = useContext(TabListStateContext)?.selectedKey;

    // Measured when the list scrolls, and when it or one of its tabs changes size.
    useLayoutEffect(() => {
        if (list === null) {
            return undefined;
        }
        const measure = () => {
            const overflow = overflowOf(list);
            setLeft(overflow.left);
            setRight(overflow.right);
        };
        measure();
        list.addEventListener('scroll', measure, { passive: true });
        if (typeof ResizeObserver === 'undefined') {
            return () => list.removeEventListener('scroll', measure);
        }
        const sizes = new ResizeObserver(measure);
        const observe = () => {
            sizes.disconnect();
            sizes.observe(list);
            for (const tab of list.children) {
                sizes.observe(tab);
            }
        };
        observe();
        const tabs = new MutationObserver(observe);
        tabs.observe(list, { childList: true });
        return () => {
            list.removeEventListener('scroll', measure);
            sizes.disconnect();
            tabs.disconnect();
        };
    }, [list]);

    useLayoutEffect(() => {
        const tab = list?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
        if (list != null && tab != null) {
            scrollIntoList(list, tab);
        }
    }, [list, selectedKey]);

    // For the pointer only: the arrow keys move between the tabs, and bring the selected one into view.
    const scrollButton = (side: 'left' | 'right') => (
        <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className={cx(
                styles.scrollButton,
                side === 'left' ? styles.scrollLeft : styles.scrollRight,
            )}
            // The focus stays where it was, on the selected tab.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
                if (list !== null) {
                    const step = list.clientWidth * 0.75;
                    list.scrollBy({ left: side === 'left' ? -step : step });
                }
            }}
        >
            <Icon icon={side === 'left' ? ChevronLeft : ChevronRight} />
        </button>
    );

    return (
        <div
            className={styles.scroller}
            data-overflow-left={left || undefined}
            data-overflow-right={right || undefined}
        >
            <AriaTabList
                {...props}
                ref={setList}
                className={cx('panneau-tab-list', styles.list, className)}
            />
            {left ? scrollButton('left') : null}
            {right ? scrollButton('right') : null}
        </div>
    );
}

export interface TabProps extends Omit<AriaTabProps, 'className' | 'style' | 'children'> {
    children?: ReactNode;
    className?: string;
}

/** A tab. Put a `Badge` in it for a count, such as the errors of the panel. */
export function Tab({ className, ...props }: TabProps) {
    return <AriaTab {...props} className={cx('panneau-tab', styles.tab, className)} />;
}

export interface TabPanelProps extends Omit<AriaTabPanelProps, 'className' | 'style'> {
    className?: string;
}

/**
 * The content of a tab. With `shouldForceMount`, the panel stays mounted (and hidden) when another
 * tab is selected, which keeps the state of its fields.
 */
export function TabPanel({ className, ...props }: TabPanelProps) {
    return <AriaTabPanel {...props} className={cx('panneau-tab-panel', styles.panel, className)} />;
}
