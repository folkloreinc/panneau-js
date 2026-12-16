/**
 * The page of a guided flow (decision 0132), on the example flow of the mock backend, "Nouvel
 * auteur": an author, then their first page, then an optional photo. Its route starts a run, which
 * goes from step to step, and ends on what it saved.
 */
import type { Meta, StoryObj } from '@storybook/react-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { RouterProvider } from 'react-aria-components';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { PanneauProvider, createMemoryRouter } from '@panneau/core';
import { createRestAdapter } from '@panneau/data';
import { DataAdapterProvider } from '@panneau/data/query';
import { validateDefinition } from '@panneau/protocol';
import { createExampleDefinition, createMockBackend } from '@panneau/protocol/mock';
import { Text } from '@panneau/ui';

import { navigate, usePathname } from '../location';
import { PageRouteContext } from '../pageRoute';
import { type AppRoute, matchRoute } from '../routes';
import { FlowRoutePage } from './FlowPage';

const BASE_PATH = '/panneau';

function FlowStory() {
    const [state] = useState(() => {
        // The story starts on the route of the flow, wherever another story left the history
        window.history.replaceState(window.history.state, '', `${BASE_PATH}/flows/new-author`);
        const input = createExampleDefinition();
        const backend = createMockBackend({
            definition: input,
            flows: {
                'new-author': {
                    author: { resource: 'authors' },
                    page: {
                        resource: 'pages',
                        // In draft, as the step says
                        with: () => ({ status: 'draft' }),
                        values: (run) => ({
                            title: {
                                fr: `Page de ${String(run.values('author').name ?? '')}`,
                                en: `Page of ${String(run.values('author').name ?? '')}`,
                            },
                        }),
                    },
                },
            },
        });
        const parsed = validateDefinition(input);
        if (!parsed.success) {
            throw new Error('Invalid definition.');
        }
        return {
            definition: parsed.data,
            adapter: createRestAdapter({ baseUrl: '/panneau/api', fetch: backend.fetch }),
            queryClient: new QueryClient({ defaultOptions: { queries: { retry: false } } }),
            router: createMemoryRouter(),
        };
    });
    const pathname = usePathname();
    const route: AppRoute = matchRoute(pathname, BASE_PATH) ?? { name: 'not-found' };
    const flow = state.definition.flows?.[0];
    return (
        <QueryClientProvider client={state.queryClient}>
            <DataAdapterProvider adapter={state.adapter}>
                <RouterProvider navigate={(path) => navigate(path)}>
                    <PanneauProvider definition={state.definition} router={state.router}>
                        <PageRouteContext value={{ route, basePath: BASE_PATH }}>
                            {flow !== undefined &&
                            (route.name === 'flow' || route.name === 'flow.run') ? (
                                <FlowRoutePage
                                    definition={state.definition}
                                    basePath={BASE_PATH}
                                    flow={flow}
                                    route={route.name === 'flow.run' ? route : {}}
                                />
                            ) : (
                                <Text>{`Left the flow for ${pathname}`}</Text>
                            )}
                        </PageRouteContext>
                    </PanneauProvider>
                </RouterProvider>
            </DataAdapterProvider>
        </QueryClientProvider>
    );
}

const meta = {
    title: 'App/Flow page',
    component: FlowStory,
    parameters: { layout: 'padded' },
} satisfies Meta<typeof FlowStory>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Through the steps: the title of the page comes from the author's name, the photo is skipped,
 * and the end shows the author and the page as cards.
 */
export const ThroughTheSteps: Story = {
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const name = await canvas.findByRole('textbox', { name: /name/i });
        await expect(canvas.getByRole('navigation', { name: 'Nouvel auteur' })).toBeVisible();
        await userEvent.type(name, 'Gabrielle Roy');
        await userEvent.click(canvas.getByRole('button', { name: 'Continue' }));
        await waitFor(() =>
            expect(canvas.getByRole('heading', { name: 'Première page' })).toHaveFocus(),
        );
        await expect(canvas.getByText('Elle est créée en brouillon.')).toBeVisible();
        await userEvent.click(canvas.getByRole('button', { name: 'Créer la page' }));
        await waitFor(() => expect(canvas.getByRole('heading', { name: 'Photo' })).toHaveFocus());
        await userEvent.click(canvas.getByRole('button', { name: 'Skip' }));
        await expect(await canvas.findByText('Nouvel auteur: done')).toBeVisible();
        // The example's authors have no `itemTitle`: their card says their id
        await expect(canvas.getByText('Auteur')).toBeVisible();
        await expect(canvas.getByText('Page de Gabrielle Roy')).toBeVisible();
        await expect(canvas.getByText('Skipped: Photo')).toBeVisible();
    },
};

/** Cancel, once the first step saved an author: "Keep them" has the focus. */
export const Cancel: Story = {
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        await userEvent.type(await canvas.findByRole('textbox', { name: /name/i }), 'Anne Hébert');
        await userEvent.click(canvas.getByRole('button', { name: 'Continue' }));
        await canvas.findByRole('heading', { name: 'Première page' });
        await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }));
        const dialog = within(await body.findByRole('alertdialog', { name: /Nouvel auteur/ }));
        await expect(dialog.getByText(/^Auteur · /)).toBeInTheDocument();
        await waitFor(() =>
            expect(dialog.getByRole('button', { name: 'Keep them' })).toHaveFocus(),
        );
        // The dialog fades in: its buttons aren't visible on its first frame
        await waitFor(() =>
            expect(dialog.getByRole('button', { name: 'Delete them' })).toBeVisible(),
        );
        await userEvent.click(dialog.getByRole('button', { name: 'Back to the flow' }));
    },
};
