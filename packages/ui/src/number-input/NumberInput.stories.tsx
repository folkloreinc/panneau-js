import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';

import { NumberInput } from './NumberInput';

const meta = {
    title: 'UI/NumberInput',
    component: NumberInput,
    args: { label: 'Duration', suffix: 'min', minValue: 0 },
} satisfies Meta<typeof NumberInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Controlled: Story = {
    render: function Render(args) {
        const [value, setValue] = useState<number | null>(30);
        return <NumberInput {...args} value={value} onChange={setValue} />;
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.click(canvas.getByRole('button', { name: /Increase/ }));
        await expect(canvas.getByRole('textbox', { name: 'Duration' })).toHaveValue('31');
    },
};

export const Currency: Story = {
    args: {
        label: 'Price',
        suffix: undefined,
        defaultValue: 12.5,
        formatOptions: { style: 'currency', currency: 'CAD' },
    },
};

export const WithErrors: Story = { args: { errors: ['This value must be at least 1.'] } };

/** A number nobody edits here: a sunken box without steppers. A disabled one is faded. */
export const ReadOnlyAndDisabled: Story = {
    args: { defaultValue: 30 },
    render: (args) => (
        <div style={{ display: 'grid', gap: '1rem' }}>
            <NumberInput {...args} label="Read-only" isReadOnly />
            <NumberInput {...args} label="Disabled" isDisabled />
        </div>
    ),
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const [readOnly, disabled] = canvas.getAllByRole('group');
        await expect(readOnly).toHaveAttribute('data-readonly', 'true');
        await expect(within(readOnly as HTMLElement).queryByRole('button')).toBeNull();
        await expect(getComputedStyle(disabled as Element).cursor).toBe('not-allowed');
    },
};
