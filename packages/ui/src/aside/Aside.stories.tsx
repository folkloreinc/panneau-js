import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Badge } from '../badge/Badge';
import { Button } from '../button/Button';
import { Card } from '../card/Card';
import { Stack } from '../stack/Stack';
import { TextInput } from '../text-input/TextInput';
import { Text } from '../text/Text';
import { Aside, AsideLayout, AsidePanel } from './Aside';

const meta = {
    title: 'UI/Aside',
    component: Aside,
    args: { label: 'Details' },
} satisfies Meta<typeof Aside>;

export default meta;
type Story = StoryObj<typeof meta>;

function Content() {
    return (
        <Stack gap={4}>
            {Array.from({ length: 8 }, (_, index) => (
                <Card key={index}>
                    <Text>{`Row ${String(index + 1)}`}</Text>
                </Card>
            ))}
        </Stack>
    );
}

function Panels() {
    return (
        <>
            <AsidePanel id="publication" title="Publication">
                <Text>Published on November 9, 2026</Text>
            </AsidePanel>
            <AsidePanel id="dates" title="Dates" defaultCollapsed>
                <TextInput label="Starts" />
            </AsidePanel>
            <AsidePanel title="Help" isCollapsible={false}>
                <Text>What goes with the content.</Text>
            </AsidePanel>
        </>
    );
}

/** Beside the content from 56rem of the layout, with its title, its buttons and a toolbar. */
export const Beside: Story = {
    render: (args) => (
        <div style={{ maxWidth: '70rem' }}>
            <AsideLayout
                narrow="overlay"
                aside={
                    <Aside
                        {...args}
                        title="Hello world"
                        toolbar={<Button size="sm">Edit</Button>}
                        isWidenable
                        onClose={() => undefined}
                    >
                        <Panels />
                    </Aside>
                }
            >
                <Content />
            </AsideLayout>
        </div>
    ),
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const aside = canvas.getByRole('region', { name: 'Details' });
        await expect(getComputedStyle(aside).position).toBe('sticky');
        const before = aside.getBoundingClientRect().width;
        await userEvent.click(canvas.getByRole('button', { name: 'Widen the panel' }));
        await expect(aside).toHaveAttribute('data-wide', 'true');
        await expect(aside.getBoundingClientRect().width).toBeGreaterThan(before);
        await userEvent.click(canvas.getByRole('button', { name: 'Narrow the panel' }));
    },
};

/** In a narrow layout, a form's aside goes below its content. */
export const Below: Story = {
    render: (args) => (
        <div style={{ maxWidth: '30rem' }}>
            <AsideLayout
                aside={
                    <Aside {...args} label="Sidebar">
                        {<Panels />}
                    </Aside>
                }
            >
                <Content />
            </AsideLayout>
        </div>
    ),
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const aside = canvas.getByRole('region', { name: 'Sidebar' });
        await expect(getComputedStyle(aside).position).toBe('static');
        const trigger = canvas.getByRole('button', { name: 'Dates' });
        await expect(trigger).toHaveAttribute('aria-expanded', 'false');
        await userEvent.click(trigger);
        await expect(canvas.getByRole('textbox', { name: 'Starts' })).toBeVisible();
    },
};

/** In a narrow layout, an aside that opens on demand goes over the content, and closes. */
export const Overlay: Story = {
    render: function Render(args) {
        const [open, setOpen] = useState(true);
        return (
            <div style={{ maxWidth: '30rem' }}>
                <AsideLayout
                    narrow="overlay"
                    aside={
                        open ? (
                            <Aside {...args} title="Hello world" onClose={() => setOpen(false)}>
                                <Panels />
                            </Aside>
                        ) : null
                    }
                >
                    <Button onPress={() => setOpen(true)}>Open</Button>
                    <Content />
                </AsideLayout>
            </div>
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const aside = canvas.getByRole('region', { name: 'Details' });
        await expect(getComputedStyle(aside).position).toBe('fixed');
        await userEvent.click(canvas.getByRole('button', { name: 'Close' }));
        await expect(canvas.queryByRole('region', { name: 'Details' })).toBeNull();
    },
};

/**
 * Over the content at every width (decision 0099), for an aside that opens on demand next to a
 * list: the content keeps its width when it opens or closes.
 */
export const OverlayWhenWide: Story = {
    render: function Render(args) {
        const [open, setOpen] = useState(false);
        return (
            <div style={{ maxWidth: '70rem' }}>
                <AsideLayout
                    placement="overlay"
                    aside={
                        open ? (
                            <Aside
                                {...args}
                                title="Hello world"
                                isWidenable
                                onClose={() => setOpen(false)}
                            >
                                <Panels />
                            </Aside>
                        ) : null
                    }
                >
                    <Button onPress={() => setOpen(true)}>Open</Button>
                    <Content />
                </AsideLayout>
            </div>
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const row = canvas.getByText('Row 1');
        const width = row.getBoundingClientRect().width;
        await userEvent.click(canvas.getByRole('button', { name: 'Open' }));
        const aside = canvas.getByRole('region', { name: 'Details' });
        await expect(getComputedStyle(aside).position).toBe('fixed');
        await expect(row.getBoundingClientRect().width).toBe(width);
        // Over a wide layout, it can still be widened
        await expect(canvas.getByRole('button', { name: 'Widen the panel' })).toBeVisible();
        await userEvent.click(canvas.getByRole('button', { name: 'Close' }));
        await expect(canvas.queryByRole('region', { name: 'Details' })).toBeNull();
        await expect(row.getBoundingClientRect().width).toBe(width);
    },
};

const ITEMS = [
    { title: 'Spring issue', status: 'Published', subtitle: 'Edited on March 2, 2026' },
    { title: 'Summer issue', status: 'Expired', subtitle: 'Edited on June 14, 2026' },
    { title: 'Fall issue', status: 'Draft', subtitle: 'Edited on September 30, 2026' },
] as const;

/**
 * The item of a list over it, with its state after its title and a line under it: the buttons of
 * the header and ↑ ↓ go through the list without closing the panel. ↑ ↓ act on the aside itself,
 * never on a field or a menu inside it.
 */
export const PreviousAndNext: Story = {
    render: function Render(args) {
        const [index, setIndex] = useState(0);
        const item = ITEMS[index] ?? ITEMS[0];
        return (
            <div style={{ maxWidth: '70rem' }}>
                <AsideLayout
                    placement="overlay"
                    aside={
                        <Aside
                            {...args}
                            title={item.title}
                            titleEnd={
                                <Badge tone={item.status === 'Expired' ? 'warning' : 'neutral'}>
                                    {item.status}
                                </Badge>
                            }
                            subtitle={item.subtitle}
                            isWidenable
                            onClose={() => undefined}
                            {...(index > 0 ? { onPrevious: () => setIndex(index - 1) } : {})}
                            {...(index < ITEMS.length - 1
                                ? { onNext: () => setIndex(index + 1) }
                                : {})}
                        >
                            <AsidePanel title="Notes" isCollapsible={false}>
                                <TextInput label="Note" />
                            </AsidePanel>
                        </Aside>
                    }
                >
                    <Content />
                </AsideLayout>
            </div>
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const aside = canvas.getByRole('region', { name: 'Details' });
        const heading = within(aside).getByRole('heading', { level: 2 });
        await expect(heading).toHaveTextContent('Spring issue');
        await expect(within(aside).getByText('Published')).toBeVisible();
        await expect(within(aside).getByText('Edited on March 2, 2026')).toBeVisible();
        const previous = canvas.getByRole('button', { name: 'Previous item' });
        const next = canvas.getByRole('button', { name: 'Next item' });
        // At the first item, previous is disabled and keeps its label
        await expect(previous).toBeDisabled();
        await userEvent.click(next);
        await expect(heading).toHaveTextContent('Summer issue');
        await expect(within(aside).getByText('Expired')).toBeVisible();
        await userEvent.click(next);
        await expect(heading).toHaveTextContent('Fall issue');
        await expect(next).toBeDisabled();
        // The aside takes the focus of the button that got disabled, for the keys
        await expect(aside).toHaveFocus();
        await userEvent.keyboard('{ArrowUp}');
        await expect(heading).toHaveTextContent('Summer issue');
        await userEvent.keyboard('{ArrowDown}');
        await expect(heading).toHaveTextContent('Fall issue');
        await userEvent.keyboard('{ArrowUp}{ArrowUp}');
        await expect(heading).toHaveTextContent('Spring issue');
        // In a field inside it, the arrows are the field's
        const field = canvas.getByRole('textbox', { name: 'Note' });
        await userEvent.type(field, 'Hello');
        await userEvent.keyboard('{ArrowDown}{ArrowDown}');
        await expect(heading).toHaveTextContent('Spring issue');
        await expect(field).toHaveFocus();
        // The header keeps its other buttons, after previous and next
        const buttons = within(aside.querySelector('header') ?? aside).getAllByRole('button');
        await expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual([
            'Previous item',
            'Next item',
            'Widen the panel',
            'Close',
        ]);
    },
};

/**
 * Before the content of a narrow layout, its button shows what follows its title. ↑ ↓ still act
 * on the aside itself.
 */
export const BeforeWithStatus: Story = {
    render: function Render(args) {
        const [index, setIndex] = useState(1);
        const item = ITEMS[index] ?? ITEMS[0];
        return (
            <div style={{ maxWidth: '30rem' }}>
                <AsideLayout
                    narrow="before"
                    aside={
                        <Aside
                            {...args}
                            title={item.title}
                            titleEnd={<Badge tone="warning">{item.status}</Badge>}
                            subtitle={item.subtitle}
                            onPrevious={() => setIndex(Math.max(0, index - 1))}
                            onNext={() => setIndex(Math.min(ITEMS.length - 1, index + 1))}
                        >
                            <Panels />
                        </Aside>
                    }
                >
                    <Content />
                </AsideLayout>
            </div>
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const aside = canvas.getByRole('region', { name: 'Details' });
        await waitFor(() => expect(aside).toHaveAttribute('data-before', 'true'));
        await expect(canvas.getByRole('button', { name: 'Summer issue Expired' })).toBeVisible();
        await expect(canvas.queryByText('Edited on June 14, 2026')).toBeNull();
        aside.focus();
        await userEvent.keyboard('{ArrowDown}');
        await expect(canvas.getByRole('button', { name: 'Fall issue Draft' })).toBeVisible();
    },
};

/**
 * Its title while it loads, without what follows it nor its subtitle: the buttons of the aside
 * stay.
 */
export const Loading: Story = {
    args: {
        isLoading: true,
        titleEnd: <Badge>Draft</Badge>,
        subtitle: 'Edited on March 2, 2026',
        onNext: () => undefined,
        onClose: () => undefined,
    },
    render: (args) => (
        <div style={{ maxWidth: '24rem' }}>
            <Aside {...args} />
        </div>
    ),
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const aside = canvas.getByRole('region', { name: 'Details' });
        await expect(aside.querySelector('.panneau-skeleton')).not.toBeNull();
        await expect(canvas.queryByRole('heading')).toBeNull();
        await expect(canvas.queryByText('Draft')).toBeNull();
        await expect(canvas.queryByText('Edited on March 2, 2026')).toBeNull();
        await expect(canvas.getByRole('button', { name: 'Previous item' })).toBeDisabled();
        await expect(canvas.getByRole('button', { name: 'Next item' })).toBeEnabled();
        await expect(canvas.getByRole('button', { name: 'Close' })).toBeEnabled();
    },
};
