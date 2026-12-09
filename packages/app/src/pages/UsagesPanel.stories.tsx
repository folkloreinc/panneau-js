/**
 * The `usages` panel of a form's sidebar: where its item is used, from the `relation` filters of
 * the other resources on its resource. The form of a person, against the mock backend of
 * `@panneau/protocol`, with the list requests counted.
 */
import type { Meta, StoryObj } from '@storybook/react-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { RouterProvider } from 'react-aria-components';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { ActionRunnerProvider } from '@panneau/actions';
import { PanneauProvider, createMemoryRouter } from '@panneau/core';
import { resolveResource } from '@panneau/core/internal';
import { createRestAdapter } from '@panneau/data';
import { DataAdapterProvider } from '@panneau/data/query';
import { type DefinitionInput, validateDefinition } from '@panneau/protocol';
import { createMockBackend } from '@panneau/protocol/mock';

import { ResourceFormPage } from './ResourceFormPage';

const input: DefinitionInput = {
    protocol: 1,
    name: 'Northwind Journal',
    locale: 'en',
    locales: ['en'],
    api: { baseUrl: '/panneau/api' },
    resources: [
        {
            id: 'people',
            label: { singular: 'person', plural: 'people' },
            itemTitle: 'name',
            fields: [
                { name: 'name', type: 'text', label: 'Name' },
                { name: 'bio', type: 'textarea', label: 'Bio' },
            ],
            form: {
                layout: [
                    {
                        type: 'section',
                        label: 'Profile',
                        children: [
                            { type: 'field', name: 'name' },
                            { type: 'field', name: 'bio' },
                        ],
                    },
                    { type: 'sidebar', label: 'Used in', panel: 'usages', collapsed: true },
                ],
            },
            abilities: { viewAny: true, create: true, update: true },
        },
        {
            id: 'articles',
            label: { singular: 'article', plural: 'articles' },
            itemTitle: 'title',
            fields: [
                { name: 'title', type: 'text', label: 'Title' },
                { name: 'author_id', type: 'text', label: 'Author' },
            ],
            list: {
                filters: [
                    {
                        id: 'author_id',
                        type: 'relation',
                        resource: 'people',
                        label: 'Author',
                        control: false,
                    },
                ],
            },
            abilities: { viewAny: true, update: true },
        },
        {
            id: 'events',
            label: { singular: 'event', plural: 'events' },
            itemTitle: 'title',
            fields: [
                { name: 'title', type: 'text', label: 'Title' },
                { name: 'speakers', type: 'text', label: 'Speakers' },
            ],
            list: {
                filters: [
                    {
                        id: 'speakers',
                        type: 'relation',
                        resource: 'people',
                        multiple: true,
                        label: 'Speakers',
                        control: false,
                    },
                ],
            },
            abilities: { viewAny: true, update: true },
        },
    ],
};

/** The same, with the panel expanded at first. */
const expandedInput: DefinitionInput = {
    ...input,
    resources: input.resources.map((resource) =>
        resource.id === 'people' && resource.form?.layout !== undefined
            ? {
                  ...resource,
                  form: {
                      ...resource.form,
                      layout: resource.form.layout.map((node) =>
                          node.panel === 'usages' ? { ...node, collapsed: false } : node,
                      ),
                  },
              }
            : resource,
    ),
};

const items = {
    people: [
        { id: '1', name: 'Ada Lovelace', bio: 'Wrote the first program.' },
        { id: '2', name: 'Charles Babbage', bio: 'Designed the engine.' },
    ],
    articles: [
        'The engine that counts',
        'Notes on the analytical engine',
        'A letter to Faraday',
        'Poetical science',
        'The first program, line by line',
        'Bernoulli numbers, explained',
        'A visit to the workshop',
        'What the engine can’t do',
    ].map((title, index) => ({ id: String(index + 1), title, author_id: '1' })),
    events: [
        { id: '1', title: 'An evening of poetical science', speakers: ['1', '2'] },
        { id: '2', title: 'The engine, rebuilt', speakers: ['1'] },
    ],
};

interface UsagesStoryProps {
    /** The person whose form opens, or `null` to create one. */
    id: string | null;
    /** Lists never answer: the panel loads. */
    pending?: boolean;
    /** The resource whose list fails. */
    failing?: string;
    /** Called with the path and query of each list request. */
    onList?: (url: string) => void;
    /** The panel starts expanded, unless the user collapsed it. */
    expanded?: boolean;
}

function UsagesStory({ id, pending = false, failing, onList, expanded = false }: UsagesStoryProps) {
    const [state] = useState(() => {
        const parsed = validateDefinition(expanded ? expandedInput : input);
        if (!parsed.success) {
            throw new Error('Invalid definition.');
        }
        const backend = createMockBackend({
            definition: expanded ? expandedInput : input,
            items,
        });
        const fetch: typeof backend.fetch = (request, init) => {
            const url = new URL(String(request), window.location.origin);
            const resource = /^\/panneau\/api\/resources\/([^/]+)$/.exec(url.pathname)?.[1];
            if (resource !== undefined) {
                onList?.(decodeURIComponent(`${url.pathname}${url.search}`));
                if (pending) {
                    return new Promise<Response>(() => undefined);
                }
                if (resource === failing) {
                    return Promise.resolve(new Response(null, { status: 500 }));
                }
            }
            return backend.fetch(request, init);
        };
        return {
            definition: parsed.data,
            adapter: createRestAdapter({ baseUrl: '/panneau/api', fetch }),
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
                            <ResourceFormPage
                                definition={state.definition}
                                resolved={resolveResource(resource)}
                                basePath="/panneau"
                                id={id}
                            />
                        </PanneauProvider>
                    </RouterProvider>
                </ActionRunnerProvider>
            </DataAdapterProvider>
        </QueryClientProvider>
    );
}

const meta = {
    title: 'App/Usages panel',
    component: UsagesStory,
    parameters: {
        layout: 'fullscreen',
        a11y: {
            config: {
                rules: [
                    // The titles of a form's sections and panels are `h3`, after the `h1` of the
                    // page: a form page skips a level already, which this panel doesn't change.
                    { id: 'heading-order', enabled: false },
                    // As in `.storybook/preview.tsx`, which this list replaces.
                    { id: 'label-content-name-mismatch', enabled: false },
                ],
            },
        },
    },
    args: { id: '1', onList: fn() },
    beforeEach: () => {
        window.localStorage.clear();
    },
} satisfies Meta<typeof UsagesStory>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Opens the panel, once the form of the person shows. */
async function expand(canvasElement: HTMLElement) {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole('textbox', { name: 'Name' })).toBeVisible();
    const trigger = canvas.getByRole('button', { name: 'Used in' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    return canvas;
}

/**
 * Collapsed, the panel asks for nothing. Expanded, one list per source, five items each with their
 * titles only: the count, links to the items' forms, and "See all" to the filtered list.
 */
export const Expanded: Story = {
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(await canvas.findByRole('textbox', { name: 'Name' })).toBeVisible();
        await expect(args.onList).not.toHaveBeenCalled();
        await expand(canvasElement);
        const articles = within(await canvas.findByRole('region', { name: 'Articles' }));
        await expect(args.onList).toHaveBeenCalledTimes(2);
        await expect(args.onList).toHaveBeenCalledWith(
            '/panneau/api/resources/articles?perPage=5&filter[author_id]=1&fields=title',
        );
        await expect(
            articles.getByRole('link', { name: 'The engine that counts' }),
        ).toHaveAttribute('href', '/panneau/resources/articles/1/edit');
        await expect(articles.getByText('8')).toBeVisible();
        await expect(articles.getByRole('link', { name: 'See all 8 articles' })).toHaveAttribute(
            'href',
            '/panneau/resources/articles?filter%5Bauthor_id%5D=1',
        );
        const events = within(canvas.getByRole('region', { name: 'Events' }));
        await expect(events.getAllByRole('link')).toHaveLength(2);
    },
};

/** While the sources load: their skeleton, with one status message. */
export const Loading: Story = {
    args: { pending: true },
    play: async ({ canvasElement }) => {
        const canvas = await expand(canvasElement);
        const status = await waitFor(() => {
            const found = canvas
                .getAllByRole('status')
                .find((element) => element.textContent === 'Loading where it is used…');
            if (found === undefined) {
                throw new Error('No status');
            }
            return found;
        });
        await expect(status.nextElementSibling).toHaveAttribute('aria-busy', 'true');
    },
};

/** A person that nothing uses. */
export const NotUsed: Story = {
    args: { id: '2', failing: 'none' },
    play: async ({ canvasElement }) => {
        const canvas = await expand(canvasElement);
        const events = within(await canvas.findByRole('region', { name: 'Events' }));
        await expect(
            events.getByRole('link', { name: 'An evening of poetical science' }),
        ).toBeVisible();
        // No articles: no block for them
        await expect(canvas.queryByRole('region', { name: 'Articles' })).not.toBeInTheDocument();
    },
};

/** A source that fails says so, with a retry, and the others still show. */
export const SourceFails: Story = {
    args: { failing: 'events' },
    play: async ({ canvasElement }) => {
        const canvas = await expand(canvasElement);
        await expect(await canvas.findByText('Events couldn’t be loaded.')).toBeVisible();
        await expect(canvas.getByRole('button', { name: 'Retry' })).toBeVisible();
        await expect(canvas.getByRole('region', { name: 'Articles' })).toBeVisible();
    },
};

/** The form of a new person: nothing to look for, and no request. */
export const NotCreated: Story = {
    args: { id: null },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(await canvas.findByRole('textbox', { name: 'Name' })).toBeVisible();
        await userEvent.click(canvas.getByRole('button', { name: 'Used in' }));
        await expect(
            await canvas.findByText('Where it is used shows once it is created.'),
        ).toBeVisible();
        await expect(args.onList).not.toHaveBeenCalled();
    },
};

/**
 * On a phone, the sidebar is a disclosure before the form, collapsed: the panel, expanded inside
 * it, asks for nothing until the user opens the sidebar.
 */
export const OnAPhone: Story = {
    args: { expanded: true },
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
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(await canvas.findByRole('textbox', { name: 'Name' })).toBeVisible();
        const toggle = canvas.getByRole('button', { name: 'Used in' });
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        // Long enough for a request that would leave on the first render
        await new Promise((resolve) => setTimeout(resolve, 300));
        await expect(args.onList).not.toHaveBeenCalled();
        await userEvent.click(toggle);
        await expect(await canvas.findByRole('region', { name: 'Articles' })).toBeVisible();
        await expect(args.onList).toHaveBeenCalledTimes(2);
    },
};
