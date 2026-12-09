/**
 * The help of a number in a `table` widget: after the number, on its line, smaller and muted. A
 * panel of statistics whose sends are followed by the date of the send, in French.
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
        { key: 'sent', label: 'Envois' },
        { key: 'opened', label: 'Ouvertures', format: { style: 'percent' } },
    ],
    rows: [
        {
            label: 'Infolettre du matin',
            url: '/panneau/resources/entries',
            cells: {
                sent: { value: 114385, help: 'le 7 déc.' },
                opened: { value: 0.412, help: 'le 7 déc.', tone: 'success' },
            },
            points: [
                { date: '2026-11-30', value: 0.38 },
                { date: '2026-12-07', value: 0.412 },
            ],
        },
        {
            label: 'Infolettre de la fin de semaine',
            cells: {
                sent: { value: 9204, help: 'le 27 nov.' },
                opened: { value: 0.087, help: 'le 27 nov.', tone: 'danger' },
            },
        },
        {
            label: 'Infolettre des archives',
            cells: { sent: { value: 1204871, help: 'le 7 nov. 2025' }, opened: 0.3 },
        },
        // No number: no help, as before (a missing cell is empty)
        { label: 'Infolettre à venir', cells: { opened: null } },
    ],
};

function TableStory({ width }: { width: number }) {
    const [state] = useState(() => {
        const widgets: Widget[] = [{ id: 'sends', type: 'table', label: 'Envois', width }];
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

async function checkHelps(canvasElement: HTMLElement) {
    const canvas = within(canvasElement);
    const table = await canvas.findByRole('table', { name: 'Envois' });
    for (const help of ['le 7 nov. 2025', 'le 27 nov.']) {
        const element = within(table).getAllByText(help)[0];
        if (element === undefined) {
            throw new Error(`No help ${help}.`);
        }
        const cell = element.closest('td');
        const value = element.parentElement?.firstElementChild;
        if (cell === null || !(value instanceof HTMLElement)) {
            throw new Error('No cell.');
        }
        // The number, a space, then its help: what a screen reader reads
        await expect(cell.textContent).toMatch(new RegExp(`^[\\d\\s\\u202f]+ ${help}$`));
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
    // A cell without a number has no help
    await expect(within(table).getAllByText(/^le 7 déc\.$/)).toHaveLength(2);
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
