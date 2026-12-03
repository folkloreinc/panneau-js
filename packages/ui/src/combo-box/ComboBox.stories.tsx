import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { ComboBox, type ComboBoxItem } from './ComboBox';

const AUTHORS: ComboBoxItem[] = [
    { id: '1', label: 'Ada Lovelace', description: 'Analytical engine' },
    { id: '2', label: 'Grace Hopper', description: 'Compilers' },
    { id: '3', label: 'Katherine Johnson' },
    { id: '4', label: 'Margaret Hamilton' },
];

const meta = {
    title: 'UI/ComboBox',
    component: ComboBox,
    args: { label: 'Author', items: AUTHORS, placeholder: 'Search authors' },
} satisfies Meta<typeof ComboBox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const LocalFilter: Story = {
    render: function Render(args) {
        const [query, setQuery] = useState('');
        const [value, setValue] = useState<string | null>(null);
        const items = AUTHORS.filter((author) =>
            author.label.toLowerCase().includes(query.toLowerCase()),
        );
        return (
            <ComboBox
                {...args}
                items={items}
                inputValue={query}
                onInputChange={setQuery}
                value={value}
                onChange={(id) => {
                    setValue(id);
                    setQuery(AUTHORS.find((author) => author.id === id)?.label ?? '');
                }}
            />
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        const input = canvas.getByRole('combobox', { name: 'Author' });
        await userEvent.type(input, 'hop');
        await userEvent.click(await body.findByRole('option', { name: /Grace Hopper/ }));
        await expect(input).toHaveValue('Grace Hopper');
    },
};

const MANY_AUTHORS: ComboBoxItem[] = Array.from({ length: 30 }, (_, index) => ({
    id: String(index + 1),
    label: `Author ${index + 1}`,
    description: `Wrote ${index + 1} articles`,
}));

/**
 * More items than the popover has room for: the list scrolls, and each item keeps the height of its
 * label and its description.
 */
export const ManyDescribedItems: Story = {
    args: { items: MANY_AUTHORS },
    render: function Render(args) {
        const [query, setQuery] = useState('');
        const [value, setValue] = useState<string | null>(null);
        return (
            <ComboBox
                {...args}
                inputValue={query}
                onInputChange={setQuery}
                value={value}
                onChange={setValue}
            />
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        await userEvent.type(canvas.getByRole('combobox', { name: 'Author' }), 'author');
        const listBox = await body.findByRole('listbox');
        await waitFor(() => expect(listBox).toBeVisible());
        await expect(listBox.scrollHeight).toBeGreaterThan(listBox.clientHeight);

        const options = within(listBox).getAllByRole('option');
        await expect(options).toHaveLength(MANY_AUTHORS.length);
        for (const [index, option] of options.entries()) {
            // Nothing of an item overflows it, onto the next one
            await expect(option.scrollHeight).toBeLessThanOrEqual(option.clientHeight);
            const next = options[index + 1];
            if (next !== undefined) {
                await expect(
                    within(option).getByText(/Wrote/).getBoundingClientRect().bottom,
                ).toBeLessThanOrEqual(next.getBoundingClientRect().top);
            }
        }
        await userEvent.keyboard('{Escape}');
    },
};

export const Loading: Story = { args: { items: [], isLoading: true } };

export const WithErrors: Story = { args: { errors: ['This field is required.'] } };
