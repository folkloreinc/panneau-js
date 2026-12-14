import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { PanneauProvider } from '@panneau/core';
import { Definition } from '@panneau/protocol/schemas';

import { createDefinition } from '../../__fixtures__/definition';
import { ResourceHelp, hasResourceHelp, parseHelp } from './ResourceHelp';

const definition = Definition.parse(createDefinition());
const label = { singular: 'Screening', plural: 'Screenings' };

function renderHelp(help: string | undefined) {
    return render(
        <PanneauProvider definition={definition}>
            <ResourceHelp resource={help === undefined ? { label } : { label, help }} />
        </PanneauProvider>,
    );
}

describe('parseHelp (decision 0134)', () => {
    it('reads paragraphs separated by a blank line, and lines that start with a dash as a list', () => {
        expect(
            parseHelp(
                'Screenings are created by orders.\nThey start unpublished.\n\n- Feature\n- Short\n\n',
            ),
        ).toEqual([
            { type: 'p', text: 'Screenings are created by orders. They start unpublished.' },
            { type: 'ul', items: ['Feature', 'Short'] },
        ]);
    });

    it('keeps a paragraph whose lines are not all items as a paragraph', () => {
        expect(parseHelp('Types:\n- Feature')).toEqual([{ type: 'p', text: 'Types: - Feature' }]);
    });
});

describe('ResourceHelp (decision 0134)', () => {
    it('is left out without a help', () => {
        renderHelp(undefined);
        expect(screen.queryByRole('button')).toBeNull();
        renderHelp('  ');
        expect(screen.queryByRole('button')).toBeNull();
        expect(hasResourceHelp({ help: ' ' })).toBe(false);
    });

    it('opens the help of the resource in a popover from its button', async () => {
        const user = userEvent.setup();
        renderHelp('Screenings are created by orders.\n\n- Feature\n- Short');
        await user.click(screen.getByRole('button', { name: 'Help: Screenings' }));
        const dialog = await screen.findByRole('dialog', { name: 'Help: Screenings' });
        expect(within(dialog).getByText('Screenings are created by orders.')).toBeInTheDocument();
        expect(
            within(dialog)
                .getAllByRole('listitem')
                .map((item) => item.textContent),
        ).toEqual(['Feature', 'Short']);
        await user.keyboard('{Escape}');
        expect(screen.queryByRole('dialog')).toBeNull();
    });
});
