import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { type StepItem, Steps } from './Steps';

const items: StepItem[] = [
    { id: 'edition', label: 'Year and dates', status: 'done', reachable: true },
    { id: 'selection', label: 'Selection', status: 'current' },
    { id: 'films', label: 'Films', status: 'upcoming' },
];

describe('Steps', () => {
    it('is a named navigation with every step in order, the current one marked', () => {
        render(<Steps items={items} />);
        const nav = screen.getByRole('navigation', { name: 'Progress' });
        const steps = within(nav).getAllByRole('listitem');
        expect(steps).toHaveLength(3);
        expect(steps[1]).toHaveAttribute('aria-current', 'step');
        expect(steps[0]).not.toHaveAttribute('aria-current');
        expect(steps[0]).toHaveTextContent('Year and dates, done');
        expect(steps[2]).toHaveTextContent('3Films');
    });

    it('says which steps were skipped', () => {
        render(
            <Steps
                items={[
                    { id: 'a', label: 'One', status: 'skipped' },
                    { id: 'b', label: 'Two', status: 'current' },
                ]}
            />,
        );
        expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('One, skipped');
    });

    it('makes a button of a step the user can go back to, with onPress', async () => {
        const onPress = vi.fn();
        render(<Steps items={items} onPress={onPress} />);
        expect(screen.getAllByRole('button')).toHaveLength(1);
        await userEvent.click(screen.getByRole('button', { name: /^Year and dates\W+done$/ }));
        expect(onPress).toHaveBeenCalledWith('edition');
    });

    it('has no button without onPress', () => {
        render(<Steps items={items} />);
        expect(screen.queryByRole('button')).toBeNull();
    });

    it('draws the compact line of the current step, hidden from assistive technologies', () => {
        const { container } = render(<Steps items={items} />);
        const line = container.querySelector('[aria-hidden="true"] p');
        expect(line).toHaveTextContent('Step 2 of 3 · Selection');
    });

    it('takes its label', () => {
        render(<Steps items={items} label="New edition" />);
        expect(screen.getByRole('navigation', { name: 'New edition' })).toBeInTheDocument();
    });
});
