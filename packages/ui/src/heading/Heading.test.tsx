import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Heading } from './Heading';

describe('Heading', () => {
    it('is a level 2 heading by default', () => {
        render(<Heading>Members</Heading>);
        const heading = screen.getByRole('heading', { level: 2, name: 'Members' });
        expect(heading).toHaveClass('panneau-heading');
    });

    it('renders the level asked for, with its props', () => {
        render(
            <>
                <Heading level={1} size="display-1" id="title">
                    Dashboard
                </Heading>
                <Heading level={6}>Notes</Heading>
            </>,
        );
        const title = screen.getByRole('heading', { level: 1 });
        expect(title).toHaveAttribute('id', 'title');
        expect(screen.getByRole('heading', { level: 6, name: 'Notes' })).toBeInTheDocument();
    });
});
