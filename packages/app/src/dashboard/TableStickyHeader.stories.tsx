/**
 * A long `table` widget (decision 0128): 40 rows and six columns, under a bar that sticks to the top
 * of the window, as the app's on a small screen (`--panneau-frame-top`). The table scrolls with the
 * page, and sideways in its wrapper when it is wider than its card. A copy of its header, hidden
 * from screen readers, sticks under the bar once the header has gone under it, and follows the
 * table sideways. At rest, the table is drawn as before.
 */
import type { Meta, StoryObj } from '@storybook/react-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type CSSProperties, useState } from 'react';
import { expect, waitFor, within } from 'storybook/test';

import { createRestAdapter } from '@panneau/data';
import { DataAdapterProvider } from '@panneau/data/query';
import { type Widget, validateDefinition } from '@panneau/protocol';
import { type MockWidget, createMockBackend } from '@panneau/protocol/mock';

import { DASHBOARD_ITEMS, createDashboardDefinition } from '../__fixtures__/dashboard';
import { Dashboard } from './Dashboard';

const SECTIONS = ['News', 'Culture', 'Food', 'Travel', 'Science'];

const PAGES: MockWidget = {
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
};

/** A widget of 40 rows, as wide as the grid (12) or of the default width (6). */
function TableStory({ width }: { width?: number }) {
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
    return (
        <QueryClientProvider client={state.queryClient}>
            <DataAdapterProvider adapter={state.adapter}>
                <Dashboard definition={state.definition} basePath="/panneau" />
            </DataAdapterProvider>
        </QueryClientProvider>
    );
}

const meta = {
    title: 'App/Dashboard/Table sticky header',
    component: TableStory,
    args: { width: 12 },
    decorators: [
        (Story) => (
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
                <Story />
                <div style={{ height: '100vh' }} />
            </div>
        ),
    ],
} satisfies Meta<typeof TableStory>;

export default meta;
type Story = StoryObj<typeof meta>;

const PHONE = {
    viewport: {
        options: {
            iphone: {
                name: 'iPhone',
                styles: { width: '375px', height: '812px' },
                type: 'mobile',
            },
        },
    },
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

/** Scrolls the page to `top`, and waits a frame for the copy of the header to follow. */
async function scrollPage(canvasElement: HTMLElement, top: number) {
    const scroller = canvasElement.ownerDocument.scrollingElement as HTMLElement;
    scroller.scrollTop = top;
    await new Promise((resolve) => requestAnimationFrame(resolve));
}

/**
 * The table, its wrapper, and the copy of its header: one table for screen readers, its markup
 * unchanged; the copy hidden at rest, lying over the header.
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
    await expect(getComputedStyle(copy).visibility).toBe('hidden');
    await expect(copyTable.tHead?.getBoundingClientRect().top).toBe(
        table.tHead?.getBoundingClientRect().top,
    );
    return { table, wrapper, copy, copyTable };
}

/**
 * Scrolls the page past the top of the card: the copy sticks under the bar, its columns on those of
 * the table, opaque, on the card's background, and no row shows between it and the bar.
 */
async function checkStuck(canvasElement: HTMLElement) {
    const { table, wrapper, copy, copyTable } = await findTable(canvasElement);
    // The card: the first box with a background around the table
    let card = table.parentElement as HTMLElement;
    while (getComputedStyle(card).backgroundColor === 'rgba(0, 0, 0, 0)' && card.parentElement) {
        card = card.parentElement;
    }
    const scroller = canvasElement.ownerDocument.scrollingElement as HTMLElement;
    const frameTop = tokenPixels(table, '--panneau-frame-top');
    // The top of the card under the bar, and well into the rows
    await scrollPage(
        canvasElement,
        scroller.scrollTop + card.getBoundingClientRect().top - frameTop + 600,
    );
    await expect(card.getBoundingClientRect().top).toBeLessThan(frameTop);
    await waitFor(() => expect(copy).toHaveAttribute('data-shown'));
    await expect(getComputedStyle(copy).visibility).toBe('visible');
    await expect(Math.round(copy.getBoundingClientRect().top)).toBe(Math.round(frameTop));
    await expect(lefts(copyTable)).toEqual(lefts(table));
    await expect(getComputedStyle(copy).backgroundColor).toBe(
        getComputedStyle(card).backgroundColor,
    );
    // Over the rows, and nothing of them between the bar and the header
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
    // The page carries the vertical scroll: the wrapper never scrolls down
    await expect(wrapper.scrollHeight).toBe(wrapper.clientHeight);
    return { table, wrapper, copy, copyTable, frameTop };
}

/** At the width of a desk, as wide as the grid: the table fits its card. */
export const OnADesk: Story = {
    play: async ({ canvasElement }) => {
        const { wrapper } = await checkStuck(canvasElement);
        await expect(wrapper).not.toHaveAttribute('role');
        await scrollPage(canvasElement, 0);
    },
};

/**
 * At the width of a desk, at the default width of a widget (6): the copy follows the table sideways
 * if it is wider than its card.
 */
export const HalfWidthOnADesk: Story = {
    args: { width: undefined },
    play: async ({ canvasElement }) => {
        const { table, wrapper, copyTable } = await checkStuck(canvasElement);
        if (wrapper.scrollWidth > wrapper.clientWidth) {
            wrapper.scrollLeft = 80;
            await waitFor(() => expect(lefts(copyTable)).toEqual(lefts(table)));
            wrapper.scrollLeft = 0;
        }
        await scrollPage(canvasElement, 0);
    },
};

/**
 * On a phone, the six columns are wider than the card: the wrapper scrolls sideways, and only
 * sideways. With the page scrolled until the top of the card has gone under the bar, the copy of
 * the header stays under the bar and follows the table sideways. The wrapper is a group with the
 * name of the widget, which the keyboard can scroll.
 */
export const OnAPhone: Story = {
    parameters: PHONE,
    globals: { viewport: { value: 'iphone', isRotated: false } },
    play: async ({ canvasElement }) => {
        const { table, wrapper, copyTable } = await checkStuck(canvasElement);
        await expect(wrapper.scrollWidth).toBeGreaterThan(wrapper.clientWidth);
        await expect(wrapper).toHaveAttribute('role', 'group');
        await expect(wrapper).toHaveAttribute('aria-label', 'Pages');
        await expect(wrapper).toHaveAttribute('tabindex', '0');
        wrapper.scrollLeft = 150;
        await waitFor(() => expect(wrapper.scrollLeft).toBeGreaterThan(0));
        await waitFor(() => expect(lefts(copyTable)).toEqual(lefts(table)));
        wrapper.scrollLeft = 0;
        await scrollPage(canvasElement, 0);
    },
};

/** In the dark scheme, the copy keeps the background of the card. */
export const OnAPhoneInTheDark: Story = {
    ...OnAPhone,
    globals: { ...OnAPhone.globals, colorScheme: 'dark' },
};

/** At the end of the table, the copy goes up with its last row rather than hang below it. */
export const AtTheEnd: Story = {
    parameters: PHONE,
    globals: { viewport: { value: 'iphone', isRotated: false } },
    play: async ({ canvasElement }) => {
        const { table, copy } = await findTable(canvasElement);
        const scroller = canvasElement.ownerDocument.scrollingElement as HTMLElement;
        const frameTop = tokenPixels(table, '--panneau-frame-top');
        await scrollPage(
            canvasElement,
            scroller.scrollTop + table.getBoundingClientRect().bottom - frameTop - 10,
        );
        await waitFor(() => expect(copy).toHaveAttribute('data-shown'));
        await expect(copy.getBoundingClientRect().bottom).toBeLessThanOrEqual(
            table.getBoundingClientRect().bottom + 0.5,
        );
        // Under the bar, which stays over it
        const frame = within(canvasElement).getByTestId('frame-top');
        const { left, bottom } = frame.getBoundingClientRect();
        await expect(canvasElement.ownerDocument.elementFromPoint(left + 40, bottom - 2)).toBe(
            frame,
        );
        await scrollPage(canvasElement, 0);
    },
};
