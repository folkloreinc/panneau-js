/**
 * The details of an item next to its list, as the show route opens them: fetched through the REST
 * adapter of `@panneau/data` from the mock backend of `@panneau/protocol`.
 */
import type { Meta, StoryObj } from '@storybook/react-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { RouterProvider } from 'react-aria-components';
import { expect, within } from 'storybook/test';

import { ActionRunnerProvider } from '@panneau/actions';
import { PanneauProvider, type PreviewProps } from '@panneau/core';
import { resolveResource } from '@panneau/core/internal';
import { createRestAdapter } from '@panneau/data';
import { DataAdapterProvider } from '@panneau/data/query';
import { type DefinitionInput, validateDefinition } from '@panneau/protocol';
import { createMockBackend } from '@panneau/protocol/mock';
import { AsideLayout } from '@panneau/ui';

import { ItemPanel } from './ItemPanel';

type PreviewMode = 'none' | 'component' | 'iframe';

const input: DefinitionInput = {
    protocol: 1,
    name: 'Northwind Journal',
    locale: 'en',
    locales: ['en'],
    api: { baseUrl: '/api' },
    resources: [
        {
            id: 'articles',
            label: { singular: 'article', plural: 'articles' },
            itemTitle: 'title',
            // Titles open the panel, which shows the preview (decision 0082)
            open: 'panel',
            fields: [
                { name: 'title', type: 'text', label: 'Title' },
                {
                    name: 'status',
                    type: 'select',
                    label: 'Status',
                    options: [
                        { value: 'draft', label: 'Draft' },
                        { value: 'published', label: 'Published' },
                    ],
                },
                { name: 'published_at', type: 'date', label: 'Publication date' },
                { name: 'featured', type: 'boolean', label: 'Featured' },
            ],
            actions: [
                {
                    id: 'view',
                    label: 'View on the site',
                    kind: 'link',
                    url: 'https://example.com/articles/{id}',
                    scope: ['item'],
                },
            ],
        },
    ],
};

/** The article as the site shows it: what a project's plugin registers in `previews`. */
function ArticlePreview({ item }: PreviewProps) {
    return (
        <article style={{ padding: '1.5rem', background: '#fffbf5', color: '#1c1917' }}>
            <p style={{ font: '700 0.75rem system-ui', letterSpacing: '0.2em' }}>NORTHWIND</p>
            <h1 style={{ fontFamily: 'Georgia, serif' }}>{String(item.title)}</h1>
        </article>
    );
}

/** A media library: its items have a `media`, whose image the panel shows over the details. */
const library: DefinitionInput['resources'][number] = {
    id: 'images',
    kind: 'media',
    label: { singular: 'image', plural: 'images' },
    open: 'panel',
    itemTitle: 'name',
    fields: [
        { name: 'file', type: 'file', label: 'File' },
        { name: 'name', type: 'text', label: 'Name' },
    ],
};

/** An image drawn in place: stories don't fetch images. */
const harbour = `data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="#7dd3fc"/><rect y="2" width="4" height="1" fill="#0369a1"/><circle cx="3" cy="0.8" r="0.4" fill="#fde047"/></svg>',
)}`;

function createMediaSetup() {
    const definition: DefinitionInput = { ...input, resources: [library] };
    const result = validateDefinition(definition);
    if (!result.success) {
        throw new Error(JSON.stringify(result.issues));
    }
    const backend = createMockBackend({
        definition,
        items: {
            images: [
                {
                    id: '1',
                    name: 'The harbour at dawn',
                    file: {
                        name: 'harbour.heic',
                        url: 'https://example.com/harbour.heic',
                        mime: 'image/heic',
                    },
                    media: { type: 'image', url: harbour, thumbnailUrl: harbour },
                },
            ],
        },
    });
    return {
        resource: result.data.resources[0],
        adapter: createRestAdapter({ baseUrl: '/api', fetch: backend.fetch }),
        client: new QueryClient({ defaultOptions: { queries: { retry: false } } }),
    };
}

function createSetup(mode: PreviewMode, loading: boolean) {
    const resourceInput = input.resources[0];
    const definition: DefinitionInput = {
        ...input,
        resources:
            resourceInput !== undefined
                ? [
                      {
                          ...resourceInput,
                          features: {
                              preview:
                                  mode === 'none'
                                      ? null
                                      : mode === 'component'
                                        ? { mode: 'component', component: 'article' }
                                        : { mode: 'iframe' },
                          },
                      },
                  ]
                : [],
    };
    const result = validateDefinition(definition);
    if (!result.success) {
        throw new Error(JSON.stringify(result.issues));
    }
    const backend = createMockBackend({
        definition,
        items: {
            articles: [
                {
                    id: '1',
                    title: 'The river festival returns',
                    status: 'published',
                    published_at: '2026-10-28',
                    featured: true,
                },
            ],
        },
    });
    return {
        resource: result.data.resources[0],
        // A backend that never answers, for the loading state.
        adapter: createRestAdapter({
            baseUrl: '/api',
            fetch: loading ? () => new Promise<Response>(() => undefined) : backend.fetch,
        }),
        client: new QueryClient({ defaultOptions: { queries: { retry: false } } }),
    };
}

function Panel({
    preview = 'none',
    loading = false,
    media = false,
}: {
    preview?: PreviewMode;
    loading?: boolean;
    /** The panel of a media of a library, instead of an article. */
    media?: boolean;
}) {
    const [{ resource, adapter, client }] = useState(() =>
        media ? createMediaSetup() : createSetup(preview, loading),
    );
    if (resource === undefined) {
        return null;
    }
    return (
        <QueryClientProvider client={client}>
            <DataAdapterProvider adapter={adapter}>
                <ActionRunnerProvider adapter={adapter}>
                    <RouterProvider navigate={() => undefined}>
                        <PanneauProvider
                            plugins={[{ id: 'site', previews: { article: ArticlePreview } }]}
                        >
                            {/* Next to its list, as the list page places it */}
                            <AsideLayout
                                placement="overlay"
                                aside={
                                    <ItemPanel
                                        resolved={resolveResource(resource)}
                                        basePath="/admin"
                                        locale="en"
                                        id="1"
                                        closeHref={`/admin/resources/${resource.id}`}
                                    />
                                }
                            >
                                <p>The list</p>
                            </AsideLayout>
                        </PanneauProvider>
                    </RouterProvider>
                </ActionRunnerProvider>
            </DataAdapterProvider>
        </QueryClientProvider>
    );
}

const meta = {
    title: 'App/Item panel',
    component: Panel,
    parameters: { layout: 'fullscreen' },
    args: { preview: 'none' },
    beforeEach: () => {
        window.localStorage.removeItem('panneau:item-panel-tab');
    },
} satisfies Meta<typeof Panel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const panel = canvas.getByRole('region', { name: 'Details of the article' });
        await expect(
            await within(panel).findByRole('heading', { name: 'The river festival returns' }),
        ).toBeInTheDocument();
        await expect(within(panel).getByRole('link', { name: 'Edit' })).toHaveAttribute(
            'href',
            '/admin/resources/articles/1/edit',
        );
        await expect(within(panel).getByRole('link', { name: 'View on the site' })).toHaveAttribute(
            'href',
            'https://example.com/articles/1',
        );
        // `delete` is last, after the link the resource declares, outlined (decision 0088)
        const remove = within(panel).getByRole('button', { name: 'Delete' });
        await expect(
            within(panel)
                .getByRole('link', { name: 'View on the site' })
                .compareDocumentPosition(remove),
        ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
        // Without a fill, as the buttons beside it
        await expect(getComputedStyle(remove).backgroundColor).toBe(
            getComputedStyle(within(panel).getByRole('button', { name: 'Duplicate' }))
                .backgroundColor,
        );
        await expect(within(panel).getAllByRole('term')).toHaveLength(4);
        // Beside the list, it can be widened
        await expect(within(panel).getByRole('button', { name: 'Widen the panel' })).toBeVisible();
    },
};

/** A resource with a component preview: a plugin renders the item as the site shows it. */
export const ComponentPreview: Story = {
    args: { preview: 'component' },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const panel = canvas.getByRole('region', { name: 'Details of the article' });
        await expect(await within(panel).findByRole('tab', { name: 'Preview' })).toHaveAttribute(
            'aria-selected',
            'true',
        );
        await expect(
            await within(panel).findByRole('heading', {
                level: 1,
                name: 'The river festival returns',
            }),
        ).toBeInTheDocument();
    },
};

/** A resource with an iframe preview: the item's page on the site, from the backend's URL. */
export const IframePreview: Story = {
    args: { preview: 'iframe' },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(
            await canvas.findByTitle('Preview of “The river festival returns”'),
        ).toBeInTheDocument();
    },
};

/** The item loads: a skeleton of its title, its actions and its details, announced once. */
export const Loading: Story = {
    args: { loading: true },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const panel = canvas.getByRole('region', { name: 'Details of the article' });
        await expect(within(panel).getByRole('status')).toHaveTextContent('Loading the item…');
        await expect(panel.querySelector('[aria-busy="true"]')).not.toBeNull();
        await expect(within(panel).queryByRole('heading')).toBeNull();
    },
};

/** The item loads, with a preview: the tabs, and a block in the frame of the preview. */
export const LoadingPreview: Story = {
    args: { loading: true, preview: 'iframe' },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const panel = canvas.getByRole('region', { name: 'Details of the article' });
        await expect(within(panel).getByRole('tab', { name: 'Preview' })).toBeInTheDocument();
        await expect(within(panel).getByRole('status')).toHaveTextContent('Loading the preview…');
    },
};

/** A media of a library: its image over its details, and its file linked (decision 0061). */
export const Media: Story = {
    args: { media: true },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const panel = canvas.getByRole('region', { name: 'Details of the image' });
        await expect(
            await within(panel).findByRole('heading', { name: 'The harbour at dawn' }),
        ).toBeInTheDocument();
        await expect(panel.querySelector('img')).toHaveAttribute('alt', '');
        await expect(within(panel).getByRole('link', { name: 'harbour.heic' })).toHaveAttribute(
            'href',
            'https://example.com/harbour.heic',
        );
    },
};
