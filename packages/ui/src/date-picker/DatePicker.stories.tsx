import { CalendarDate, CalendarDateTime } from '@internationalized/date';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { DatePicker } from './DatePicker';

const meta = {
    title: 'UI/DatePicker',
    component: DatePicker,
    args: { label: 'Published on', defaultValue: new CalendarDate(2026, 10, 15) },
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Date: Story = {
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        await userEvent.click(canvas.getByRole('button', { name: /Calendar/ }));
        const grid = await body.findByRole('grid');
        await waitFor(() => expect(grid).toBeVisible());
        await userEvent.keyboard('{Escape}');
    },
};

/** With a time: the calendar has a field for it, and stays open after a day is picked. */
export const DateAndTime: Story = {
    args: {
        label: 'Published at',
        granularity: 'minute',
        defaultValue: new CalendarDateTime(2026, 10, 15, 9, 30),
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        await userEvent.click(canvas.getByRole('button', { name: /Calendar/ }));
        const dialog = await body.findByRole('dialog');
        await userEvent.click(within(dialog).getByRole('button', { name: /October 20, 2026/ }));
        await expect(within(dialog).getByRole('group', { name: 'Time' })).toBeVisible();
        await userEvent.click(within(dialog).getByRole('button', { name: 'Done' }));
        await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    },
};

export const WithErrors: Story = { args: { errors: ['This date is too early.'] } };

/** The background of read-only controls, read from the tokens of the story's scheme. */
function readOnlyBackground(element: Element): string {
    const probe = element.ownerDocument.createElement('span');
    probe.style.backgroundColor =
        'var(--panneau-input-bg-readonly, var(--panneau-color-surface-sunken))';
    element.append(probe);
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color;
}

/**
 * A date nobody edits here: its box is sunken, as the box of a read-only text, without the button
 * of the calendar. A disabled one is faded.
 */
export const ReadOnlyAndDisabled: Story = {
    args: {
        granularity: 'minute',
        defaultValue: new CalendarDateTime(2026, 10, 15, 9, 30),
    },
    render: (args) => (
        <div style={{ display: 'grid', gap: '1rem' }}>
            <DatePicker {...args} label="Read-only" isReadOnly />
            <DatePicker {...args} label="Disabled" isDisabled />
            <DatePicker {...args} label="Editable" />
        </div>
    ),
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const readOnly = canvas.getByRole('group', { name: 'Read-only' });
        await expect(readOnly).toHaveAttribute('data-readonly', 'true');
        await expect(getComputedStyle(readOnly).backgroundColor).toBe(readOnlyBackground(readOnly));
        await expect(within(readOnly).queryByRole('button')).not.toBeInTheDocument();
        const disabled = canvas.getByRole('group', { name: 'Disabled' });
        await expect(getComputedStyle(disabled).cursor).toBe('not-allowed');
        await expect(within(disabled).getByRole('button', { name: /Calendar/ })).toBeDisabled();
    },
};
