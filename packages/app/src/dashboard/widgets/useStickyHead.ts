import { useEffect, useState } from 'react';

/** The columns of a table's header, as drawn: what its copy needs to line up with it. */
export interface StickyHeadLayout {
    /** The width of each cell of the header, in pixels. */
    widths: number[];
    /** The width of the table. */
    width: number;
    /** The height of the header. */
    height: number;
    /** Whether the table is wider than its wrapper, which then scrolls it sideways. */
    overflows: boolean;
}

function sameLayout(a: StickyHeadLayout | null, b: StickyHeadLayout): boolean {
    return (
        a !== null &&
        a.width === b.width &&
        a.height === b.height &&
        a.overflows === b.overflows &&
        a.widths.length === b.widths.length &&
        a.widths.every((width, index) => width === b.widths[index])
    );
}

/**
 * A copy of the header of a table that sticks under the top of the window while the table scrolls
 * with the page. The table's wrapper keeps the sideways scroll (a scroll container, which the
 * table's own header could not stick out of), and the copy follows it. The copy shows only once the
 * header has gone under the top of the window, so a table at rest is drawn as it is.
 *
 * Returns refs for the table and for the copy, and the layout of the header, `null` until it is
 * measured (without ResizeObserver, as in jsdom, there is no copy).
 */
export function useStickyHead(): {
    measureTable: (table: HTMLTableElement | null) => void;
    measureCopy: (copy: HTMLElement | null) => void;
    layout: StickyHeadLayout | null;
} {
    const [table, setTable] = useState<HTMLTableElement | null>(null);
    const [copy, setCopy] = useState<HTMLElement | null>(null);
    const [layout, setLayout] = useState<StickyHeadLayout | null>(null);

    // The widths of the columns, the height of the header, and whether the table overflows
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
        const observer = new ResizeObserver(() => {
            const cells = Array.from(head.rows[0]?.cells ?? []);
            const next: StickyHeadLayout = {
                widths: cells.map((cell) => cell.getBoundingClientRect().width),
                width: table.getBoundingClientRect().width,
                height: head.getBoundingClientRect().height,
                overflows: wrapper.scrollWidth > wrapper.clientWidth + 1,
            };
            setLayout((previous) => (sameLayout(previous, next) ? previous : next));
        });
        observer.observe(table);
        observer.observe(wrapper);
        return () => observer.disconnect();
    }, [table]);

    // The copy follows the sideways scroll of the wrapper, and shows once the header is under the
    // top of the window: its row then sits lower than the header's
    useEffect(() => {
        const wrapper = table?.parentElement;
        const head = table?.tHead;
        const copyTable = copy?.querySelector('table');
        if (copy == null || wrapper == null || head == null || copyTable == null) {
            return undefined;
        }
        const update = () => {
            copyTable.style.transform = `translateX(${String(-wrapper.scrollLeft)}px)`;
            const copyTop = copyTable.getBoundingClientRect().top;
            copy.toggleAttribute('data-shown', copyTop > head.getBoundingClientRect().top + 0.5);
        };
        update();
        // In capture, to hear the scroll of the page, of a panel, and of the wrapper
        window.addEventListener('scroll', update, { capture: true, passive: true });
        window.addEventListener('resize', update, { passive: true });
        return () => {
            window.removeEventListener('scroll', update, { capture: true });
            window.removeEventListener('resize', update);
        };
    }, [table, copy, layout]);

    return { measureTable: setTable, measureCopy: setCopy, layout };
}
