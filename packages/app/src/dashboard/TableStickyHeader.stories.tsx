/**
 * A long `table` widget (decision 0128): 40 rows and six columns, under a bar that sticks to the top
 * of the window, as the app's on a small screen (`--panneau-frame-top`). Its header stays in view:
 * under the bar while the table scrolls with the page, or at the top of its own box when the table
 * is wider than its card and scrolls sideways, on a phone.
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

function TableStory() {
    const [state] = useState(() => {
        const widgets: Widget[] = [
            { id: 'pages', type: 'table', label: 'Pages', width: 12, settings: { maxRows: 40 } },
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
    decorators: [
        (Story) => (
            <div style={{ '--panneau-frame-top': '3rem' } as CSSProperties}>
                <div
                    data-testid="frame-top"
                    style={{
                        position: 'sticky',
                        top: 0,
                        zIndex: 2,
                        height: '3rem',
                        background: 'var(--panneau-color-surface-sunken)',
                    }}
                />
                <Story />
                <div style={{ height: '50vh' }} />
            </div>
        ),
    ],
} satisfies Meta<typeof TableStory>;

export default meta;
type Story = StoryObj<typeof meta>;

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

async function findTable(canvasElement: HTMLElement) {
    const canvas = within(canvasElement);
    const table = await canvas.findByRole('table', { name: 'Pages' });
    await expect(within(table).getAllByRole('row')).toHaveLength(41);
    const header = within(table).getByRole('columnheader', { name: 'Views' });
    await expect(getComputedStyle(header).position).toBe('sticky');
    // Opaque, on the background of its card
    let card = table.parentElement;
    while (card !== null && getComputedStyle(card).backgroundColor === 'rgba(0, 0, 0, 0)') {
        card = card.parentElement;
    }
    await expect(card).not.toBeNull();
    await expect(getComputedStyle(header).backgroundColor).toBe(
        getComputedStyle(card as HTMLElement).backgroundColor,
    );
    return { table, header };
}

/** What shows at the middle of an element: the element itself, or what is over it. */
function topmostAt(element: HTMLElement): Element | null {
    const { left, top, width, height } = element.getBoundingClientRect();
    return element.ownerDocument.elementFromPoint(left + width / 2, top + height / 2);
}

/**
 * At the width of a desk, the table fits its card and scrolls with the page: its header sticks
 * under the bar, opaque, over the rows that pass under it.
 */
export const OnADesk: Story = {
    play: async ({ canvasElement }) => {
        const { table, header } = await findTable(canvasElement);
        await expect(table.parentElement).not.toHaveAttribute('data-overflows');
        const scroller = canvasElement.ownerDocument.scrollingElement as HTMLElement;
        const stuckAt =
            tokenPixels(table, '--panneau-frame-top') + tokenPixels(table, '--panneau-space-2');
        scroller.scrollTop += table.getBoundingClientRect().top + 600;
        await waitFor(() =>
            expect(Math.round(header.getBoundingClientRect().top)).toBe(Math.round(stuckAt)),
        );
        // The header shows over the rows, and no row shows between it and the bar
        await expect(header.contains(topmostAt(header))).toBe(true);
        const frame = within(canvasElement).getByTestId('frame-top');
        const { bottom } = frame.getBoundingClientRect();
        const gap = canvasElement.ownerDocument.elementFromPoint(
            header.getBoundingClientRect().left + 10,
            (bottom + header.getBoundingClientRect().top) / 2,
        );
        await expect(gap?.closest('tbody')).toBeNull();
        scroller.scrollTop = 0;
    },
};

/**
 * On a phone, the six columns are wider than the card: the table scrolls sideways in its own box,
 * as high as the window at most, where its header sticks at the top while the rows scroll.
 */
export const OnAPhone: Story = {
    parameters: {
        viewport: {
            options: {
                iphone: {
                    name: 'iPhone',
                    styles: { width: '375px', height: '812px' },
                    type: 'mobile',
                },
            },
        },
    },
    globals: { viewport: { value: 'iphone', isRotated: false } },
    play: async ({ canvasElement }) => {
        const { table, header } = await findTable(canvasElement);
        const box = table.parentElement as HTMLElement;
        await waitFor(() => expect(box).toHaveAttribute('data-overflows'));
        await expect(box.clientHeight).toBeLessThan(table.offsetHeight);
        // Sideways, the table still scrolls
        box.scrollLeft = 200;
        await waitFor(() => expect(box.scrollLeft).toBeGreaterThan(0));
        box.scrollLeft = 0;
        // Down, its header stays at the top of the box, over the rows
        box.scrollTop = 600;
        await waitFor(() => expect(box.scrollTop).toBeGreaterThan(0));
        await expect(
            Math.round(header.getBoundingClientRect().top - box.getBoundingClientRect().top),
        ).toBe(0);
        await expect(header.contains(topmostAt(header))).toBe(true);
        box.scrollTop = 0;
    },
};

/** In the dark scheme, the header keeps the background of the card. */
export const OnAPhoneInTheDark: Story = {
    ...OnAPhone,
    globals: { ...OnAPhone.globals, colorScheme: 'dark' },
};
