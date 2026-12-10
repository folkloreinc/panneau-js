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

function sameLayout(a: StickyHeadLayout | null, b: StickyHeadLayout): boolean {
    return (
        a !== null &&
        a.width === b.width &&
        a.height === b.height &&
        a.scrolls === b.scrolls &&
        a.widths.length === b.widths.length &&
        a.widths.every((width, index) => width === b.widths[index])
    );
}

/** Scrolls a box sideways to `left`. */
function scrollTo(box: HTMLElement, left: number) {
    box.scrollLeft = left;
}

/**
 * A copy of the header of a table that sticks under the top of the window while the table scrolls
 * with the page. The table's wrapper keeps the sideways scroll (a scroll container, which the
 * table's own header could not stick out of). The copy lies on the header, drawn as it, and scrolls
 * sideways with the wrapper, both ways: a swipe on the stuck copy scrolls the table. The box the
 * user scrolls leads, and the other follows.
 *
 * `columns` names the columns of the header: when it changes, the cells are observed again. Returns
 * refs for the table and for the copy, and the layout of the header, `null` until it is measured
 * (without ResizeObserver, as in jsdom, there is no copy).
 */
export function useStickyHead(columns: string): {
    measureTable: (table: HTMLTableElement | null) => void;
    measureCopy: (copy: HTMLElement | null) => void;
    layout: StickyHeadLayout | null;
} {
    const [table, setTable] = useState<HTMLTableElement | null>(null);
    const [copy, setCopy] = useState<HTMLElement | null>(null);
    const [layout, setLayout] = useState<StickyHeadLayout | null>(null);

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
            const next: StickyHeadLayout = {
                widths: cells.map((cell) => cell.getBoundingClientRect().width),
                width: table.getBoundingClientRect().width,
                height: head.getBoundingClientRect().height,
                scrolls:
                    wrapper.scrollWidth > wrapper.clientWidth + 1 ||
                    wrapper.ownerDocument.activeElement === wrapper,
            };
            setLayout((previous) => (sameLayout(previous, next) ? previous : next));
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
    const scrolls = layout?.scrolls === true;
    useEffect(() => {
        const wrapper = table?.parentElement;
        if (copy == null || wrapper == null || !scrolls) {
            return undefined;
        }
        scrollTo(copy, wrapper.scrollLeft);
        // Only the box the user scrolls leads, the wrapper by default: a scroll event comes a frame
        // after its scroll, so following both ways would pull a fling back to where it was
        const leader: { box: HTMLElement } = { box: wrapper };
        const lead = (box: HTMLElement) => () => {
            leader.box = box;
        };
        const follow = (box: HTMLElement, other: HTMLElement) => () => {
            if (box === leader.box && Math.abs(other.scrollLeft - box.scrollLeft) > 0.5) {
                scrollTo(other, box.scrollLeft);
            }
        };
        const intents = ['pointerdown', 'touchstart', 'wheel', 'keydown', 'focusin'] as const;
        const listeners = [wrapper, copy].map((box) => {
            const other = box === wrapper ? copy : wrapper;
            return { box, onIntent: lead(box), onScroll: follow(box, other) };
        });
        for (const { box, onIntent, onScroll } of listeners) {
            for (const type of intents) {
                box.addEventListener(type, onIntent, { passive: true, capture: true });
            }
            box.addEventListener('scroll', onScroll, { passive: true });
        }
        return () => {
            for (const { box, onIntent, onScroll } of listeners) {
                for (const type of intents) {
                    box.removeEventListener(type, onIntent, { capture: true });
                }
                box.removeEventListener('scroll', onScroll);
            }
        };
    }, [table, copy, scrolls]);

    return { measureTable: setTable, measureCopy: setCopy, layout };
}
