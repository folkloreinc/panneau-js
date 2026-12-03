import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Fieldset } from './Fieldset';

describe('Fieldset', () => {
    it('groups controls under a legend, with a description and errors', () => {
        render(
            <Fieldset
                legend="Address"
                description="Where to send it"
                errors={['Incomplete.']}
                isRequired
            >
                <input aria-label="Street" />
            </Fieldset>,
        );
        const group = screen.getByRole('group', { name: 'Address' });
        expect(group).toHaveAccessibleDescription('Where to send it Incomplete.');
        expect(group).toHaveAttribute('aria-invalid', 'true');
        expect(screen.getByRole('textbox', { name: 'Street' })).toBeInTheDocument();
    });

    it('disables its controls', () => {
        render(
            <Fieldset legend="Address" isDisabled>
                <input aria-label="Street" />
            </Fieldset>,
        );
        expect(screen.getByRole('textbox')).toBeDisabled();
    });

    it('names the group by its legend when controls share its line', () => {
        render(
            <Fieldset legend="Title" legendEnd={<button type="button">FR</button>} isRequired>
                <input aria-label="Title in French" />
            </Fieldset>,
        );
        const group = screen.getByRole('group', { name: 'Title' });
        expect(group.querySelector('legend')).toBeNull();
        expect(screen.getByRole('button', { name: 'FR' })).toBeInTheDocument();
    });

    it('puts the description above the content, or below it', () => {
        const { rerender } = render(
            <Fieldset legend="Title" description="Shown in lists">
                <input aria-label="Title" />
            </Fieldset>,
        );
        const group = screen.getByRole('group', { name: 'Title' });
        const help = screen.getByText('Shown in lists');
        const input = screen.getByRole('textbox');
        expect(help.compareDocumentPosition(input) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        rerender(
            <Fieldset legend="Title" description="Shown in lists" descriptionPlacement="below">
                <input aria-label="Title" />
            </Fieldset>,
        );
        expect(
            screen
                .getByText('Shown in lists')
                .compareDocumentPosition(screen.getByRole('textbox')) &
                Node.DOCUMENT_POSITION_PRECEDING,
        ).toBeTruthy();
        expect(group).toHaveAccessibleDescription('Shown in lists');
    });
});
