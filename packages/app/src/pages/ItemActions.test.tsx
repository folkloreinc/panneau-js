import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { type ActionAdapter, ActionRunnerProvider } from '@panneau/actions';
import { PanneauProvider } from '@panneau/core';
import { selectItemActions } from '@panneau/core/internal';
import { type Action, Definition, type Item } from '@panneau/protocol/schemas';
import { PanneauRoot } from '@panneau/ui';

import { createDefinition } from '../__fixtures__/definition';
import { ItemActions } from './ItemActions';

const definition = Definition.parse(
    createDefinition({
        resources: [
            {
                id: 'contests',
                label: { singular: 'contest', plural: 'contests' },
                itemTitle: 'title',
                fields: [{ name: 'title', type: 'text', localized: true }],
            },
        ],
    }),
);

const contest: Item = {
    id: '7',
    version: null,
    title: { en: 'Spring contest', fr: 'Concours du printemps' },
    abilities: { delete: true, archive: true },
};

/** The built-in `delete`, as the definition gives it: no label, and a confirmation. */
const remove: Action = {
    id: 'delete',
    kind: 'server',
    scope: ['item'],
    destructive: true,
    confirm: true,
};
const archive: Action = { id: 'archive', label: 'Archive', kind: 'server', scope: ['item'] };

function renderActions(actions: Action[], runAction: ActionAdapter['runAction']) {
    return render(
        <PanneauRoot>
            <PanneauProvider definition={definition}>
                <ActionRunnerProvider
                    adapter={{
                        runAction,
                        getActionRun: () => Promise.reject(new Error('No runs.')),
                    }}
                >
                    <ItemActions
                        resource="contests"
                        actions={selectItemActions(actions, contest, 'form')}
                        item={contest}
                    />
                </ActionRunnerProvider>
            </PanneauProvider>
        </PanneauRoot>,
    );
}

describe('ItemActions names the item (#411)', () => {
    it('in the confirmation of a delete, by its title in the locale of the content', async () => {
        const user = userEvent.setup();
        renderActions([remove], () => Promise.reject(new Error('Gone.')));
        await user.click(screen.getByRole('button', { name: 'Delete' }));
        const dialog = await screen.findByRole('alertdialog', {
            name: 'Delete “Spring contest”?',
        });
        await user.click(within(dialog).getByRole('button', { name: 'Delete' }));
        // And in the toast of a failure
        expect(
            await screen.findByText('“Delete” failed for “Spring contest”.'),
        ).toBeInTheDocument();
        expect(screen.getByText('Gone.')).toBeInTheDocument();
    });

    it('in the toast of an action that fails without a confirmation', async () => {
        const user = userEvent.setup();
        const runAction = vi.fn(() => Promise.reject(new Error('The server is down.')));
        renderActions([archive], runAction);
        await user.click(screen.getByRole('button', { name: 'Archive' }));
        expect(
            await screen.findByText('“Archive” failed for “Spring contest”.'),
        ).toBeInTheDocument();
        expect(runAction).toHaveBeenCalledOnce();
    });
});

describe('ItemActions with parameters (#634)', () => {
    it('asks for them first, in a dialog whose submit button confirms', async () => {
        const user = userEvent.setup();
        const runAction = vi.fn(() => Promise.resolve({ result: { message: 'Archived.' } }));
        renderActions(
            [
                {
                    ...archive,
                    confirm: { message: 'Archive this contest?', confirmLabel: 'Archive it' },
                    fields: [{ name: 'reason', type: 'text', label: 'Reason' }],
                },
            ],
            runAction,
        );
        await user.click(screen.getByRole('button', { name: 'Archive' }));
        const dialog = await screen.findByRole('dialog', { name: 'Archive' });
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
        expect(dialog).toHaveTextContent('Archive this contest?');
        await user.type(within(dialog).getByRole('textbox', { name: 'Reason' }), 'Over');
        await user.click(within(dialog).getByRole('button', { name: 'Archive it' }));
        expect(await screen.findByText('Archived.')).toBeInTheDocument();
        expect(runAction).toHaveBeenCalledWith('contests', 'archive', {
            selection: { ids: ['7'] },
            values: { reason: 'Over' },
        });
    });
});
