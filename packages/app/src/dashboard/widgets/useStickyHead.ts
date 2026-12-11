import { useEffect, useState } from 'react';

/** The columns of a table's header, as drawn: what its copy needs to line up with it. */
export interface StickyHeadLayout {
    /** The width of each cell of the header, in pixels. */
    widths: number[];
    /** The width of the table. */
    width: number;
    /** The height of the header. */
    height: number;
    /**
     * Whether the wrapper scrolls the table sideways, or did and still has the focus: the keyboard
     * can then scroll it.
     */
    scrolls: boolean;
}

/** A layout, with the table and the columns it was measured for. */
interface Measured extends StickyHeadLayout {
    table: HTMLTableElement;
    columns: string;
}

function sameLayout(a: Measured | null, b: Measured): boolean {
    return (
        a !== null &&
        a.table === b.table &&
        a.columns === b.columns &&
        a.width === b.width &&
        a.height === b.height &&
        a.scrolls === b.scrolls &&
        a.widths.length === b.widths.length &&
        a.widths.every((width, index) => width === b.widths[index])
    );
}

/**
 * Scrolls a box sideways to `left`, at once: under `scroll-behavior: smooth` (a stylesheet of the
 * host, or a style on the box), a plain write would start an animation, whose scroll events would
 * look like a move of the user's. Without `behavior: 'instant'`, which older engines reject with a
 * TypeError: the box's own style is `auto` for the write, then as it was.
 */
function scrollTo(box: HTMLElement, left: number) {
    const style = box.style.getPropertyValue('scroll-behavior');
    const priority = box.style.getPropertyPriority('scroll-behavior');
    box.style.setProperty('scroll-behavior', 'auto', 'important');
    box.scrollLeft = left;
    if (style === '') {
        box.style.removeProperty('scroll-behavior');
    } else {
        box.style.setProperty('scroll-behavior', style, priority);
    }
}

/**
 * A copy of the header of a table that sticks under the top of the window while the table scrolls
 * with the page. The table's wrapper keeps the sideways scroll (a scroll container, which the
 * table's own header could not stick out of). The copy lies on the header, drawn as it, and scrolls
 * sideways with the wrapper, both ways: a swipe on the stuck copy scrolls the table. The box that
 * something else than this sync scrolls leads, and the other follows.
 *
 * `columns` names the columns of the header: when it changes, the cells are observed again. Returns
 * refs for the table and for the copy; the layout of the header, `null` until it is measured for
 * this table and these columns (without ResizeObserver, as in jsdom, there is no copy); and whether
 * the wrapper scrolls, which keeps its last value while new columns are measured, so that a wrapper
 * with the focus keeps it.
 */
export function useStickyHead(columns: string): {
    measureTable: (table: HTMLTableElement | null) => void;
    measureCopy: (copy: HTMLElement | null) => void;
    layout: StickyHeadLayout | null;
    scrolls: boolean;
} {
    const [table, setTable] = useState<HTMLTableElement | null>(null);
    const [copy, setCopy] = useState<HTMLElement | null>(null);
    const [measured, setMeasured] = useState<Measured | null>(null);
    // Stale widths are never drawn: only a layout of this table and these columns has a copy
    const current = measured?.table === table ? measured : null;
    const layout = current?.columns === columns ? current : null;
    const scrolls = current?.scrolls === true;

    // The widths of the columns, the height of the header, and whether the wrapper scrolls. Every
    // cell is observed: its columns can change widths without the table changing its own (a font
    // that loads, the numbers of a refetch).
    useEffect(() => {
        const wrapper = table?.parentElement;
        const head = table?.tHead;
        if (
            table == null ||
            wrapper == null ||
            head == null ||
            typeof ResizeObserver === 'undefined'
        ) {
            return undefined;
        }
        const cells = Array.from(head.rows[0]?.cells ?? []);
        const measure = () => {
            const next: Measured = {
                table,
                columns,
                widths: cells.map((cell) => cell.getBoundingClientRect().width),
                width: table.getBoundingClientRect().width,
                height: head.getBoundingClientRect().height,
                scrolls:
                    wrapper.scrollWidth > wrapper.clientWidth ||
                    wrapper.ownerDocument.activeElement === wrapper,
            };
            setMeasured((previous) => (sameLayout(previous, next) ? previous : next));
        };
        const observer = new ResizeObserver(measure);
        observer.observe(table);
        observer.observe(wrapper);
        for (const cell of cells) {
            observer.observe(cell);
        }
        // A wrapper that stopped scrolling while it had the focus leaves the tab order on blur
        wrapper.addEventListener('focusout', measure);
        return () => {
            observer.disconnect();
            wrapper.removeEventListener('focusout', measure);
        };
    }, [table, columns]);

    // The copy scrolls with the wrapper, and the wrapper with the copy. Only while the table is
    // wider than its card: otherwise neither scrolls, and there is no listener.
    useEffect(() => {
        const wrapper = table?.parentElement;
        if (copy == null || wrapper == null || !scrolls) {
            return undefined;
        }
        // Where each box was last left, by the user or by this sync. A box found elsewhere on its
        // scroll event was moved by something else (a swipe, the keyboard, find in page, a screen
        // reader, `scrollIntoView`): it leads, and the other follows. A box found where the sync
        // left it is only the echo of the sync, a frame late: following it would pull a fling back.
        scrollTo(copy, wrapper.scrollLeft);
        const known = new Map<HTMLElement, number>([
            [wrapper, wrapper.scrollLeft],
            [copy, copy.scrollLeft],
        ]);
        const follow = (box: HTMLElement, other: HTMLElement) => () => {
            if (Math.abs(box.scrollLeft - (known.get(box) ?? 0)) <= 0.5) {
                return;
            }
            known.set(box, box.scrollLeft);
            scrollTo(other, box.scrollLeft);
            // Read back: the position can be rounded or clamped
            known.set(other, other.scrollLeft);
        };
        const fromWrapper = follow(wrapper, copy);
        const fromCopy = follow(copy, wrapper);
        wrapper.addEventListener('scroll', fromWrapper, { passive: true });
        copy.addEventListener('scroll', fromCopy, { passive: true });
        return () => {
            wrapper.removeEventListener('scroll', fromWrapper);
            copy.removeEventListener('scroll', fromCopy);
        };
    }, [table, copy, scrolls]);

    return { measureTable: setTable, measureCopy: setCopy, layout, scrolls };
}
