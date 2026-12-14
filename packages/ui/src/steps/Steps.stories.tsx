import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import { Steps } from './Steps';

const meta = {
    title: 'UI/Steps',
    component: Steps,
    args: {
        items: [
            { id: 'edition', label: 'Year and dates', status: 'done', reachable: true },
            { id: 'selection', label: 'Selection', status: 'current' },
            { id: 'films', label: 'Films', status: 'upcoming' },
        ],
        onPress: fn(),
    },
} satisfies Meta<typeof Steps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The second of three steps: the first one done, and pressable to go back to it. */
export const Current: Story = {
    play: async ({ canvasElement, args }) => {
        const canvas = within(canvasElement);
        const nav = canvas.getByRole('navigation', { name: 'Progress' });
        await expect(within(nav).getAllByRole('listitem')[1]).toHaveAttribute(
            'aria-current',
            'step',
        );
        await userEvent.click(canvas.getByRole('button', { name: /^Year and dates\W+done$/ }));
        await expect(args.onPress).toHaveBeenCalledWith('edition');
    },
};

/** A step skipped by the user, which they can go back to. */
export const Skipped: Story = {
    args: {
        items: [
            { id: 'author', label: 'Author', status: 'done', reachable: true },
            { id: 'page', label: 'First page', status: 'skipped', reachable: true },
            { id: 'photo', label: 'Photo', status: 'current' },
        ],
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(canvas.getByRole('button', { name: /^First page\W+skipped$/ })).toBeVisible();
    },
};

/** In a narrow container: one line and a bar, the steps still read by assistive technologies. */
export const Compact: Story = {
    decorators: [
        (Story) => (
            <div style={{ width: '20rem' }}>
                <Story />
            </div>
        ),
    ],
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(canvas.getByText('Step 2 of 3 · Selection')).toBeVisible();
        await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
    },
};
