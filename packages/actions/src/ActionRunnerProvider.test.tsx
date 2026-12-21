import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { IntlProvider } from 'react-intl';
import { describe, expect, it, vi } from 'vitest';

import { PanneauProvider, createList, definePlugin } from '@panneau/core';
import { ValidationError, createRestAdapter } from '@panneau/data';
import { fr } from '@panneau/intl';
import { ListView } from '@panneau/lists';
import type { Action, ActionResult, ActionReview, ActionRun, Definition } from '@panneau/protocol';
import { createExampleDefinition, createMockBackend } from '@panneau/protocol/mock';
import { Button, PanneauRoot } from '@panneau/ui';

import { ActionRunnerProvider, type ActionRunnerProviderProps } from './ActionRunnerProvider';
import { ActionRuns } from './ActionRuns';
import type { ActionAdapter, ActionOutcome, ActionTarget, ClientActionProps } from './types';
import { useActionRunner } from './useActionRunner';

const publish: Action = {
    id: 'publish',
    label: 'Publish',
    kind: 'server',
    scope: ['item', 'selection'],
};

const notify: Action = {
    id: 'notify',
    label: 'Notify',
    kind: 'server',
    scope: ['selection'],
    fields: [
        { name: 'note', type: 'text', label: 'Note', rules: [{ rule: 'required' }] },
        { name: 'urgent', type: 'boolean', label: 'Urgent' },
    ],
    confirm: { confirmLabel: 'Send' },
};

function createAdapter(overrides: Partial<ActionAdapter> = {}): ActionAdapter {
    return {
        runAction: vi.fn(() => Promise.resolve({ result: { message: 'Done.' } })),
        getActionRun: vi.fn(() => Promise.reject(new Error('No runs.'))),
        ...overrides,
    };
}

/** Renders a button that runs an action, and keeps what the run gave. */
function renderRunner(
    target: ActionTarget,
    props: Partial<ActionRunnerProviderProps> & { adapter: ActionAdapter },
    { children, wrap }: { children?: ReactNode; wrap?: (ui: ReactNode) => ReactNode } = {},
) {
    const outcomes: (ActionOutcome | false | Error)[] = [];
    function Run() {
        const run = useActionRunner('pages');
        return (
            <Button
                onPress={() => {
                    run(target).then(
                        (outcome) => outcomes.push(outcome),
                        (error: Error) => outcomes.push(error),
                    );
                }}
            >
                Run
            </Button>
        );
    }
    const ui = (
        <PanneauRoot>
            <ActionRunnerProvider {...props}>
                <Run />
                {children}
            </ActionRunnerProvider>
        </PanneauRoot>
    );
    render(wrap !== undefined ? wrap(ui) : ui);
    return { outcomes, run: () => userEvent.click(screen.getByRole('button', { name: 'Run' })) };
}

describe('ActionRunnerProvider', () => {
    it('runs an action on an item, and shows its result', async () => {
        const adapter = createAdapter();
        const onResult = vi.fn();
        const item = { id: '12', title: 'Home' };
        const { outcomes, run } = renderRunner(
            { action: publish, scope: 'item', item },
            { adapter, onResult },
        );
        await run();
        expect(await screen.findByText('Done.')).toBeInTheDocument();
        expect(adapter.runAction).toHaveBeenCalledWith('pages', 'publish', {
            selection: { ids: ['12'] },
            values: {},
        });
        expect(onResult).toHaveBeenCalledWith(
            { message: 'Done.' },
            { resource: 'pages', target: { action: publish, scope: 'item', item } },
        );
        expect(outcomes).toEqual([{ status: 'done', result: { message: 'Done.' } }]);
    });

    it('names the item or the count of items in its toast', async () => {
        const adapter = createAdapter({
            runAction: vi.fn(() => Promise.resolve({ result: { refresh: 'none' as const } })),
        });
        // Parsed, as the app gives it: actions have their `kind`.
        const definition = createExampleDefinition() as Definition;
        const wrap = (ui: ReactNode) => (
            <PanneauProvider definition={definition}>{ui}</PanneauProvider>
        );
        const { run } = renderRunner(
            { action: publish, scope: 'item', item: { id: '12', title: 'Spring contest' } },
            { adapter },
            { wrap },
        );
        await run();
        expect(
            await screen.findByText('“Publish” is done for “Spring contest”.'),
        ).toBeInTheDocument();
    });

    it('names the count of items a selection changed, and replaces its own toast', async () => {
        const adapter = createAdapter({
            runAction: vi.fn(() =>
                Promise.resolve({ result: { counts: { succeeded: 3 }, refresh: 'none' as const } }),
            ),
        });
        // Parsed, as the app gives it: actions have their `kind`.
        const definition = createExampleDefinition() as Definition;
        const { run } = renderRunner(
            { action: publish, scope: 'selection', selection: { ids: ['1', '2', '3'] }, count: 3 },
            { adapter },
            { wrap: (ui) => <PanneauProvider definition={definition}>{ui}</PanneauProvider> },
        );
        await run();
        expect(await screen.findByText('“Publish” is done for 3 pages.')).toBeInTheDocument();
        await run();
        await waitFor(() => expect(adapter.runAction).toHaveBeenCalledTimes(2));
        expect(await screen.findAllByText('“Publish” is done for 3 pages.')).toHaveLength(1);
    });

    it('offers "Show" for the items a selection changed, without those it skipped', async () => {
        const adapter = createAdapter({
            runAction: vi.fn(() =>
                Promise.resolve({
                    result: {
                        message: '2 pages published.',
                        results: [{ id: '2', status: 'skipped' as const, reason: 'unchanged' }],
                    },
                }),
            ),
        });
        const onShowItems = vi.fn();
        const { run } = renderRunner(
            { action: publish, scope: 'selection', selection: { ids: ['1', '2', '3'] }, count: 3 },
            { adapter, onShowItems },
        );
        await run();
        expect(await screen.findByText('2 pages published.')).toBeInTheDocument();
        // A skipped item has its details, which say more than "Show".
        expect(screen.getByRole('button', { name: 'Details' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Show' })).not.toBeInTheDocument();
    });

    it('opens the list of the items a selection changed with "Show"', async () => {
        const adapter = createAdapter({
            runAction: vi.fn(() => Promise.resolve({ result: { message: '3 pages published.' } })),
        });
        const onShowItems = vi.fn();
        const { run } = renderRunner(
            { action: publish, scope: 'selection', selection: { ids: ['1', '2', '3'] }, count: 3 },
            { adapter, onShowItems },
        );
        await run();
        await userEvent.click(await screen.findByRole('button', { name: 'Show' }));
        expect(onShowItems).toHaveBeenCalledWith('pages', ['1', '2', '3']);
        await waitFor(() => expect(screen.queryByText('3 pages published.')).toBeNull());
    });

    it('has no "Show" for an item, a query selection, or without onShowItems', async () => {
        const adapter = createAdapter();
        const first = renderRunner(
            { action: publish, scope: 'item', item: { id: '12' } },
            { adapter, onShowItems: vi.fn() },
        );
        await first.run();
        expect(await screen.findByText('Done.')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Show' })).not.toBeInTheDocument();
    });

    it('offers "Undo" when the result says how, runs it, and says it is undone', async () => {
        const remove: Action = {
            id: 'delete',
            kind: 'server',
            scope: ['item', 'selection'],
            undoable: true,
        };
        const runAction = vi
            .fn<ActionAdapter['runAction']>()
            .mockResolvedValueOnce({
                result: {
                    message: '2 pages deleted.',
                    refresh: 'list',
                    undo: { action: 'restore', items: ['1', '2'] },
                },
            })
            .mockResolvedValueOnce({ result: { refresh: 'list' } });
        const onResult = vi.fn();
        const { run } = renderRunner(
            { action: remove, scope: 'selection', selection: { ids: ['1', '2', '3'] }, count: 3 },
            { adapter: createAdapter({ runAction }), onResult },
        );
        await run();
        expect(await screen.findByText('2 pages deleted.')).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
        // The undo is an action like any other, on the items the run changed
        await waitFor(() =>
            expect(runAction).toHaveBeenLastCalledWith('pages', 'restore', {
                selection: { ids: ['1', '2'] },
                values: {},
            }),
        );
        expect(await screen.findByText('“Delete” is undone.')).toBeInTheDocument();
        expect(screen.queryByText('2 pages deleted.')).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Undo' })).not.toBeInTheDocument();
        // What the undo changed is refreshed
        expect(onResult).toHaveBeenLastCalledWith(
            { refresh: 'list' },
            expect.objectContaining({
                resource: 'pages',
                target: expect.objectContaining({ selection: { ids: ['1', '2'] } }),
            }),
        );
    });

    it('sends the chosen related items, says what went with the items, and puts them back with the undo (decision 0137)', async () => {
        const remove: Action = {
            id: 'delete',
            kind: 'server',
            scope: ['item', 'selection'],
            undoable: true,
            related: true,
        };
        const runAction = vi
            .fn<ActionAdapter['runAction']>()
            .mockResolvedValueOnce({
                result: {
                    message: '“Order 7” deleted.',
                    related: [
                        {
                            id: 'events',
                            resource: 'events',
                            label: 'Events',
                            items: [{ id: '12' }],
                            total: 1,
                        },
                    ],
                    undo: { action: 'restore', items: ['7'], related: { events: ['12'] } },
                },
            })
            .mockResolvedValueOnce({ result: { refresh: 'list' } });
        const { run } = renderRunner(
            { action: remove, scope: 'item', item: { id: '7' }, related: { events: ['12'] } },
            { adapter: createAdapter({ runAction }) },
        );
        await run();
        expect(runAction).toHaveBeenCalledWith('pages', 'delete', {
            selection: { ids: ['7'] },
            values: {},
            related: { events: ['12'] },
        });
        // Without the labels of its resource, the group is named by its own label
        expect(await screen.findByText('With Events (1)')).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
        await waitFor(() =>
            expect(runAction).toHaveBeenLastCalledWith('pages', 'restore', {
                selection: { ids: ['7'] },
                values: {},
                related: { events: ['12'] },
            }),
        );
    });

    describe('items in use', () => {
        const remove: Action = {
            id: 'delete',
            kind: 'server',
            scope: ['item', 'selection'],
            undoable: true,
        };
        // Parsed, as the app gives it: actions have their `kind`.
        const definition = createExampleDefinition() as Definition;

        it('names the item, without "Undo" or details, when it is the only one', async () => {
            const runAction = vi.fn<ActionAdapter['runAction']>().mockResolvedValue({
                result: {
                    summary: { succeeded: 0, failed: 0, skipped: 1 },
                    results: [{ id: '12', status: 'skipped', reason: 'in_use' }],
                    refresh: 'list',
                },
            });
            const { run } = renderRunner(
                { action: remove, scope: 'item', item: { id: '12', title: 'essai.png' }, count: 1 },
                { adapter: createAdapter({ runAction }) },
                { wrap: (ui) => <PanneauProvider definition={definition}>{ui}</PanneauProvider> },
            );
            await run();
            expect(
                await screen.findByText(
                    '“essai.png” is in use elsewhere: remove it from where it is used, then try again.',
                ),
            ).toBeInTheDocument();
            expect(screen.queryByRole('button', { name: 'Undo' })).not.toBeInTheDocument();
            expect(screen.queryByRole('button', { name: 'Details' })).not.toBeInTheDocument();
        });

        it('says it in French', async () => {
            const runAction = vi.fn<ActionAdapter['runAction']>().mockResolvedValue({
                result: {
                    summary: { succeeded: 0, failed: 0, skipped: 2 },
                    results: [
                        { id: '1', status: 'skipped', reason: 'in_use' },
                        { id: '2', status: 'skipped', reason: 'in_use' },
                    ],
                },
            });
            const { run } = renderRunner(
                { action: remove, scope: 'selection', selection: { ids: ['1', '2'] }, count: 2 },
                { adapter: createAdapter({ runAction }) },
                {
                    wrap: (ui) => (
                        <IntlProvider locale="fr" messages={fr}>
                            <PanneauProvider definition={definition}>{ui}</PanneauProvider>
                        </IntlProvider>
                    ),
                },
            );
            await run();
            expect(
                await screen.findByText(
                    '2 éléments sont utilisés ailleurs : retirez-les de là où ils servent, puis réessayez.',
                ),
            ).toBeInTheDocument();
            expect(screen.queryByRole('button', { name: 'Annuler' })).not.toBeInTheDocument();
            // Which ones, in the details
            expect(screen.getByRole('button', { name: 'Détails' })).toBeInTheDocument();
        });

        it('says it next to what was deleted, whose "Undo" covers only those', async () => {
            const runAction = vi
                .fn<ActionAdapter['runAction']>()
                .mockResolvedValueOnce({
                    result: {
                        summary: { succeeded: 2, failed: 0, skipped: 1 },
                        results: [{ id: '2', status: 'skipped', reason: 'in_use' }],
                        refresh: 'list',
                        undo: { action: 'restore', items: ['1', '3'] },
                    },
                })
                .mockResolvedValueOnce({ result: { refresh: 'list' } });
            const { run } = renderRunner(
                {
                    action: remove,
                    scope: 'selection',
                    selection: { ids: ['1', '2', '3'] },
                    count: 3,
                },
                { adapter: createAdapter({ runAction }) },
                { wrap: (ui) => <PanneauProvider definition={definition}>{ui}</PanneauProvider> },
            );
            await run();
            expect(await screen.findByText('“Delete” is done for 2 pages.')).toBeInTheDocument();
            expect(
                screen.getByText(
                    '2 items done. 1 item is in use elsewhere: remove it from where it is used, then try again.',
                ),
            ).toBeInTheDocument();
            await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
            await waitFor(() =>
                expect(runAction).toHaveBeenLastCalledWith('pages', 'restore', {
                    selection: { ids: ['1', '3'] },
                    values: {},
                }),
            );
        });
    });

    it('says when the undo failed', async () => {
        const runAction = vi
            .fn<ActionAdapter['runAction']>()
            .mockResolvedValueOnce({
                result: { undo: { action: 'unarchive', items: ['1'], params: { reason: 'undo' } } },
            })
            .mockRejectedValueOnce(new Error('Network error'));
        const archive: Action = {
            id: 'archive',
            label: 'Archive',
            kind: 'server',
            scope: ['item'],
            undoable: true,
        };
        const { run } = renderRunner(
            { action: archive, scope: 'item', item: { id: '1' } },
            { adapter: createAdapter({ runAction }) },
        );
        await run();
        await userEvent.click(await screen.findByRole('button', { name: 'Undo' }));
        expect(runAction).toHaveBeenLastCalledWith('pages', 'unarchive', {
            selection: { ids: ['1'] },
            values: { reason: 'undo' },
        });
        expect(await screen.findByText('“Archive” could not be undone.')).toBeInTheDocument();
        expect(screen.getByText('Network error')).toBeInTheDocument();
    });

    it('sends the selection, and no selection for the resource', async () => {
        const adapter = createAdapter();
        const selection = { query: { filter: { status: 'draft' } }, except: ['3'] };
        const first = renderRunner({ action: publish, scope: 'selection', selection }, { adapter });
        await first.run();
        await waitFor(() =>
            expect(adapter.runAction).toHaveBeenLastCalledWith('pages', 'publish', {
                selection,
                values: {},
            }),
        );
    });

    it('counts what didn’t succeed, and lists those items with why', async () => {
        const user = userEvent.setup();
        const result: ActionResult = {
            summary: { succeeded: 10, failed: 1, skipped: 2 },
            results: [
                { id: '14', status: 'failed', message: 'The title is required.' },
                { id: '15', status: 'skipped', reason: 'forbidden' },
                { id: '16', status: 'skipped', reason: 'unchanged' },
            ],
        };
        const adapter = createAdapter({ runAction: () => Promise.resolve({ result }) });
        const { run } = renderRunner(
            { action: publish, scope: 'selection', selection: { ids: ['14', '15'] } },
            { adapter },
        );
        await run();
        expect(await screen.findByText('“Publish” is done.')).toBeInTheDocument();
        expect(screen.getByText('10 items done, 1 failed, 2 skipped')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Details' }));
        const dialog = await screen.findByRole('dialog', { name: '“Publish”: items not done' });
        const rows = within(dialog).getAllByRole('listitem');
        expect(rows.map((row) => row.textContent)).toEqual([
            'Item 14FailedThe title is required.',
            'Item 15SkippedNot allowed',
            'Item 16SkippedUnchanged',
        ]);
        // The close button of the dialog, then the one of its footer.
        await user.click(
            within(dialog).getAllByRole('button', { name: 'Close' })[1] as HTMLElement,
        );
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });

    it('opens the download, and follows the redirect', async () => {
        const download = { url: 'https://example.com/pages.csv', filename: 'pages.csv' };
        const adapter = createAdapter({
            runAction: vi.fn(() => Promise.resolve({ result: { download, redirect: '/exports' } })),
        });
        const onDownload = vi.fn();
        const onNavigate = vi.fn();
        const { run } = renderRunner(
            { action: { ...publish, id: 'export', label: 'Export' }, scope: 'resource' },
            { adapter, onDownload, onNavigate },
        );
        await run();
        await waitFor(() => expect(onDownload).toHaveBeenCalledWith(download));
        expect(onNavigate).toHaveBeenCalledWith('/exports');
        expect(adapter.runAction).toHaveBeenCalledWith('pages', 'export', { values: {} });
        // The toast offers the download again.
        await userEvent.click(screen.getByRole('button', { name: 'Download' }));
        expect(onDownload).toHaveBeenCalledTimes(2);
    });

    it('opens a download with a link by default', async () => {
        const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
            this: HTMLAnchorElement,
        ) {
            expect(this.href).toBe('https://example.com/pages.csv');
            expect(this.download).toBe('pages.csv');
        });
        const adapter = createAdapter({
            runAction: () =>
                Promise.resolve({
                    result: {
                        download: { url: 'https://example.com/pages.csv', filename: 'pages.csv' },
                    },
                }),
        });
        const { run } = renderRunner({ action: publish, scope: 'resource' }, { adapter });
        await run();
        await waitFor(() => expect(click).toHaveBeenCalledTimes(1));
        click.mockRestore();
    });

    it('rejects when the action fails', async () => {
        const adapter = createAdapter({
            runAction: () => Promise.reject(new Error('The server is down.')),
        });
        const { outcomes, run } = renderRunner({ action: publish, scope: 'resource' }, { adapter });
        await run();
        await waitFor(() => expect(outcomes).toEqual([new Error('The server is down.')]));
    });

    describe('review (decision 0145)', () => {
        const importRows: Action = {
            id: 'import',
            label: 'Import',
            kind: 'server',
            scope: ['resource'],
            review: true,
            fields: [
                { name: 'rows', type: 'textarea', label: 'Rows', rules: [{ rule: 'required' }] },
            ],
        };
        const reviewed: ActionResult & { review: ActionReview } = {
            message: '3 rows read.',
            summary: { succeeded: 1, failed: 1, skipped: 1 },
            review: {
                columns: [
                    { id: 'line', label: 'Line' },
                    { id: 'title', label: 'Title' },
                    { id: 'live', label: 'Live' },
                ],
                rows: [
                    { values: { line: 2, title: 'The long shore', live: true } },
                    {
                        values: { line: 3, title: 'Northern lights', live: null },
                        status: 'failed',
                        message: 'The category is unknown.',
                    },
                    {
                        values: { line: 4, title: 'Harbour' },
                        status: 'skipped',
                        message: 'Already there.',
                    },
                ],
                total: 40,
            },
        };

        it('shows the rows of the review, then runs the reviewed values', async () => {
            const user = userEvent.setup();
            const runAction = vi
                .fn<ActionAdapter['runAction']>()
                .mockResolvedValueOnce({ result: reviewed })
                .mockResolvedValueOnce({ result: reviewed })
                .mockResolvedValueOnce({ result: { message: '1 row imported.' } });
            const { outcomes, run } = renderRunner(
                { action: importRows, scope: 'resource' },
                { adapter: createAdapter({ runAction }) },
            );
            await run();
            const dialog = await screen.findByRole('dialog', { name: 'Import' });
            await user.type(within(dialog).getByRole('textbox', { name: 'Rows' }), 'Home');
            await user.click(within(dialog).getByRole('button', { name: 'Review' }));
            const table = await within(dialog).findByRole('table', {
                name: 'What “Import” will do',
            });
            expect(runAction).toHaveBeenLastCalledWith('pages', 'import', {
                values: { rows: 'Home' },
                review: true,
            });
            expect(
                within(dialog).getByRole('textbox', { name: 'Rows', hidden: true }),
            ).not.toBeVisible();
            expect(dialog).toHaveTextContent('3 rows read.');
            expect(dialog).toHaveTextContent(
                '1 row ready, 1 row with an error, and 1 row skipped The first 3 rows of 40.',
            );
            const rows = within(table).getAllByRole('row');
            expect(rows.map((row) => row.textContent)).toEqual([
                'LineTitleLiveStatus',
                '2The long shoreYes',
                '3Northern lightsFailedThe category is unknown.',
                '4HarbourSkippedAlready there.',
            ]);

            // Back: the form again, with its values
            await user.click(within(dialog).getByRole('button', { name: 'Back' }));
            expect(within(dialog).queryByRole('table')).not.toBeInTheDocument();
            expect(within(dialog).getByRole('textbox', { name: 'Rows' })).toHaveValue('Home');

            await user.click(within(dialog).getByRole('button', { name: 'Review' }));
            await within(dialog).findByRole('table');
            await user.click(within(dialog).getByRole('button', { name: 'Import' }));
            await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
            expect(runAction).toHaveBeenLastCalledWith('pages', 'import', {
                values: { rows: 'Home' },
            });
            expect(runAction).toHaveBeenCalledTimes(3);
            expect(outcomes).toEqual([{ status: 'done', result: { message: '1 row imported.' } }]);
        });

        it('stays dirty after a review: closing it asks first', async () => {
            const user = userEvent.setup();
            const runAction = vi.fn<ActionAdapter['runAction']>(() =>
                Promise.resolve({ result: reviewed }),
            );
            const { run } = renderRunner(
                { action: importRows, scope: 'resource' },
                { adapter: createAdapter({ runAction }) },
            );
            await run();
            const dialog = await screen.findByRole('dialog', { name: 'Import' });
            await user.type(within(dialog).getByRole('textbox', { name: 'Rows' }), 'Home');
            await user.click(within(dialog).getByRole('button', { name: 'Review' }));
            await within(dialog).findByRole('table');
            await user.click(within(dialog).getByRole('button', { name: 'Back' }));
            expect(dialog).not.toHaveTextContent('Saved');
            await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
            expect(
                await screen.findByRole('alertdialog', { name: 'Leave without saving?' }),
            ).toBeInTheDocument();
        });

        it('shows the validation errors of the review on the fields', async () => {
            const user = userEvent.setup();
            const runAction = vi.fn<ActionAdapter['runAction']>().mockRejectedValueOnce(
                new ValidationError({
                    type: 'urn:panneau:problem:validation',
                    title: 'Invalid',
                    status: 422,
                    errors: { rows: ['Line 3: the category is unknown.'] },
                }),
            );
            const { run } = renderRunner(
                { action: importRows, scope: 'resource' },
                { adapter: createAdapter({ runAction }) },
            );
            await run();
            const dialog = await screen.findByRole('dialog', { name: 'Import' });
            await user.type(within(dialog).getByRole('textbox', { name: 'Rows' }), 'Home');
            await user.click(within(dialog).getByRole('button', { name: 'Review' }));
            expect(
                await within(dialog).findByText('Line 3: the category is unknown.'),
            ).toBeInTheDocument();
            expect(within(dialog).queryByRole('table')).not.toBeInTheDocument();
        });

        it('disables the run of a blocked review, and says why', async () => {
            const user = userEvent.setup();
            const runAction = vi.fn<ActionAdapter['runAction']>(() =>
                Promise.resolve({
                    result: {
                        ...reviewed,
                        message: 'A failed row stops the import.',
                        review: { ...reviewed.review, blocked: true },
                    },
                }),
            );
            const { run } = renderRunner(
                { action: importRows, scope: 'resource' },
                { adapter: createAdapter({ runAction }) },
            );
            await run();
            const dialog = await screen.findByRole('dialog', { name: 'Import' });
            await user.type(within(dialog).getByRole('textbox', { name: 'Rows' }), 'Home');
            await user.click(within(dialog).getByRole('button', { name: 'Review' }));
            await within(dialog).findByRole('table');
            const button = within(dialog).getByRole('button', { name: 'Import' });
            expect(button).toHaveAttribute('aria-disabled', 'true');
            expect(button).toHaveAccessibleDescription('A failed row stops the import.');
            await user.click(button);
            expect(runAction).toHaveBeenCalledTimes(1);
        });

        it('disables the run when no row is ready', async () => {
            const user = userEvent.setup();
            const runAction = vi.fn<ActionAdapter['runAction']>(() =>
                Promise.resolve({
                    result: {
                        summary: { succeeded: 0, failed: 0, skipped: 1 },
                        review: {
                            columns: [{ id: 'title', label: 'Title' }],
                            rows: [{ values: { title: 'Harbour' }, status: 'skipped' }],
                        },
                    },
                }),
            );
            const { run } = renderRunner(
                { action: importRows, scope: 'resource' },
                { adapter: createAdapter({ runAction }) },
            );
            await run();
            const dialog = await screen.findByRole('dialog', { name: 'Import' });
            await user.type(within(dialog).getByRole('textbox', { name: 'Rows' }), 'Home');
            await user.click(within(dialog).getByRole('button', { name: 'Review' }));
            await within(dialog).findByRole('table');
            expect(within(dialog).getByRole('button', { name: 'Import' })).toHaveAttribute(
                'aria-disabled',
                'true',
            );
            expect(dialog).toHaveTextContent('No row is ready.');
        });

        it('goes back to the form with the validation errors of the run', async () => {
            const user = userEvent.setup();
            const runAction = vi
                .fn<ActionAdapter['runAction']>()
                .mockResolvedValueOnce({ result: reviewed })
                .mockRejectedValueOnce(
                    new ValidationError({
                        type: 'urn:panneau:problem:validation',
                        title: 'Invalid',
                        status: 422,
                        errors: { rows: ['The rows changed since the review.'] },
                    }),
                );
            const { outcomes, run } = renderRunner(
                { action: importRows, scope: 'resource' },
                { adapter: createAdapter({ runAction }) },
            );
            await run();
            const dialog = await screen.findByRole('dialog', { name: 'Import' });
            await user.type(within(dialog).getByRole('textbox', { name: 'Rows' }), 'Home');
            await user.click(within(dialog).getByRole('button', { name: 'Review' }));
            await within(dialog).findByRole('table');
            await user.click(within(dialog).getByRole('button', { name: 'Import' }));
            expect(
                await within(dialog).findByText('The rows changed since the review.'),
            ).toBeVisible();
            expect(within(dialog).queryByRole('table')).not.toBeInTheDocument();
            expect(outcomes).toEqual([]);
        });

        it('moves the focus to the review, and back to the form', async () => {
            const user = userEvent.setup();
            const runAction = vi.fn<ActionAdapter['runAction']>(() =>
                Promise.resolve({ result: reviewed }),
            );
            const { run } = renderRunner(
                { action: importRows, scope: 'resource' },
                { adapter: createAdapter({ runAction }) },
            );
            await run();
            const dialog = await screen.findByRole('dialog', { name: 'Import' });
            await user.type(within(dialog).getByRole('textbox', { name: 'Rows' }), 'Home');
            await user.click(within(dialog).getByRole('button', { name: 'Review' }));
            const table = await within(dialog).findByRole('table');
            await waitFor(() => expect(table.closest('[tabindex="-1"]')).toHaveFocus());
            await user.click(within(dialog).getByRole('button', { name: 'Back' }));
            await waitFor(() =>
                expect(within(dialog).getByRole('button', { name: 'Review' })).toHaveFocus(),
            );
        });

        it('runs the reviewed values with the save keys', async () => {
            const user = userEvent.setup();
            const runAction = vi
                .fn<ActionAdapter['runAction']>()
                .mockResolvedValueOnce({ result: reviewed })
                .mockResolvedValueOnce({ result: { message: '1 row imported.' } });
            const { outcomes, run } = renderRunner(
                { action: importRows, scope: 'resource' },
                { adapter: createAdapter({ runAction }) },
            );
            await run();
            const dialog = await screen.findByRole('dialog', { name: 'Import' });
            await user.type(within(dialog).getByRole('textbox', { name: 'Rows' }), 'Home');
            await user.click(within(dialog).getByRole('button', { name: 'Review' }));
            await within(dialog).findByRole('table');
            await user.keyboard('{Control>}{Enter}{/Control}');
            await waitFor(() =>
                expect(outcomes).toEqual([
                    { status: 'done', result: { message: '1 row imported.' } },
                ]),
            );
            expect(runAction).toHaveBeenLastCalledWith('pages', 'import', {
                values: { rows: 'Home' },
            });
        });

        it('stays on the form when the answer has no review', async () => {
            const user = userEvent.setup();
            const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
            const runAction = vi.fn<ActionAdapter['runAction']>(() =>
                Promise.resolve({ result: { message: 'Done.' } }),
            );
            const { outcomes, run } = renderRunner(
                { action: importRows, scope: 'resource' },
                { adapter: createAdapter({ runAction }) },
            );
            await run();
            const dialog = await screen.findByRole('dialog', { name: 'Import' });
            await user.type(within(dialog).getByRole('textbox', { name: 'Rows' }), 'Home');
            await user.click(within(dialog).getByRole('button', { name: 'Review' }));
            await waitFor(() => expect(error).toHaveBeenCalled());
            expect(within(dialog).queryByRole('table')).not.toBeInTheDocument();
            expect(within(dialog).getByRole('alert')).toBeInTheDocument();
            expect(dialog).not.toHaveTextContent('Saved');
            expect(outcomes).toEqual([]);
            error.mockRestore();
        });

        it('goes back to the form when the run fails', async () => {
            const user = userEvent.setup();
            const runAction = vi
                .fn<ActionAdapter['runAction']>()
                .mockResolvedValueOnce({ result: reviewed })
                .mockRejectedValueOnce(new Error('The server is down.'));
            const { outcomes, run } = renderRunner(
                { action: importRows, scope: 'resource' },
                { adapter: createAdapter({ runAction }) },
            );
            await run();
            const dialog = await screen.findByRole('dialog', { name: 'Import' });
            await user.type(within(dialog).getByRole('textbox', { name: 'Rows' }), 'Home');
            await user.click(within(dialog).getByRole('button', { name: 'Review' }));
            await within(dialog).findByRole('table');
            await user.click(within(dialog).getByRole('button', { name: 'Import' }));
            expect(await within(dialog).findByRole('alert')).toHaveTextContent(
                'The server is down.',
            );
            expect(within(dialog).queryByRole('table')).not.toBeInTheDocument();
            expect(within(dialog).getByRole('textbox', { name: 'Rows' })).toHaveValue('Home');
            expect(outcomes).toEqual([]);
        });

        it('does not close while the reviewed values run', async () => {
            const user = userEvent.setup();
            let finish: (value: { result: ActionResult }) => void = () => undefined;
            const runAction = vi
                .fn<ActionAdapter['runAction']>()
                .mockResolvedValueOnce({ result: reviewed })
                .mockImplementationOnce(
                    () =>
                        new Promise((resolve) => {
                            finish = resolve;
                        }),
                );
            const { outcomes, run } = renderRunner(
                { action: importRows, scope: 'resource' },
                { adapter: createAdapter({ runAction }) },
            );
            await run();
            const dialog = await screen.findByRole('dialog', { name: 'Import' });
            await user.type(within(dialog).getByRole('textbox', { name: 'Rows' }), 'Home');
            await user.click(within(dialog).getByRole('button', { name: 'Review' }));
            await within(dialog).findByRole('table');
            await user.click(within(dialog).getByRole('button', { name: 'Import' }));
            await user.keyboard('{Escape}');
            expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
            expect(screen.getByRole('dialog', { name: 'Import' })).toBeInTheDocument();
            act(() => finish({ result: { message: '1 row imported.' } }));
            await waitFor(() =>
                expect(outcomes).toEqual([
                    { status: 'done', result: { message: '1 row imported.' } },
                ]),
            );
        });

        it('opens the dialog for an action with review and no parameters', async () => {
            const user = userEvent.setup();
            const runAction = vi.fn<ActionAdapter['runAction']>(() =>
                Promise.resolve({ result: reviewed }),
            );
            const { run } = renderRunner(
                {
                    action: { ...importRows, fields: [] },
                    scope: 'resource',
                },
                { adapter: createAdapter({ runAction }) },
            );
            await run();
            const dialog = await screen.findByRole('dialog', { name: 'Import' });
            expect(runAction).not.toHaveBeenCalled();
            await user.click(within(dialog).getByRole('button', { name: 'Review' }));
            expect(await within(dialog).findByRole('table')).toBeInTheDocument();
        });
    });

    describe('parameters', () => {
        it('asks for them in a dialog, validates them, then runs the action', async () => {
            const user = userEvent.setup();
            const adapter = createAdapter();
            const { outcomes, run } = renderRunner(
                { action: notify, scope: 'selection', selection: { ids: ['1'] }, count: 1 },
                { adapter },
            );
            await run();
            const dialog = await screen.findByRole('dialog', { name: 'Notify' });
            await user.click(within(dialog).getByRole('button', { name: 'Send' }));
            expect(await within(dialog).findByText('This field is required.')).toBeInTheDocument();
            expect(adapter.runAction).not.toHaveBeenCalled();

            await user.type(within(dialog).getByRole('textbox', { name: 'Note' }), 'Hello');
            await user.click(within(dialog).getByRole('checkbox', { name: 'Urgent' }));
            await user.click(within(dialog).getByRole('button', { name: 'Send' }));
            await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
            expect(adapter.runAction).toHaveBeenCalledWith('pages', 'notify', {
                selection: { ids: ['1'] },
                values: { note: 'Hello', urgent: true },
            });
            expect(outcomes).toEqual([{ status: 'done', result: { message: 'Done.' } }]);
        });

        it('shows the validation errors of the action endpoint on the fields', async () => {
            const user = userEvent.setup();
            const runAction = vi
                .fn<ActionAdapter['runAction']>()
                .mockRejectedValueOnce(
                    new ValidationError({
                        type: 'urn:panneau:problem:validation',
                        title: 'Invalid',
                        status: 422,
                        errors: { note: ['The note is too rude.'] },
                    }),
                )
                .mockResolvedValueOnce({ result: { message: 'Sent.' } });
            const { run } = renderRunner(
                { action: notify, scope: 'selection', selection: { ids: ['1'] } },
                { adapter: createAdapter({ runAction }) },
            );
            await run();
            const dialog = await screen.findByRole('dialog', { name: 'Notify' });
            await user.type(within(dialog).getByRole('textbox', { name: 'Note' }), 'Rude');
            await user.click(within(dialog).getByRole('button', { name: 'Send' }));
            expect(await within(dialog).findByText('The note is too rude.')).toBeInTheDocument();
            expect(within(dialog).getByRole('textbox', { name: 'Note' })).toHaveAttribute(
                'aria-invalid',
                'true',
            );
            await user.clear(within(dialog).getByRole('textbox', { name: 'Note' }));
            await user.type(within(dialog).getByRole('textbox', { name: 'Note' }), 'Kind');
            await user.click(within(dialog).getByRole('button', { name: 'Send' }));
            expect(await screen.findByText('Sent.')).toBeInTheDocument();
            expect(runAction).toHaveBeenCalledTimes(2);
        });

        it('carry the confirmation of the action, which lists leave to them (#634)', async () => {
            const user = userEvent.setup();
            const adapter = createAdapter();
            const { outcomes, run } = renderRunner(
                {
                    action: {
                        ...notify,
                        confirm: {
                            title: 'Notify {count, plural, one {# author} other {# authors}}?',
                            message: 'They get an email from “{action}”.',
                            confirmLabel: 'Send',
                            cancelLabel: 'Not now',
                        },
                    },
                    scope: 'selection',
                    selection: { ids: ['1', '2'] },
                    count: 2,
                },
                { adapter },
            );
            await run();
            const dialog = await screen.findByRole('dialog', { name: 'Notify 2 authors?' });
            expect(dialog).toHaveTextContent('They get an email from “Notify”.');
            await user.click(within(dialog).getByRole('button', { name: 'Not now' }));
            await waitFor(() => expect(outcomes).toEqual([false]));
            expect(adapter.runAction).not.toHaveBeenCalled();
        });

        it('gives false when the user cancels them', async () => {
            const user = userEvent.setup();
            const adapter = createAdapter();
            const { outcomes, run } = renderRunner(
                { action: notify, scope: 'selection', selection: { ids: ['1'] } },
                { adapter },
            );
            await run();
            const dialog = await screen.findByRole('dialog', { name: 'Notify' });
            await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
            await waitFor(() => expect(outcomes).toEqual([false]));
            expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
            expect(adapter.runAction).not.toHaveBeenCalled();
        });

        it('asks before closing with changed values: "Stay" keeps them', async () => {
            const user = userEvent.setup();
            const adapter = createAdapter();
            const { outcomes, run } = renderRunner(
                { action: notify, scope: 'selection', selection: { ids: ['1'] } },
                { adapter },
            );
            await run();
            const dialog = await screen.findByRole('dialog', { name: 'Notify' });
            await user.type(within(dialog).getByRole('textbox', { name: 'Note' }), 'Hello');
            await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
            const ask = await screen.findByRole('alertdialog', { name: 'Leave without saving?' });
            await user.click(within(ask).getByRole('button', { name: 'Stay' }));
            await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
            expect(within(dialog).getByRole('textbox', { name: 'Note' })).toHaveValue('Hello');
            expect(outcomes).toEqual([]);

            await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
            const again = await screen.findByRole('alertdialog', {
                name: 'Leave without saving?',
            });
            await user.click(within(again).getByRole('button', { name: 'Leave' }));
            await waitFor(() => expect(outcomes).toEqual([false]));
            expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
            expect(adapter.runAction).not.toHaveBeenCalled();
        });

        it('asks before Escape closes it with changed values, and focuses the field back', async () => {
            const user = userEvent.setup();
            const { outcomes, run } = renderRunner(
                { action: notify, scope: 'selection', selection: { ids: ['1'] } },
                { adapter: createAdapter() },
            );
            await run();
            const dialog = await screen.findByRole('dialog', { name: 'Notify' });
            const note = within(dialog).getByRole('textbox', { name: 'Note' });
            await user.type(note, 'Hello');
            await user.keyboard('{Escape}');
            const ask = await screen.findByRole('alertdialog', { name: 'Leave without saving?' });
            await user.click(within(ask).getByRole('button', { name: 'Stay' }));
            await waitFor(() => expect(note).toHaveFocus());
            expect(note).toHaveValue('Hello');
            expect(outcomes).toEqual([]);
        });

        it('closes without asking when nothing changed', async () => {
            const user = userEvent.setup();
            const { outcomes, run } = renderRunner(
                { action: notify, scope: 'selection', selection: { ids: ['1'] } },
                { adapter: createAdapter() },
            );
            await run();
            await screen.findByRole('dialog', { name: 'Notify' });
            await user.keyboard('{Escape}');
            await waitFor(() => expect(outcomes).toEqual([false]));
            expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
        });
    });

    describe('queued runs', () => {
        const queued: ActionRun = {
            id: 'run_1',
            action: 'export',
            resource: 'pages',
            status: 'queued',
            progress: 0,
            total: 200,
        };
        const exportAction: Action = {
            id: 'export',
            label: 'Export',
            kind: 'server',
            scope: ['resource'],
        };

        it('follows a run until it ends, then shows its result', async () => {
            const result: ActionResult = { message: '200 pages exported.', refresh: 'none' };
            // The run only ends once the test has seen it running: a quick second poll could
            // otherwise replace the running state before it is checked.
            let finishRun = () => {};
            const checkedRunning = new Promise<void>((resolve) => {
                finishRun = resolve;
            });
            const getActionRun = vi
                .fn<ActionAdapter['getActionRun']>()
                .mockResolvedValueOnce({ ...queued, status: 'running', progress: 50 })
                .mockImplementation(async () => {
                    await checkedRunning;
                    return { ...queued, status: 'succeeded', progress: 200, result };
                });
            const adapter = createAdapter({
                runAction: () => Promise.resolve({ run: queued }),
                getActionRun,
            });
            const onResult = vi.fn();
            const { outcomes, run } = renderRunner(
                { action: exportAction, scope: 'resource' },
                { adapter, onResult, pollInterval: 10 },
                { children: <ActionRuns /> },
            );
            await run();
            expect(outcomes).toEqual([{ status: 'queued', run: queued }]);
            const runs = await screen.findByRole('list', { name: 'Actions in progress' });
            // No toast when it starts: the list of runs follows it.
            expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
            expect(await within(runs).findByText('50 of 200')).toBeInTheDocument();
            expect(within(runs).getByRole('progressbar', { name: 'Export' })).toHaveAttribute(
                'aria-valuenow',
                '50',
            );
            finishRun();
            expect(await screen.findByText('200 pages exported.')).toBeInTheDocument();
            expect(within(runs).getByText('Done')).toBeInTheDocument();
            expect(onResult).toHaveBeenCalledTimes(1);
            expect(onResult).toHaveBeenCalledWith(
                result,
                expect.objectContaining({ resource: 'pages' }),
            );
            // Finished: no more checks.
            const calls = getActionRun.mock.calls.length;
            await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
            expect(getActionRun).toHaveBeenCalledTimes(calls);

            await userEvent.click(within(runs).getByRole('button', { name: 'Dismiss “Export”' }));
            expect(
                screen.queryByRole('list', { name: 'Actions in progress' }),
            ).not.toBeInTheDocument();
        });

        it('cancels a run, when the adapter can', async () => {
            const cancelActionRun = vi.fn(() => Promise.resolve());
            const getActionRun = vi
                .fn<ActionAdapter['getActionRun']>()
                .mockResolvedValue({ ...queued, status: 'cancelled' });
            const adapter = createAdapter({
                runAction: () => Promise.resolve({ run: queued }),
                getActionRun,
                cancelActionRun,
            });
            const { run } = renderRunner(
                { action: exportAction, scope: 'resource' },
                { adapter, pollInterval: 60_000 },
                { children: <ActionRuns /> },
            );
            await run();
            const runs = await screen.findByRole('list', { name: 'Actions in progress' });
            await userEvent.click(within(runs).getByRole('button', { name: 'Cancel “Export”' }));
            expect(cancelActionRun).toHaveBeenCalledWith('run_1');
            expect(await screen.findByText('“Export” was cancelled.')).toBeInTheDocument();
            expect(within(runs).getByText('Cancelled')).toBeInTheDocument();
        });

        it('says when a run failed, and offers no cancel without the adapter method', async () => {
            const adapter = createAdapter({
                runAction: () => Promise.resolve({ run: queued }),
                getActionRun: () => Promise.resolve({ ...queued, status: 'failed' }),
            });
            const { run } = renderRunner(
                { action: exportAction, scope: 'resource' },
                { adapter, pollInterval: 10 },
                { children: <ActionRuns /> },
            );
            await run();
            const runs = await screen.findByRole('list', { name: 'Actions in progress' });
            expect(within(runs).queryByRole('button', { name: /Cancel/ })).not.toBeInTheDocument();
            expect(await screen.findByText('“Export” failed.')).toBeInTheDocument();
        });
    });

    it('goes to the URL of a link action', async () => {
        const onNavigate = vi.fn();
        const adapter = createAdapter();
        const edit: Action = {
            id: 'edit',
            label: 'Edit',
            kind: 'link',
            url: '/pages/{id}/edit',
            scope: ['item'],
        };
        const { outcomes, run } = renderRunner(
            { action: edit, scope: 'item', item: { id: 'a b' } },
            { adapter, onNavigate },
        );
        await run();
        await waitFor(() => expect(onNavigate).toHaveBeenCalledWith('/pages/a%20b/edit'));
        expect(outcomes).toEqual([{ status: 'navigated', to: '/pages/a%20b/edit' }]);
        expect(adapter.runAction).not.toHaveBeenCalled();
    });

    it('opens a link action with `newTab` in a new tab, during the click', async () => {
        const open = vi.spyOn(window, 'open').mockReturnValue(null);
        const site: Action = {
            id: 'site',
            label: 'View on site',
            kind: 'link',
            url: '/posts/{id}',
            newTab: true,
            scope: ['item'],
        };
        const { outcomes, run } = renderRunner(
            { action: site, scope: 'item', item: { id: '7' } },
            { adapter: createAdapter() },
        );
        await run();
        // Not after a promise: a browser blocks a new tab opened once the click is over
        expect(open).toHaveBeenCalledWith('/posts/7', '_blank', 'noopener,noreferrer');
        await waitFor(() => expect(outcomes).toEqual([{ status: 'navigated', to: '/posts/7' }]));
        open.mockRestore();
    });

    it('asks onNavigate for a new tab for a link action with `newTab`', async () => {
        const onNavigate = vi.fn();
        const site: Action = {
            id: 'site',
            label: 'View on site',
            kind: 'link',
            route: 'site',
            newTab: true,
            scope: ['item'],
        };
        const { run } = renderRunner(
            { action: site, scope: 'item', item: { id: '7' } },
            { adapter: createAdapter(), onNavigate },
        );
        await run();
        expect(onNavigate).toHaveBeenCalledWith(
            { route: 'site', params: { id: '7' } },
            { newTab: true },
        );
    });

    it('renders the handler of a client action, from the plugins or the props', async () => {
        const user = userEvent.setup();
        function Share({ action, target, onDone, onCancel }: ClientActionProps) {
            return (
                <div role="region" aria-label={`${action.label} ${target.item?.id ?? ''}`}>
                    <Button onPress={() => onDone({ message: 'Shared.' })}>Share now</Button>
                    <Button onPress={onCancel}>Not now</Button>
                </div>
            );
        }
        const share: Action = {
            id: 'share',
            label: 'Share',
            kind: 'client',
            component: 'share-dialog',
            scope: ['item'],
        };
        const { outcomes, run } = renderRunner(
            { action: share, scope: 'item', item: { id: '7' } },
            { adapter: createAdapter() },
            {
                wrap: (ui) => (
                    <PanneauProvider
                        plugins={[
                            definePlugin({ id: 'share', actions: { 'share-dialog': Share } }),
                        ]}
                    >
                        {ui}
                    </PanneauProvider>
                ),
            },
        );
        await run();
        await user.click(
            within(await screen.findByRole('region', { name: 'Share 7' })).getByRole('button', {
                name: 'Share now',
            }),
        );
        expect(await screen.findByText('Shared.')).toBeInTheDocument();
        expect(outcomes).toEqual([{ status: 'done', result: { message: 'Shared.' } }]);

        await run();
        await user.click(await screen.findByRole('button', { name: 'Not now' }));
        await waitFor(() => expect(outcomes).toHaveLength(2));
        expect(outcomes[1]).toBe(false);
    });

    it('rejects a client action without a handler', async () => {
        const { outcomes, run } = renderRunner(
            {
                action: { ...publish, kind: 'client', component: 'missing' },
                scope: 'item',
                item: { id: '1' },
            },
            { adapter: createAdapter() },
        );
        await run();
        await waitFor(() =>
            expect(outcomes).toEqual([
                new Error('No handler for the client action "publish" (missing).'),
            ]),
        );
    });

    it('translates its messages', async () => {
        const adapter = createAdapter({
            runAction: () =>
                Promise.resolve({ result: { summary: { succeeded: 2, failed: 1, skipped: 0 } } }),
        });
        const { run } = renderRunner(
            { action: { ...publish, label: 'Publier' }, scope: 'resource' },
            { adapter },
            {
                wrap: (ui) => (
                    <IntlProvider locale="fr" messages={fr}>
                        {ui}
                    </IntlProvider>
                ),
            },
        );
        await run();
        expect(await screen.findByText('« Publier » est terminé.')).toBeInTheDocument();
        expect(screen.getByText('2 éléments traités et 1 échec')).toBeInTheDocument();
    });
});

describe('useActionRunner', () => {
    it('throws outside of a provider', () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        function Outside() {
            useActionRunner('pages');
            return null;
        }
        expect(() => render(<Outside />)).toThrow(
            'useActionRunner() must be used inside <ActionRunnerProvider>.',
        );
        vi.restoreAllMocks();
    });

    it('is the onAction of a list, against a backend that implements the protocol', async () => {
        const user = userEvent.setup();
        const backend = createMockBackend({
            definition: createExampleDefinition(),
            items: {
                pages: [
                    { title: { fr: 'Accueil' }, status: 'published' },
                    { title: { fr: 'Contact' }, status: 'draft' },
                ],
            },
        });
        const adapter = createRestAdapter({ baseUrl: '/panneau/api', fetch: backend.fetch });
        const remove: Action = {
            id: 'delete',
            label: 'Delete',
            kind: 'server',
            scope: ['item', 'selection'],
            placement: ['toolbar'],
        };
        const items = (await adapter.list('pages')).data;
        const list = createList();
        function Pages() {
            const runAction = useActionRunner('pages');
            return (
                <ListView
                    list={list}
                    columns={[{ id: 'status', label: 'Status' }]}
                    items={items}
                    actions={{
                        available: [remove],
                        onRun: runAction,
                    }}
                />
            );
        }
        const onResult = vi.fn();
        render(
            <PanneauRoot>
                <ActionRunnerProvider adapter={adapter} onResult={onResult}>
                    <Pages />
                </ActionRunnerProvider>
            </PanneauRoot>,
        );
        await user.click(screen.getByRole('button', { name: 'Select' }));
        await user.click(screen.getByRole('checkbox', { name: 'Select draft' }));
        await user.click(screen.getByRole('button', { name: 'Delete' }));
        // The backend names the item it deleted (decision 0062)
        expect(await screen.findByText('“Contact” deleted.')).toBeInTheDocument();
        expect(onResult).toHaveBeenCalledWith(
            expect.objectContaining({ refresh: 'list' }),
            expect.objectContaining({ resource: 'pages' }),
        );
        await waitFor(() => expect(list.getState().selection).toEqual({ mode: 'ids', ids: [] }));
        expect((await adapter.list('pages')).data.map((item) => item.status)).toEqual([
            'published',
        ]);
    });
});
