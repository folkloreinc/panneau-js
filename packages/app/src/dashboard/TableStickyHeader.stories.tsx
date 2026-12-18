/**
 * A long `table` widget (decision 0128): 40 rows and six columns, under a bar that sticks to the top
 * of the window, as the app's on a small screen (`--panneau-frame-top`). The table scrolls with the
 * page, and sideways in its wrapper when it is wider than its card. A copy of its header, hidden
 * from screen readers, lies on the header, sticks under the bar, and scrolls sideways with the
 * table, both ways.
 */
import type { Meta, StoryObj } from '@storybook/react-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type CSSProperties, useEffect, useState } from 'react';
import { RouterProvider } from 'react-aria-components';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { ActionRunnerProvider } from '@panneau/actions';
import { createRestAdapter } from '@panneau/data';
import { DataAdapterProvider } from '@panneau/data/query';
import { type Widget, validateDefinition } from '@panneau/protocol';
import { type MockWidget, createMockBackend } from '@panneau/protocol/mock';

import { DASHBOARD_ITEMS, createDashboardDefinition } from '../__fixtures__/dashboard';
import { AppLayout } from '../shell/AppLayout';
import { Dashboard } from './Dashboard';
import { TableWidget } from './widgets/TableWidget';

const SECTIONS = ['News', 'Culture', 'Food', 'Travel', 'Science'];

const PAGES = {
    columns: [
        { key: 'views', label: 'Views' },
        { key: 'visitors', label: 'Visitors' },
        { key: 'time', label: 'Average time', format: { style: 'unit', unit: 'second' } },
        { key: 'depth', label: 'Scroll depth', format: { style: 'percent' } },
        { key: 'shares', label: 'Shares' },
        { key: 'section', label: 'Section', type: 'text' },
    ],
    rows: Array.from({ length: 40 }, (_, index) => ({
        label: `Article ${String(index + 1)}`,
        url: '/panneau/resources/entries',
        cells: {
            views: 120000 - index * 2750,
            visitors: 84000 - index * 1900,
            time: 40 + ((index * 7) % 90),
            depth: 0.3 + ((index * 13) % 60) / 100,
            shares: 900 - index * 20,
            section: SECTIONS[index % SECTIONS.length] ?? '',
        },
    })),
} satisfies MockWidget;

/**
 * A widget of 40 rows, as wide as the grid (12) or of the default width (6): under a bar of the
 * story, or in the app's layout, under its own bar.
 */
function TableStory({ width, inApp = false }: { width?: number; inApp?: boolean }) {
    const [state] = useState(() => {
        const widgets: Widget[] = [
            { id: 'pages', type: 'table', label: 'Pages', width, settings: { maxRows: 40 } },
        ];
        const definition = createDashboardDefinition(widgets, []);
        const backend = createMockBackend({
            definition,
            items: DASHBOARD_ITEMS,
            widgets: { pages: PAGES },
        });
        const parsed = validateDefinition(definition);
        if (!parsed.success) {
            throw new Error('Invalid definition.');
        }
        return {
            definition: parsed.data,
            adapter: createRestAdapter({ baseUrl: '/panneau/api', fetch: backend.fetch }),
            queryClient: new QueryClient({ defaultOptions: { queries: { retry: false } } }),
        };
    });
    const dashboard = <Dashboard definition={state.definition} basePath="/panneau" />;
    return (
        <QueryClientProvider client={state.queryClient}>
            <DataAdapterProvider adapter={state.adapter}>
                {inApp ? (
                    <RouterProvider navigate={() => undefined}>
                        <ActionRunnerProvider adapter={state.adapter}>
                            <AppLayout
                                definition={state.definition}
                                basePath="/panneau"
                                route={{ name: 'home' }}
                                colorScheme="light"
                                onColorSchemeChange={() => undefined}
                            >
                                {dashboard}
                            </AppLayout>
                        </ActionRunnerProvider>
                    </RouterProvider>
                ) : (
                    <div style={{ '--panneau-frame-top': '3rem' } as CSSProperties}>
                        <div
                            data-testid="frame-top"
                            style={{
                                position: 'sticky',
                                top: 0,
                                zIndex: 3,
                                height: '3rem',
                                background: 'var(--panneau-color-surface-sunken)',
                            }}
                        />
                        {dashboard}
                    </div>
                )}
                <div style={{ height: '100vh' }} />
            </DataAdapterProvider>
        </QueryClientProvider>
    );
}

const meta = {
    title: 'App/Dashboard/Table sticky header',
    component: TableStory,
    args: { width: 12 },
} satisfies Meta<typeof TableStory>;

export default meta;
type Story = StoryObj<typeof meta>;

const VIEWPORTS = {
    viewport: {
        options: {
            desk: { name: 'Desk', styles: { width: '1280px', height: '800px' }, type: 'desktop' },
            laptop: {
                name: 'Laptop',
                styles: { width: '1024px', height: '768px' },
                type: 'desktop',
            },
            iphone: {
                name: 'iPhone',
                styles: { width: '375px', height: '812px' },
                type: 'mobile',
            },
        },
    },
};
const DESK = {
    parameters: VIEWPORTS,
    globals: { viewport: { value: 'desk', isRotated: false } },
};
const PHONE = {
    parameters: VIEWPORTS,
    globals: { viewport: { value: 'iphone', isRotated: false } },
};

/** The height of a token of length, as the element resolves it, in pixels. */
function tokenPixels(element: Element, token: string): number {
    const probe = element.ownerDocument.createElement('span');
    probe.style.position = 'absolute';
    probe.style.height = `var(${token})`;
    element.append(probe);
    const height = probe.getBoundingClientRect().height;
    probe.remove();
    return height;
}

/** The left edges of the cells of the header of a table, rounded. */
function lefts(table: HTMLTableElement): number[] {
    return Array.from(table.tHead?.rows[0]?.cells ?? []).map((cell) =>
        Math.round(cell.getBoundingClientRect().left),
    );
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

/**
 * Scrolls `box` sideways to `left` at once, and waits until both boxes of the table are there.
 * Every scroll event of either box on the way already finds it there: neither box went through
 * the positions of an animation.
 */
async function scrollBothTo(box: HTMLElement, other: HTMLElement, left: number) {
    const positions: number[] = [];
    const record = (event: Event) => positions.push((event.target as HTMLElement).scrollLeft);
    for (const element of [box, other]) {
        element.addEventListener('scroll', record);
    }
    box.scrollTo({ left, behavior: 'instant' });
    await waitFor(() => {
        expect(Math.abs(box.scrollLeft - left)).toBeLessThan(1);
        expect(Math.abs(other.scrollLeft - left)).toBeLessThan(1);
    });
    for (const element of [box, other]) {
        element.removeEventListener('scroll', record);
    }
    await expect(positions.filter((position) => Math.abs(position - left) >= 1)).toEqual([]);
}

/** Scrolls the page to `top`, and waits a frame. */
async function scrollPage(canvasElement: HTMLElement, top: number) {
    const scroller = canvasElement.ownerDocument.scrollingElement as HTMLElement;
    scroller.scrollTop = top;
    await nextFrame();
}

/**
 * The table, its wrapper, and the copy of its header: one table for screen readers, its markup
 * unchanged; the copy out of the tab order, lying on the header, its columns on the table's.
 */
async function findTable(canvasElement: HTMLElement) {
    const canvas = within(canvasElement);
    const table = (await canvas.findByRole('table', { name: 'Pages' })) as HTMLTableElement;
    await expect(within(table).getAllByRole('row')).toHaveLength(41);
    await expect(canvas.getAllByRole('table')).toEqual([table]);
    await expect(within(table).getByRole('columnheader', { name: 'Views' })).toHaveAttribute(
        'scope',
        'col',
    );
    const wrapper = table.parentElement as HTMLElement;
    const copy = await waitFor(() => {
        const element = wrapper.previousElementSibling;
        if (!(element instanceof HTMLElement)) {
            throw new Error('No copy of the header yet.');
        }
        return element;
    });
    const copyTable = copy.querySelector('table') as HTMLTableElement;
    await expect(copy).toHaveAttribute('aria-hidden', 'true');
    await expect(copy).toHaveAttribute('tabindex', '-1');
    await expect(copyTable.tHead?.getBoundingClientRect().top).toBe(
        table.tHead?.getBoundingClientRect().top,
    );
    await waitFor(() => expect(lefts(copyTable)).toEqual(lefts(table)));
    return { table, wrapper, copy, copyTable };
}

/**
 * Scrolls the page until the top of the card has gone under the bar: the copy sticks under the
 * bar, its columns on those of the table, opaque, on the card's background, and no row shows
 * between it and the bar. The page carries the vertical scroll: the wrapper never scrolls down.
 */
async function checkStuck(canvasElement: HTMLElement) {
    const found = await findTable(canvasElement);
    const { table, wrapper, copy, copyTable } = found;
    // The card: the first box with a background around the table
    let card = table.parentElement as HTMLElement;
    while (getComputedStyle(card).backgroundColor === 'rgba(0, 0, 0, 0)' && card.parentElement) {
        card = card.parentElement;
    }
    const scroller = canvasElement.ownerDocument.scrollingElement as HTMLElement;
    const frameTop = tokenPixels(table, '--panneau-frame-top');
    await scrollPage(
        canvasElement,
        scroller.scrollTop + card.getBoundingClientRect().top - frameTop + 600,
    );
    await expect(card.getBoundingClientRect().top).toBeLessThan(frameTop);
    await expect(Math.round(copy.getBoundingClientRect().top)).toBe(Math.round(frameTop));
    await expect(lefts(copyTable)).toEqual(lefts(table));
    await expect(getComputedStyle(copy).backgroundColor).toBe(
        getComputedStyle(card).backgroundColor,
    );
    const views = within(copyTable).getByText('Views');
    const box = views.getBoundingClientRect();
    await expect(
        canvasElement.ownerDocument.elementFromPoint(box.left + box.width / 2, box.top + 2),
    ).toBe(views.closest('th'));
    const band = canvasElement.ownerDocument.elementFromPoint(
        box.left + box.width / 2,
        frameTop + 1,
    );
    await expect(band?.closest('tbody')).toBeNull();
    await expect(wrapper.scrollHeight).toBe(wrapper.clientHeight);
    return found;
}

/**
 * Scrolls `driven` sideways frame after frame, as a fling does, from the start: it never goes back,
 * and the other box follows it.
 */
async function fling(driven: HTMLElement, other: HTMLElement) {
    driven.scrollLeft = 0;
    other.scrollLeft = 0;
    await nextFrame();
    // About 40 frames to the end, whatever the width to scroll
    const max = driven.scrollWidth - driven.clientWidth;
    const step = Math.max(1, Math.ceil(max / 40));
    const positions: number[] = [];
    for (let frame = 0; frame < 40; frame += 1) {
        driven.scrollLeft += step;
        await nextFrame();
        positions.push(driven.scrollLeft);
    }
    await expect(
        positions.every((left, index) => index === 0 || left >= (positions[index - 1] ?? 0)),
    ).toBe(true);
    await expect(driven.scrollLeft).toBeGreaterThan(max * 0.9);
    await waitFor(() => expect(Math.abs(other.scrollLeft - driven.scrollLeft)).toBeLessThan(1));
}

/** At the width of a desk, as wide as the grid: the table fits its card. */
export const OnADesk: Story = {
    ...DESK,
    play: async ({ canvasElement }) => {
        const { wrapper, copy } = await checkStuck(canvasElement);
        await expect(wrapper.scrollWidth).toBe(wrapper.clientWidth);
        await expect(wrapper).not.toHaveAttribute('role');
        await expect(copy).not.toHaveAttribute('data-scrolls');
        await scrollPage(canvasElement, 0);
    },
};

/**
 * At the width of a small desk (1024px), at the default width of a widget (6): the six columns are
 * wider than the card, and the copy scrolls sideways with the table, both ways. (At 1280px, they
 * fit.)
 */
export const HalfWidthOnADesk: Story = {
    parameters: VIEWPORTS,
    globals: { viewport: { value: 'laptop', isRotated: false } },
    args: { width: undefined },
    play: async ({ canvasElement }) => {
        const { table, wrapper, copy, copyTable } = await checkStuck(canvasElement);
        await expect(wrapper.scrollWidth).toBeGreaterThan(wrapper.clientWidth);
        await fling(wrapper, copy);
        await expect(lefts(copyTable)).toEqual(lefts(table));
        await fling(copy, wrapper);
        await expect(lefts(copyTable)).toEqual(lefts(table));
        wrapper.scrollLeft = 0;
        await scrollPage(canvasElement, 0);
    },
};

/**
 * On a phone, the six columns are wider than the card: the wrapper scrolls sideways, and only
 * sideways. With the page scrolled until the top of the card has gone under the bar, the copy of
 * the header stays under the bar, and a swipe on the table or on the copy scrolls both, whichever
 * moved last leading. A click on the copy doesn't focus it. The wrapper is a group with the name of
 * the widget, which the keyboard can focus and scroll, its ring drawn over the copy.
 */
export const OnAPhone: Story = {
    ...PHONE,
    play: async ({ canvasElement }) => {
        const { table, wrapper, copy, copyTable } = await checkStuck(canvasElement);
        await expect(wrapper.scrollWidth).toBeGreaterThan(wrapper.clientWidth);
        await expect(wrapper).toHaveAttribute('role', 'group');
        await expect(wrapper).toHaveAttribute('aria-label', 'Pages');
        await expect(wrapper).toHaveAttribute('tabindex', '0');
        await expect(copy).toHaveAttribute('data-scrolls');
        await fling(wrapper, copy);
        await expect(lefts(copyTable)).toEqual(lefts(table));
        await fling(copy, wrapper);
        await expect(lefts(copyTable)).toEqual(lefts(table));
        // Right after the copy led, the wrapper scrolled without a touch or a wheel (find in page,
        // a screen reader, `scrollIntoView`, a fling still gliding): the copy follows it
        wrapper.scrollLeft = 30;
        await waitFor(() => expect(Math.abs(copy.scrollLeft - 30)).toBeLessThan(1));
        await expect(lefts(copyTable)).toEqual(lefts(table));
        // A click on the stuck header doesn't focus it
        const focused = canvasElement.ownerDocument.activeElement;
        await userEvent.click(within(copyTable).getByText('Visitors'));
        await expect(canvasElement.ownerDocument.activeElement).toBe(focused);
        await expect(copy.contains(canvasElement.ownerDocument.activeElement)).toBe(false);
        // From the keyboard, the wrapper takes the focus, its ring drawn over the copy
        wrapper.scrollLeft = 0;
        await scrollPage(canvasElement, 0);
        for (let tabs = 0; tabs < 60 && !wrapper.matches(':focus'); tabs += 1) {
            await userEvent.tab();
        }
        await expect(wrapper).toHaveFocus();
        const frame = wrapper.parentElement as HTMLElement;
        const ring = getComputedStyle(frame, '::after');
        await expect(ring.borderTopStyle).toBe('solid');
        await expect(Number(ring.zIndex)).toBeGreaterThan(Number(getComputedStyle(copy).zIndex));
        await expect(ring.top.startsWith('-')).toBe(true);
        wrapper.blur();
    },
};

/**
 * Under a host stylesheet that makes every scroll smooth (`* { scroll-behavior: smooth }`), and a
 * smooth style on each box, over the component's stylesheet: the sync moves the other box at once, rather than start an animation it would take for a move of the
 * user's, and both boxes end where the table was scrolled.
 */
export const UnderSmoothScrolling: Story = {
    ...PHONE,
    decorators: [
        (Story) => (
            <>
                <style>{'* { scroll-behavior: smooth; }'}</style>
                <Story />
            </>
        ),
    ],
    play: async ({ canvasElement }) => {
        const { table, wrapper, copy, copyTable } = await findTable(canvasElement);
        await expect(wrapper.scrollWidth).toBeGreaterThan(wrapper.clientWidth);
        // Also as a style on each box, over the stylesheet of the component
        for (const box of [wrapper, copy]) {
            box.style.scrollBehavior = 'smooth';
        }
        const target = Math.min(150, wrapper.scrollWidth - wrapper.clientWidth);
        await scrollBothTo(wrapper, copy, target);
        await expect(lefts(copyTable)).toEqual(lefts(table));
        await scrollBothTo(copy, wrapper, 20);
        // The style of each box, as it was
        await expect(wrapper.style.scrollBehavior).toBe('smooth');
        await expect(copy.style.scrollBehavior).toBe('smooth');
        for (const box of [wrapper, copy]) {
            box.style.scrollBehavior = '';
        }
        wrapper.scrollTo({ left: 0, behavior: 'instant' });
    },
};

/** In the dark scheme, the copy keeps the background of the card. */
export const OnAPhoneInTheDark: Story = {
    ...OnAPhone,
    globals: { ...OnAPhone.globals, colorScheme: 'dark' },
};

/**
 * When the columns change widths without the table changing its own (a font that loads, the
 * numbers of a refetch), the copy follows them.
 */
export const ColumnsThatChange: Story = {
    ...DESK,
    play: async ({ canvasElement }) => {
        const { table, copyTable } = await findTable(canvasElement);
        const width = table.getBoundingClientRect().width;
        const before = lefts(table);
        const cell = table.tBodies[0]?.rows[0]?.cells[6];
        if (cell === undefined) {
            throw new Error('No cell of text.');
        }
        cell.textContent = 'A section with a much longer name';
        await waitFor(() => expect(lefts(table)).not.toEqual(before));
        await expect(table.getBoundingClientRect().width).toBe(width);
        await waitFor(() => expect(lefts(copyTable)).toEqual(lefts(table)));
    },
};

/**
 * In the app's layout on a phone, at the end of the table: the copy goes up with its last row
 * rather than hang below it, and the app's bar stays over it.
 */
export const AtTheEndInTheApp: Story = {
    ...PHONE,
    args: { inApp: true },
    play: async ({ canvasElement }) => {
        const { table, copy } = await findTable(canvasElement);
        const scroller = canvasElement.ownerDocument.scrollingElement as HTMLElement;
        const frameTop = tokenPixels(table, '--panneau-frame-top');
        await expect(frameTop).toBeGreaterThan(0);
        await scrollPage(
            canvasElement,
            scroller.scrollTop + table.getBoundingClientRect().bottom - frameTop - 10,
        );
        await expect(copy.getBoundingClientRect().bottom).toBeLessThanOrEqual(
            table.getBoundingClientRect().bottom + 0.5,
        );
        // The bar of the app, over the copy that goes up under it
        const open = within(canvasElement).getByRole('button', { name: 'Open the menu' });
        let bar: HTMLElement | null = open;
        while (bar !== null && getComputedStyle(bar).position !== 'sticky') {
            bar = bar.parentElement;
        }
        const { left, bottom } = (bar as HTMLElement).getBoundingClientRect();
        await expect(copy.getBoundingClientRect().top).toBeLessThan(bottom);
        const hit = canvasElement.ownerDocument.elementFromPoint(left + 200, bottom - 2);
        await expect(bar?.contains(hit)).toBe(true);
        await scrollPage(canvasElement, 0);
    },
};

/** The event that adds a column to the table of `ColumnAddedWithTheFocus`. */
const ADD_COLUMN = 'panneau-story-add-column';

/** The table widget alone, which gets a seventh column on `ADD_COLUMN`. */
function GrowingTable() {
    const [definition] = useState(() => {
        const parsed = validateDefinition(createDashboardDefinition([], []));
        if (!parsed.success) {
            throw new Error('Invalid definition.');
        }
        return parsed.data;
    });
    const [added, setAdded] = useState(false);
    useEffect(() => {
        const add = () => setAdded(true);
        document.addEventListener(ADD_COLUMN, add);
        return () => document.removeEventListener(ADD_COLUMN, add);
    }, []);
    const columns = [...PAGES.columns, ...(added ? [{ key: 'clicks', label: 'Clicks' }] : [])];
    const rows = PAGES.rows.map((row) => ({
        ...row,
        cells: { ...row.cells, clicks: 12 },
    }));
    return (
        <TableWidget
            widget={{ id: 'pages', type: 'table', label: 'Pages', settings: { maxRows: 40 } }}
            data={{ columns, rows }}
            definition={definition}
        />
    );
}

/**
 * A column added while the wrapper has the keyboard's focus (a refetch): the wrapper keeps the
 * focus, its role and its tab stop while the new columns are measured, and the copy comes back
 * with them.
 */
export const ColumnAddedWithTheFocus: StoryObj<typeof GrowingTable> = {
    ...PHONE,
    render: () => <GrowingTable />,
    play: async ({ canvasElement }) => {
        const { table, wrapper } = await findTable(canvasElement);
        await waitFor(() => expect(wrapper).toHaveAttribute('tabindex', '0'));
        for (let tabs = 0; tabs < 60 && !wrapper.matches(':focus'); tabs += 1) {
            await userEvent.tab();
        }
        await expect(wrapper).toHaveFocus();
        // Never, even for a render, without its tab stop or its role
        const removed: string[] = [];
        const watcher = new MutationObserver((records) => {
            for (const record of records) {
                if (record.attributeName !== null && !wrapper.hasAttribute(record.attributeName)) {
                    removed.push(record.attributeName);
                }
            }
        });
        watcher.observe(wrapper, { attributes: true, attributeFilter: ['tabindex', 'role'] });
        document.dispatchEvent(new Event(ADD_COLUMN));
        await within(table).findByRole('columnheader', { name: 'Clicks' });
        await expect(wrapper).toHaveFocus();
        await expect(wrapper).toHaveAttribute('role', 'group');
        // The copy, with the new column, on the table's
        await waitFor(() => {
            const copyTable = wrapper.previousElementSibling?.querySelector('table');
            if (!(copyTable instanceof HTMLTableElement)) {
                throw new Error('No copy yet.');
            }
            expect(lefts(copyTable)).toEqual(lefts(table));
            expect(lefts(copyTable)).toHaveLength(8);
        });
        watcher.disconnect();
        await expect(removed).toEqual([]);
        await expect(wrapper).toHaveFocus();
        wrapper.blur();
    },
};
