/**
 * The help of a number in a `table` widget: after the number, on its line, smaller, in the tone of
 * the number or muted without one. Sends followed by their date, with numbers grouped as in French.
 */
import type { Meta, StoryObj } from '@storybook/react-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { expect, within } from 'storybook/test';

import { createRestAdapter } from '@panneau/data';
import { DataAdapterProvider } from '@panneau/data/query';
import { type Widget, validateDefinition } from '@panneau/protocol';
import { type MockWidget, createMockBackend } from '@panneau/protocol/mock';

import { DASHBOARD_ITEMS, createDashboardDefinition } from '../__fixtures__/dashboard';
import { Dashboard } from './Dashboard';

const SENDS: MockWidget = {
    columns: [
        { key: 'sent', label: 'Sent' },
        { key: 'opened', label: 'Opened', format: { style: 'percent' } },
    ],
    rows: [
        {
            label: 'Weekly digest',
            url: '/panneau/resources/entries',
            cells: {
                sent: { value: 114385, help: 'Dec 7' },
                opened: { value: 0.412, help: 'Dec 7', tone: 'success' },
            },
            points: [
                { date: '2026-11-30', value: 0.38 },
                { date: '2026-12-07', value: 0.412 },
            ],
        },
        {
            label: 'Product updates',
            cells: {
                sent: { value: 9204, help: 'Nov 27' },
                opened: { value: 0.087, help: 'Nov 27', tone: 'danger' },
            },
        },
        {
            label: 'Archive',
            cells: { sent: { value: 1204871, help: 'Nov 7, 2025' }, opened: 0.3 },
        },
        // No number, a help: a dash and its help, as before
        { label: 'Drafts', cells: { sent: { value: null, help: 'Not sent' }, opened: 0.1 } },
    ],
};

function TableStory({ width }: { width: number }) {
    const [state] = useState(() => {
        const widgets: Widget[] = [{ id: 'sends', type: 'table', label: 'Sends', width }];
        const definition = createDashboardDefinition(widgets, []);
        const backend = createMockBackend({
            definition,
            items: DASHBOARD_ITEMS,
            widgets: { sends: SENDS },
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
    title: 'App/Dashboard/Table cell help',
    component: TableStory,
    globals: { locale: 'fr' },
} satisfies Meta<typeof TableStory>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Reads the value of a token of the theme, as the element's color resolves it. */
function tokenColor(element: HTMLElement, token: string): string {
    const probe = document.createElement('span');
    probe.style.color = `var(${token})`;
    element.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
}

function cellParts(table: HTMLElement, help: string, index = 0) {
    const element = within(table).getAllByText(help)[index];
    const cell = element?.closest('td');
    const value = element?.parentElement?.firstElementChild;
    if (element === undefined || cell === null || cell === undefined) {
        throw new Error(`No help ${help}.`);
    }
    if (!(value instanceof HTMLElement)) {
        throw new Error('No value.');
    }
    return { element, cell, value };
}

async function checkHelps(canvasElement: HTMLElement) {
    const canvas = within(canvasElement);
    const table = await canvas.findByRole('table', { name: 'Sends' });
    for (const help of ['Nov 7, 2025', 'Nov 27']) {
        const { element, cell, value } = cellParts(table, help);
        // The number, a space, then its help: what a screen reader reads
        await expect(cell.textContent).toMatch(new RegExp(`^[\\d\\s\\u202f]+ ${help}$`));
        await expect(element).toHaveClass('panneau-dashboard-cell-help');
        // Smaller and muted, on the line of the number
        await expect(parseFloat(getComputedStyle(element).fontSize)).toBeLessThan(
            parseFloat(getComputedStyle(value).fontSize),
        );
        await expect(getComputedStyle(element).color).toBe(
            tokenColor(cell, '--panneau-color-text-muted'),
        );
        const valueBox = value.getBoundingClientRect();
        const helpBox = element.getBoundingClientRect();
        await expect(helpBox.left).toBeGreaterThanOrEqual(valueBox.right);
        await expect(Math.abs(helpBox.bottom - valueBox.bottom)).toBeLessThan(4);
        // At the end of the column, number and help together
        await expect(Math.abs(cell.getBoundingClientRect().right - helpBox.right)).toBeLessThan(
            parseFloat(getComputedStyle(cell).paddingRight) + 1,
        );
    }
    // A number with a tone: its help keeps the tone
    for (const help of ['Dec 7', 'Nov 27']) {
        const { element, value } = cellParts(table, help, 1);
        await expect(getComputedStyle(element).color).toBe(getComputedStyle(value).color);
        await expect(getComputedStyle(element).color).not.toBe(
            tokenColor(element, '--panneau-color-text-muted'),
        );
    }
    // No number: a dash, then its help
    await expect(cellParts(table, 'Not sent').cell.textContent).toBe('— Not sent');
}

/** Numbers and helps of different lengths, in a column at the end. */
export const HelpAfterTheNumber: Story = {
    args: { width: 8 },
    play: async ({ canvasElement }) => {
        await checkHelps(canvasElement);
    },
};

/** In a narrow widget, the table scrolls rather than break a number from its help. */
export const NarrowColumn: Story = {
    args: { width: 3 },
    play: async ({ canvasElement }) => {
        await checkHelps(canvasElement);
    },
};
