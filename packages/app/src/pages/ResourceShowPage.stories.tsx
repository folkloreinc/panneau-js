/**
 * The page of an item, for a resource with `"open": "show"` (decision 0123): its title, its
 * actions and its period in the header, its widgets in the grid of a dashboard, then its fields,
 * from the mock backend of `@panneau/protocol`.
 */
import type { Meta, StoryObj } from '@storybook/react-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { RouterProvider } from 'react-aria-components';
import { expect, waitFor, within } from 'storybook/test';

import { ActionRunnerProvider } from '@panneau/actions';
import { PanneauProvider, createMemoryRouter } from '@panneau/core';
import { resolveResource } from '@panneau/core/internal';
import { createRestAdapter } from '@panneau/data';
import { DataAdapterProvider } from '@panneau/data/query';
import { type DefinitionInput, type ResourceInput, validateDefinition } from '@panneau/protocol';
import { type MockWidget, createMockBackend } from '@panneau/protocol/mock';

import { PageRouteContext } from '../pageRoute';
import { ResourceShowPage } from './ResourceShowPage';

const SHOW = {
    widgets: [
        { id: 'views', type: 'stat', label: 'Views', width: 4 },
        { id: 'readers', type: 'stat', label: 'Readers', width: 4 },
        { id: 'time', type: 'stat', label: 'Reading time', width: 4 },
        { id: 'per-day', type: 'series', label: 'Views per day', width: 8 },
        { id: 'sources', type: 'breakdown', label: 'Sources', width: 4 },
    ],
    period: { options: ['7d', '30d', '90d', 'year'], default: '30d' },
} satisfies ResourceInput['show'];

/** The days of the week before today, for the points of a series. */
const days = () =>
    Array.from({ length: 7 }, (_, index) => {
        const day = new Date();
        day.setDate(day.getDate() - 6 + index);
        return day.toISOString().slice(0, 10);
    });

const DATA: Record<string, MockWidget> = {
    views: { value: 12480, help: 'Page views' },
    readers: { value: 8215 },
    time: { value: 94, format: { style: 'unit', unit: 'second' } },
    'per-day': () => {
        const points = days().map((date, index) => ({ date, value: 1200 + index * 140 }));
        return {
            period: 'day',
            points,
            total: points.reduce((sum, point) => sum + point.value, 0),
        };
    },
    sources: {
        items: [
            { key: 'search', label: 'Search', value: 5120 },
            { key: 'social', label: 'Social', value: 3890 },
            { key: 'newsletter', label: 'Newsletter', value: 1740 },
        ],
        total: 12480,
        other: 1730,
    },
};

const problem = (status: number, title: string) =>
    new Response(JSON.stringify({ title, status }), {
        status,
        headers: { 'Content-Type': 'application/problem+json' },
    });

interface ShowStoryProps {
    /** The `show` of the resource; `null` for none, the page of the item's fields. */
    show?: ResourceInput['show'] | null;
    /** The id of the item: `1` exists, `2` can't be viewed, others don't exist. */
    id?: string;
    data?: Record<string, MockWidget>;
    /** Requests never answer: the item and every widget load. */
    pending?: boolean;
}

function ShowStory({ show = SHOW, id = '1', data = DATA, pending = false }: ShowStoryProps) {
    const [state] = useState(() => {
        const contents = {
            id: 'contents',
            label: { singular: 'content', plural: 'contents' },
            itemTitle: 'title',
            open: 'show',
            ...(show !== null && { show }),
            fields: [
                { name: 'title', type: 'text', label: 'Title' },
                { name: 'author', type: 'text', label: 'Author' },
                { name: 'published_at', type: 'date', label: 'Published' },
            ],
            abilities: { viewAny: true },
        } satisfies ResourceInput;
        const input: DefinitionInput = {
            protocol: 1,
            name: 'Panneau',
            locale: 'en',
            locales: ['en'],
            api: { baseUrl: '/panneau/api' },
            resources: [contents],
            user: { id: 'usr_1', name: 'Ada' },
        };
        const backend = createMockBackend({
            definition: input,
            items: {
                contents: [
                    {
                        id: '1',
                        title: 'The best bakeries of the city',
                        author: 'Grace Hopper',
                        published_at: '2026-11-12',
                        abilities: { view: true, update: true, delete: true },
                    },
                    { id: '2', title: 'Secret', abilities: { view: false } },
                ],
            },
            widgets: data,
        });
        const parsed = validateDefinition(input);
        if (!parsed.success) {
            throw new Error('Invalid definition.');
        }
        const adapter = createRestAdapter({
            baseUrl: '/panneau/api',
            fetch: pending ? () => new Promise<Response>(() => undefined) : backend.fetch,
        });
        return {
            definition: parsed.data,
            adapter,
            router: createMemoryRouter(''),
            queryClient: new QueryClient({ defaultOptions: { queries: { retry: false } } }),
        };
    });
    const resource = state.definition.resources[0];
    if (resource === undefined) {
        return null;
    }
    return (
        <QueryClientProvider client={state.queryClient}>
            <DataAdapterProvider adapter={state.adapter}>
                <ActionRunnerProvider adapter={state.adapter}>
                    <RouterProvider navigate={() => undefined}>
                        <PanneauProvider definition={state.definition} router={state.router}>
                            <PageRouteContext
                                value={{
                                    route: { name: 'resource.show', resource: 'contents', id },
                                    basePath: '/panneau',
                                }}
                            >
                                <ResourceShowPage
                                    definition={state.definition}
                                    resolved={resolveResource(resource)}
                                    basePath="/panneau"
                                    id={id}
                                />
                            </PageRouteContext>
                        </PanneauProvider>
                    </RouterProvider>
                </ActionRunnerProvider>
            </DataAdapterProvider>
        </QueryClientProvider>
    );
}

const meta = {
    title: 'App/Page of an item',
    component: ShowStory,
    parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ShowStory>;

export default meta;
type Story = StoryObj<typeof meta>;

const widgetOf = (canvasElement: HTMLElement, id: string) =>
    canvasElement.querySelector<HTMLElement>(`[data-widget="${id}"]`);

/**
 * The page of an item: its title, the way back to the list, "Edit" and "Delete", and the period in
 * the header; its widgets, about the item, then its fields.
 */
export const Page: Story = {
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(
            await canvas.findByRole('heading', {
                level: 1,
                name: 'The best bakeries of the city',
            }),
        ).toBeVisible();
        await expect(canvas.getByRole('link', { name: 'Contents' })).toHaveAttribute(
            'href',
            '/panneau/resources/contents',
        );
        await expect(canvas.getByRole('link', { name: 'Edit' })).toBeVisible();
        await expect(canvas.getByRole('radio', { name: /30/ })).toBeChecked();
        await waitFor(() => expect(widgetOf(canvasElement, 'views')).toHaveTextContent('12,480'));
        await expect(await canvas.findByText('Grace Hopper')).toBeVisible();
    },
};

/** While the item and its widgets load: the skeletons of the title, the widgets and the fields. */
export const Loading: Story = {
    args: { pending: true },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        // The title says it loads, in its heading, which stays as the page loads
        await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent('Loading…');
        const busy = canvasElement.querySelectorAll('[aria-busy="true"]');
        // Each widget, and the fields
        await expect(busy).toHaveLength(SHOW.widgets.length + 1);
        // One status message for each region: each widget's, the fields'
        const statuses = canvas.getAllByRole('status');
        await expect(statuses).toHaveLength(busy.length);
        await expect(statuses.map((status) => status.textContent)).toContain('Loading Views…');
    },
};

/** Without widgets: the read-only page of the item's fields. */
export const Fields: Story = {
    args: { show: null },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(await canvas.findByText('Grace Hopper')).toBeVisible();
        await expect(canvasElement.querySelector('[data-widget]')).toBeNull();
        await expect(canvas.queryByRole('radio')).toBeNull();
    },
};

/** `fields: false`: the widgets alone. */
export const WidgetsOnly: Story = {
    args: { show: { ...SHOW, fields: false } },
    play: async ({ canvasElement }) => {
        await waitFor(() => expect(widgetOf(canvasElement, 'views')).toHaveTextContent('12,480'));
        await expect(within(canvasElement).queryByText('Grace Hopper')).toBeNull();
    },
};

/** A widget refused for this item (a `404`) is hidden; the others stay. */
export const RefusedWidget: Story = {
    args: { data: { ...DATA, sources: () => problem(404, 'Not found') } },
    play: async ({ canvasElement }) => {
        await waitFor(() => expect(widgetOf(canvasElement, 'views')).toHaveTextContent('12,480'));
        await waitFor(() => expect(widgetOf(canvasElement, 'sources')).toBeNull());
    },
};

/** Every widget refused for this item, without its fields: the page says it has nothing to show. */
export const AllRefused: Story = {
    args: {
        show: { ...SHOW, fields: false },
        data: Object.fromEntries(
            SHOW.widgets.map(({ id }) => [id, () => problem(404, 'Not found')]),
        ),
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(await canvas.findByText('There’s nothing to show here.')).toBeVisible();
        await expect(canvasElement.querySelector('[data-widget]')).toBeNull();
    },
};

/** Sources that fail (a `503`): the page says once that the numbers are unavailable. */
export const Unavailable: Story = {
    args: {
        data: {
            ...DATA,
            views: () => problem(503, 'Unavailable'),
            readers: () => problem(503, 'Unavailable'),
            'per-day': () => problem(503, 'Unavailable'),
        },
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(await canvas.findByText('The numbers are unavailable for now.')).toBeVisible();
        await expect(canvas.getAllByText('The numbers are unavailable for now.')).toHaveLength(1);
        await expect(widgetOf(canvasElement, 'views')).toBeNull();
        await waitFor(() => expect(widgetOf(canvasElement, 'sources')).toHaveTextContent('Search'));
    },
};

/** An item that doesn't exist: the not-found page. */
export const NotFound: Story = {
    args: { id: '9' },
    play: async ({ canvasElement }) => {
        await expect(
            await within(canvasElement).findByRole('heading', {
                level: 1,
                name: 'Page not found',
            }),
        ).toBeVisible();
    },
};

/** An item the user can't view: the forbidden page. */
export const Forbidden: Story = {
    args: { id: '2' },
    play: async ({ canvasElement }) => {
        await expect(
            await within(canvasElement).findByRole('heading', { level: 1, name: /access/i }),
        ).toBeVisible();
    },
};
