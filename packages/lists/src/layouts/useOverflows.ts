import { useEffect, useState } from 'react';

/**
 * Whether a table is wider than its parent, which then scrolls it sideways: the table of a list, and
 * that of a table widget of a dashboard. Without ResizeObserver (jsdom), the table fits.
 */
export function useOverflows(): [overflows: boolean, ref: (table: HTMLElement | null) => void] {
    const [table, setTable] = useState<HTMLElement | null>(null);
    const [overflows, setOverflows] = useState(false);
    useEffect(() => {
        const container = table?.parentElement;
        if (table === null || container == null || typeof ResizeObserver === 'undefined') {
            return undefined;
        }
        const observer = new ResizeObserver(() => {
            setOverflows(table.offsetWidth > container.clientWidth + 1);
        });
        observer.observe(container);
        observer.observe(table);
        return () => observer.disconnect();
    }, [table]);
    return [overflows, setTable];
}
