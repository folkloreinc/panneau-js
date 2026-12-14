import { QueryClient } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createRestAdapter } from '@panneau/data';
import { type DefinitionInput, validateBootConfig } from '@panneau/protocol';
import { type MockBackendOptions, createMockBackend } from '@panneau/protocol/mock';

import { Panneau } from '../Panneau';
import { createBootConfig, createDefinition } from '../__fixtures__/definition';
import { navigate } from '../location';

const FLOW = {
    id: 'new-edition',
    label: 'New edition',
    icon: 'calendar-plus',
    description: 'The edition, then its selection.',
    steps: [
        {
            id: 'edition',
            label: 'Year',
            fields: [{ name: 'year', type: 'text', label: 'Year', rules: [{ rule: 'required' }] }],
        },
        {
            id: 'selection',
            label: 'Selection',
            fields: [{ name: 'title', type: 'text', label: 'Title' }],
            submitLabel: 'Create the selection',
        },
        {
            id: 'notes',
            label: 'Notes',
            optional: true,
            fields: [{ name: 'notes', type: 'text', label: 'Notes' }],
        },
    ],
} satisfies NonNullable<DefinitionInput['flows']>[number];

const HOOKS: MockBackendOptions['flows'] = {
    'new-edition': {
        edition: { resource: 'editions' },
        selection: {
            resource: 'selections',
            values: (run) => ({ title: `Selection ${String(run.item('edition')?.year ?? '')}` }),
        },
    },
};

function renderApp(overrides: Partial<DefinitionInput> = {}) {
    const base = createDefinition();
    const definition: DefinitionInput = createDefinition({
        resources: [
            ...base.resources,
            {
                id: 'editions',
                label: { singular: 'edition', plural: 'editions' },
                itemTitle: 'year',
                fields: [{ name: 'year', type: 'text' }],
                abilities: { viewAny: true, create: true },
                createFlows: ['new-edition'],
                actions: [
                    {
                        id: 'plan',
                        kind: 'flow',
                        flow: 'new-edition',
                        label: 'Plan an edition',
                        scope: ['resource'],
                        placement: ['toolbar'],
                    },
                ],
            },
            {
                id: 'selections',
                label: { singular: 'selection', plural: 'selections' },
                itemTitle: 'title',
                fields: [{ name: 'title', type: 'text' }],
                abilities: { viewAny: true, create: true },
            },
        ],
        flows: [FLOW],
        pages: {
            home: {
                component: 'dashboard',
                widgets: [{ id: 'start', type: 'flow', settings: { flow: 'new-edition' } }],
            },
        },
        menus: { main: [{ type: 'resources' }, { type: 'flow', flow: 'new-edition' }] },
        ...overrides,
    });
    const backend = createMockBackend({ definition, flows: HOOKS });
    const result = validateBootConfig(createBootConfig({ definition }));
    if (!result.success) {
        throw new Error(JSON.stringify(result.issues));
    }
    render(
        <Panneau
            config={result.data}
            adapter={createRestAdapter({ baseUrl: '/panneau/api', fetch: backend.fetch })}
            queryClient={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
            iconLoader={null}
            onUnauthorized={vi.fn()}
        />,
    );
    return backend;
}

const main = () => within(screen.getByRole('main'));

async function fillFirstStep() {
    const box = await main().findByRole('textbox', { name: /Year/ });
    // The page of the run has the focus once it shows, on its title
    await waitFor(() => {
        expect(window.location.pathname).toMatch(/\/edition$/);
        expect(main().getByRole('heading', { level: 1, name: 'New edition' })).toHaveFocus();
    });
    await userEvent.type(box, '2027');
    await userEvent.click(main().getByRole('button', { name: 'Continue' }));
    await waitFor(() => expect(main().getByRole('heading', { name: 'Selection' })).toHaveFocus());
}

describe('the page of a flow (decision 0132)', () => {
    beforeEach(() => {
        window.history.replaceState(null, '', '/panneau');
        window.localStorage.clear();
        window.sessionStorage.clear();
    });

    it('goes through the steps of a run, then back where it was started', async () => {
        renderApp();
        await screen.findByRole('heading', { level: 1 });
        // Started from the menu, on the home page
        await userEvent.click(await screen.findByRole('link', { name: 'New edition' }));
        const progress = await main().findByRole('navigation', { name: 'New edition' });
        expect(main().getByRole('heading', { level: 1, name: 'New edition' })).toBeVisible();
        expect(within(progress).getAllByRole('listitem')).toHaveLength(3);
        await fillFirstStep();
        expect(window.location.pathname).toMatch(
            /^\/panneau\/flows\/new-edition\/[^/]+\/selection$/,
        );
        expect(main().getByRole('textbox', { name: /Title/ })).toHaveValue('Selection 2027');
        expect(screen.getByText('Step 2 of 3: Selection')).toBeInTheDocument();
        await userEvent.click(main().getByRole('button', { name: 'Create the selection' }));
        await waitFor(() => expect(main().getByRole('heading', { name: 'Notes' })).toHaveFocus());
        expect(main().getByRole('button', { name: 'Finish' })).toBeVisible();
        await userEvent.click(main().getByRole('button', { name: 'Skip' }));
        // The end: what the run saved, as cards, and the steps skipped
        expect(await main().findByText('New edition: done')).toBeVisible();
        expect(main().getByText('2027')).toBeVisible();
        expect(main().getByText('Selection 2027')).toBeVisible();
        expect(main().getByText('Skipped: Notes')).toBeVisible();
        await userEvent.click(main().getByRole('button', { name: 'Done' }));
        await waitFor(() => expect(window.location.pathname).toBe('/panneau'));
    });

    it('goes back to a step done, with its values', async () => {
        renderApp();
        await screen.findByRole('heading', { level: 1 });
        navigate('/panneau/flows/new-edition');
        await fillFirstStep();
        await userEvent.click(main().getByRole('button', { name: 'Back' }));
        await waitFor(() => expect(main().getByRole('heading', { name: 'Year' })).toHaveFocus());
        expect(main().getByRole('textbox', { name: /Year/ })).toHaveValue('2027');
        expect(window.location.pathname).toMatch(/\/edition$/);
    });

    it('asks before cancelling a run that saved items, keeping them by default', async () => {
        const backend = renderApp();
        navigate('/panneau/resources/editions');
        await main().findByRole('heading', { level: 1, name: 'Editions' });
        navigate('/panneau/flows/new-edition');
        await fillFirstStep();
        await userEvent.click(main().getByRole('button', { name: 'Cancel' }));
        const dialog = await screen.findByRole('alertdialog', { name: 'Cancel “New edition”?' });
        expect(within(dialog).getByText('Edition · 2027')).toBeVisible();
        expect(within(dialog).getByRole('button', { name: 'Delete them' })).toBeVisible();
        await waitFor(() =>
            expect(within(dialog).getByRole('button', { name: 'Keep them' })).toHaveFocus(),
        );
        await userEvent.click(within(dialog).getByRole('button', { name: 'Keep them' }));
        // Back where it was started, the edition kept
        await waitFor(() => expect(window.location.pathname).toBe('/panneau/resources/editions'));
        expect(await screen.findByText('“New edition” was cancelled.')).toBeVisible();
        expect(backend.items('editions')).toHaveLength(1);
    });

    it('cancels at once a run that saved nothing', async () => {
        renderApp();
        await screen.findByRole('heading', { level: 1 });
        navigate('/panneau/flows/new-edition');
        await main().findByRole('heading', { name: 'Year' });
        await userEvent.click(main().getByRole('button', { name: 'Cancel' }));
        expect(screen.queryByRole('alertdialog', { name: /^Cancel/ })).toBeNull();
        await waitFor(() => expect(window.location.pathname).toBe('/panneau'));
    });

    it('offers to continue an open run, or to start over', async () => {
        renderApp();
        await screen.findByRole('heading', { level: 1 });
        navigate('/panneau/flows/new-edition');
        await fillFirstStep();
        await userEvent.click(main().getByRole('link', { name: 'Finish later' }));
        await waitFor(() => expect(window.location.pathname).toBe('/panneau'));
        navigate('/panneau/flows/new-edition');
        expect(await main().findByText('You already started this')).toBeVisible();
        expect(main().getByText(/It is at step 2 of 3 · Selection/)).toBeVisible();
        await userEvent.click(main().getByRole('button', { name: 'Continue · Step 2 of 3' }));
        expect(await main().findByRole('heading', { name: 'Selection' })).toBeVisible();
        navigate('/panneau/flows/new-edition');
        await userEvent.click(await main().findByRole('button', { name: 'Start over' }));
        expect(await main().findByRole('heading', { name: 'Year' })).toBeVisible();
        expect(main().getByRole('textbox', { name: /Year/ })).toHaveValue('');
    });

    it('is not found for a flow the definition doesn’t have', async () => {
        renderApp();
        navigate('/panneau/flows/unknown');
        expect(await screen.findByText(/not found/i)).toBeVisible();
    });
});

describe('where a flow starts (decision 0132)', () => {
    beforeEach(() => {
        window.history.replaceState(null, '', '/panneau');
        window.localStorage.clear();
        window.sessionStorage.clear();
    });

    it('starts from its widget, which then offers to continue the open run', async () => {
        renderApp();
        const card = () =>
            within(document.querySelector<HTMLElement>('[data-widget="start"]') ?? document.body);
        await userEvent.click(await card().findByRole('link', { name: 'Start' }));
        await fillFirstStep();
        await userEvent.click(main().getByRole('link', { name: 'Finish later' }));
        await waitFor(() => expect(window.location.pathname).toBe('/panneau'));
        expect(await card().findByRole('link', { name: 'Continue · Step 2 of 3' })).toBeVisible();
        expect(card().getByRole('button', { name: 'Start over' })).toBeVisible();
        expect(card().getByText('The edition, then its selection.')).toBeVisible();
    });

    it('has a group of the palette, with "Continue" for an open run', async () => {
        const user = userEvent.setup();
        renderApp();
        await screen.findByRole('heading', { level: 1 });
        await user.keyboard('{Control>}k{/Control}');
        const palette = () => within(screen.getByRole('dialog', { name: 'Go to…' }));
        await user.type(palette().getByRole('searchbox'), 'edition');
        // The create entry of editions, and the flow
        expect(await palette().findAllByRole('menuitem', { name: /^New edition/ })).toHaveLength(2);
        // The first Escape clears the search, the second closes the palette
        await user.keyboard('{Escape}{Escape}');
        await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Go to…' })).toBeNull());
        navigate('/panneau/flows/new-edition');
        await fillFirstStep();
        navigate('/panneau');
        await screen.findByRole('heading', { level: 1 });
        await user.keyboard('{Control>}k{/Control}');
        await user.type(palette().getByRole('searchbox'), 'edition');
        await user.click(
            await palette().findByRole('menuitem', {
                name: /Continue: New edition · Step 2 of 3/,
            }),
        );
        expect(await main().findByRole('heading', { name: 'Selection' })).toBeVisible();
    });

    it('is in the menu of the create button of a list, which shows the item it created', async () => {
        renderApp();
        navigate('/panneau/resources/editions');
        await main().findByRole('heading', { level: 1, name: 'Editions' });
        expect(main().getByRole('link', { name: 'New edition' })).toHaveAttribute(
            'href',
            '/panneau/resources/editions/create',
        );
        await userEvent.click(main().getByRole('button', { name: 'More ways to create' }));
        await userEvent.click(await screen.findByRole('menuitem', { name: /New edition/ }));
        await fillFirstStep();
        await userEvent.click(main().getByRole('button', { name: 'Create the selection' }));
        await userEvent.click(await main().findByRole('button', { name: 'Skip' }));
        await userEvent.click(await main().findByRole('button', { name: 'Done' }));
        await waitFor(() => expect(window.location.pathname).toBe('/panneau/resources/editions'));
        expect(await main().findByText('2027')).toBeVisible();
    });

    it('starts from an action of a list', async () => {
        renderApp();
        navigate('/panneau/resources/editions');
        await userEvent.click(await main().findByRole('button', { name: 'Plan an edition' }));
        await fillFirstStep();
        expect(window.location.pathname).toMatch(/\/selection$/);
    });
});
