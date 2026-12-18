import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { TextInput } from '../text-input/TextInput';
import { type OptionValue, Select, type SelectOption } from './Select';

const OPTIONS: SelectOption[] = [
    { value: 'draft', label: 'Draft' },
    { value: 'review', label: 'In review', description: 'Waiting for an editor' },
    { value: 'published', label: 'Published' },
    { value: 'archived', label: 'Archived', disabled: true },
];

const meta = {
    title: 'UI/Select',
    component: Select,
    args: { label: 'Status', options: OPTIONS },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Single: Story = {
    render: function Render(args) {
        const [value, setValue] = useState<OptionValue | null>(null);
        return <Select {...args} multiple={false} value={value} onChange={setValue} />;
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        await userEvent.click(canvas.getByRole('button', { name: /Status/ }));
        await userEvent.click(await body.findByRole('option', { name: /In review/ }));
        const trigger = canvas.getByRole('button', { name: /Status/ });
        await expect(trigger).toHaveTextContent('In review');
        // The chosen label starts at the padding of the trigger, and sits in its middle
        const box = trigger.getBoundingClientRect();
        const label = within(trigger).getByText('In review').getBoundingClientRect();
        const padding = parseFloat(getComputedStyle(trigger).paddingInlineStart);
        await expect(Math.abs(label.left - box.left - padding)).toBeLessThanOrEqual(1);
        await expect(
            Math.abs((label.top + label.bottom) / 2 - (box.top + box.bottom) / 2),
        ).toBeLessThanOrEqual(1);
    },
};

/**
 * `onClear`: a select that can be emptied, such as a filter. With a value, a button in place of its
 * arrow empties it, and the focus goes back to the select.
 */
export const Clearable: Story = {
    render: function Render(args) {
        const [value, setValue] = useState<OptionValue | null>('draft');
        return (
            <Select
                {...args}
                multiple={false}
                value={value}
                onChange={setValue}
                onClear={() => setValue(null)}
                clearLabel="Clear the status"
            />
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const trigger = canvas.getByRole('button', { name: /Status/ });
        const clear = canvas.getByRole('button', { name: 'Clear the status' });
        const box = trigger.getBoundingClientRect();
        const button = clear.getBoundingClientRect();
        await expect(button.right).toBeLessThanOrEqual(box.right + 1);
        await expect(button.left).toBeGreaterThan(box.left + box.width / 2);
        await userEvent.click(clear);
        await expect(trigger).toHaveTextContent('Select…');
        await expect(trigger).toHaveFocus();
        await expect(canvas.queryByRole('button', { name: 'Clear the status' })).toBeNull();
    },
};

/** Several options read as one line, their labels in a list, cut when it is too long. */
export const Multiple: Story = {
    render: function Render(args) {
        const [value, setValue] = useState<OptionValue[]>(['draft', 'review', 'published']);
        return (
            <div style={{ maxWidth: '16rem' }}>
                <Select {...args} label="Statuses" multiple value={value} onChange={setValue} />
            </div>
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const trigger = canvas.getByRole('button', { name: /Statuses/ });
        await expect(trigger).toHaveTextContent('Draft, In review, and Published');
        await expect(trigger).not.toHaveTextContent('Waiting for an editor');
        // One line: the trigger keeps the height of a control, where options would stack.
        await expect(trigger.getBoundingClientRect().height).toBeLessThan(48);
    },
};

export const Required: Story = { args: { isRequired: true, description: 'Pick one.' } };

/** An invalid select has the red border of an invalid text input. */
export const WithErrors: Story = {
    args: { errors: ['This value is not one of the choices.'] },
    render: (args) => (
        <div style={{ display: 'grid', gap: '1rem' }}>
            <Select {...args} />
            <TextInput label="Title" errors={['This field is required.']} />
            <Select {...args} label="Category" errors={[]} />
        </div>
    ),
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const border = (element: Element) => getComputedStyle(element).borderTopColor;
        const trigger = canvas.getByRole('button', { name: /Status/ });
        const input = canvas.getByRole('textbox', { name: 'Title' });
        const valid = canvas.getByRole('button', { name: /Category/ });
        await expect(border(trigger)).toBe(border(input.closest('[data-invalid]') ?? input));
        await expect(border(trigger)).not.toBe(border(valid));
    },
};

/**
 * `labelInside`: the label in the button, before the value (`Status: Draft`), as the filters of a
 * list's toolbar have it. The whole control opens the options, which line up with it; the label
 * stays the name of the select.
 */
export const LabelInside: Story = {
    render: function Render(args) {
        const [value, setValue] = useState<OptionValue | null>('draft');
        return (
            <div style={{ width: '14rem' }}>
                <Select
                    {...args}
                    multiple={false}
                    labelInside
                    value={value}
                    onChange={setValue}
                    onClear={() => setValue(null)}
                />
            </div>
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        const trigger = canvas.getByRole('button', { name: /Status/ });
        const label = trigger.querySelector('.panneau-list-box-inside-label');
        await expect(label).toHaveTextContent('Status');
        // Before the value, on its line
        const value = within(trigger).getByText('Draft');
        await expect(label?.getBoundingClientRect().right).toBeLessThanOrEqual(
            value.getBoundingClientRect().left,
        );
        await userEvent.click(label as Element);
        const listBox = await body.findByRole('listbox');
        await waitFor(() => expect(listBox).toBeVisible());
        const popover = listBox.closest('[data-trigger]') ?? listBox;
        await expect(
            Math.abs(popover.getBoundingClientRect().left - trigger.getBoundingClientRect().left),
        ).toBeLessThan(2);
        await userEvent.keyboard('{Escape}');
    },
};

/**
 * In a page scrolled down (a long form, a list's last filters): the first press opens the options,
 * with a mouse and with a finger, and pressing elsewhere closes them. The page doesn't move.
 */
export const InAScrolledPage: Story = {
    render: function Render(args) {
        const [value, setValue] = useState<OptionValue | null>('draft');
        return (
            <div>
                <div style={{ height: '150vh' }} />
                <Select
                    {...args}
                    multiple={false}
                    value={value}
                    onChange={setValue}
                    onClear={() => setValue(null)}
                />
                <div style={{ height: '150vh' }} />
            </div>
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        const view = canvasElement.ownerDocument.defaultView ?? window;
        const trigger = canvas.getByRole('button', { name: /Status/ });
        trigger.scrollIntoView({ block: 'center' });
        const scrolled = view.scrollY;
        await expect(scrolled).toBeGreaterThan(0);

        // The options open, and stay open once their animation is over
        const isOpen = async () => {
            const listBox = await body.findByRole('listbox');
            await waitFor(() => expect(listBox).toBeVisible());
            await new Promise((resolve) => setTimeout(resolve, 300));
            await expect(listBox).toBeInTheDocument();
            await expect(view.scrollY).toBe(scrolled);
        };

        await userEvent.click(trigger);
        await isOpen();
        await userEvent.keyboard('{Escape}');
        await waitFor(() => expect(body.queryByRole('listbox')).toBeNull());

        // A finger: the options open when it lifts, on the first tap
        await userEvent.pointer([{ keys: '[TouchA>]', target: trigger }, { keys: '[/TouchA]' }]);
        await isOpen();
        await userEvent.keyboard('{Escape}');
    },
};

const LONG_OPTIONS: SelectOption[] = [
    { value: 'draft', label: 'Draft, waiting for a second reading' },
    {
        value: 'review',
        label: 'In review by the editor in chief and the legal team',
        description: 'Until both have approved it',
    },
    { value: 'published', label: 'Published on the site and in the newsletter of the week' },
];

/**
 * Options with labels longer than the select is wide, left open: the options from the start of the
 * select, as wide as they need, and each label inside its option.
 */
export const OpenWithLongOptions: Story = {
    tags: ['visual'],
    args: { options: LONG_OPTIONS },
    render: function Render(args) {
        const [value, setValue] = useState<OptionValue | null>('draft');
        return (
            <div style={{ width: '14rem' }}>
                <Select {...args} multiple={false} value={value} onChange={setValue} />
            </div>
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        const trigger = canvas.getByRole('button', { name: /Status/ });
        // Opened from the keyboard: a pointer left on the button shows its hover state or not,
        // depending on when the browser notices the popover over it, which its screenshot can't.
        trigger.focus();
        await userEvent.keyboard('{ArrowDown}');
        const listBox = await body.findByRole('listbox');
        await waitFor(() => expect(listBox).toBeVisible());
        const box = (element: Element) => element.getBoundingClientRect();
        // Under the select, from its start
        const popover = listBox.closest('.panneau-popover') ?? listBox;
        // Once it has popped in: it grows from a smaller scale
        await waitFor(() => expect(popover).not.toHaveAttribute('data-entering'));
        await expect(Math.abs(box(popover).left - box(trigger).left)).toBeLessThanOrEqual(1);
        await expect(box(popover).top).toBeGreaterThanOrEqual(box(trigger).bottom);
        // Nothing scrolls sideways, and each label is inside its option
        await expect(popover.scrollWidth).toBeLessThanOrEqual(popover.clientWidth);
        await expect(listBox.scrollWidth).toBeLessThanOrEqual(listBox.clientWidth);
        for (const { label } of LONG_OPTIONS) {
            const option = within(listBox).getByRole('option', {
                name: (name) => name.startsWith(label),
            });
            await expect(box(option).right).toBeLessThanOrEqual(box(popover).right);
            await expect(option.scrollWidth).toBeLessThanOrEqual(option.clientWidth);
            await expect(box(within(option).getByText(label)).right).toBeLessThanOrEqual(
                box(option).right,
            );
        }
    },
};

const MANY_OPTIONS: SelectOption[] = Array.from({ length: 30 }, (_, index) => ({
    value: `section-${index + 1}`,
    label: `Section ${index + 1}`,
    description: `The articles of section ${index + 1}`,
}));

/**
 * More options than the popover has room for: the list scrolls, and each option keeps the height of
 * its label and its description.
 */
export const ManyDescribedOptions: Story = {
    args: { label: 'Section', options: MANY_OPTIONS },
    render: function Render(args) {
        const [value, setValue] = useState<OptionValue | null>(null);
        return <Select {...args} multiple={false} value={value} onChange={setValue} />;
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        await userEvent.click(canvas.getByRole('button', { name: /Section/ }));
        const listBox = await body.findByRole('listbox');
        await waitFor(() => expect(listBox).toBeVisible());
        await expect(listBox.scrollHeight).toBeGreaterThan(listBox.clientHeight);

        const options = within(listBox).getAllByRole('option', { name: /Section/ });
        await expect(options).toHaveLength(MANY_OPTIONS.length);
        for (const [index, option] of options.entries()) {
            // Nothing of an option overflows it, onto the next one
            await expect(option.scrollHeight).toBeLessThanOrEqual(option.clientHeight);
            const next = options[index + 1];
            if (next !== undefined) {
                await expect(
                    within(option)
                        .getByText(/The articles/)
                        .getBoundingClientRect().bottom,
                ).toBeLessThanOrEqual(next.getBoundingClientRect().top);
            }
        }
        await userEvent.keyboard('{Escape}');
    },
};

/**
 * A choice nobody changes here: its value in a sunken box, without the arrow, at its full
 * contrast. A disabled select is faded.
 */
export const ReadOnlyAndDisabled: Story = {
    render: () => (
        <div style={{ display: 'grid', gap: '1rem' }}>
            <Select label="Read-only" options={OPTIONS} value="review" isReadOnly />
            <Select label="Disabled" options={OPTIONS} value="review" isDisabled />
        </div>
    ),
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const readOnly = canvas.getByRole('button', { name: /Read-only/ });
        await expect(readOnly).toBeDisabled();
        await expect(getComputedStyle(readOnly).opacity).toBe('1');
        await expect(getComputedStyle(readOnly).cursor).toBe('default');
        const disabled = canvas.getByRole('button', { name: /Disabled/ });
        await expect(getComputedStyle(disabled).cursor).toBe('not-allowed');
    },
};
