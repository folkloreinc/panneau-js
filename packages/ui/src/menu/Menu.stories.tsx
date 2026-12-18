import type { Meta, StoryObj } from '@storybook/react-vite';
import { Copy, Ellipsis, Pencil, Trash } from 'lucide-react';
import { useState } from 'react';
import type { Selection } from 'react-aria-components';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { ACCOUNTS, StoryAvatar } from '../__fixtures__/accounts';
import { IconButton } from '../icon-button/IconButton';
import { PillTrigger } from '../pill-trigger/PillTrigger';
import { Menu, MenuItem, MenuSection, MenuSeparator, MenuTrigger } from './Menu';

const meta = {
    title: 'UI/Menu',
    component: Menu,
    args: { onAction: fn(), 'aria-label': 'Page actions' },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Actions, with the keys of their shortcuts at their end. */
export const Actions: Story = {
    render: (args) => (
        <MenuTrigger>
            <IconButton icon={Ellipsis} label="More actions" showTooltip={false} />
            <Menu {...args}>
                <MenuItem id="edit" icon={Pencil} shortcut="e">
                    Edit
                </MenuItem>
                <MenuItem
                    id="duplicate"
                    icon={Copy}
                    description="With its blocks"
                    shortcut="Mod+Shift+D"
                >
                    Duplicate
                </MenuItem>
                <MenuSeparator />
                <MenuItem id="delete" icon={Trash} isDanger>
                    Delete
                </MenuItem>
            </Menu>
        </MenuTrigger>
    ),
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.click(canvas.getByRole('button', { name: 'More actions' }));
        // The keys of a shortcut at the end of its item, which they describe (decision 0112)
        const edit = await canvas.findByRole('menuitem', { name: 'Edit' });
        await expect(edit).toHaveAccessibleDescription('E');
        const duplicate = canvas.getByRole('menuitem', { name: 'Duplicate' });
        await expect(duplicate).toHaveAccessibleDescription(
            /With its blocks.*(⇧⌘D|Ctrl\+Shift\+D)/,
        );
        await userEvent.click(duplicate);
        await expect(args.onAction).toHaveBeenCalled();
    },
};

/**
 * Items with long labels, left open: the menu is as wide as they need, from the start of its
 * trigger, and each label stays inside its item.
 */
export const OpenWithLongLabels: Story = {
    tags: ['visual'],
    render: (args) => (
        <MenuTrigger>
            <PillTrigger>Export</PillTrigger>
            <Menu {...args} aria-label="Export">
                <MenuItem id="spreadsheet" icon={Copy} shortcut="Mod+Shift+E">
                    Export the selected articles as a spreadsheet
                </MenuItem>
                <MenuItem
                    id="newsletter"
                    icon={Pencil}
                    description="The articles of this week, with their images and their credits"
                >
                    Prepare a newsletter from the published articles
                </MenuItem>
                <MenuSeparator />
                <MenuItem id="archive" icon={Trash} isDanger>
                    Remove the exported files of the previous months
                </MenuItem>
            </Menu>
        </MenuTrigger>
    ),
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        const trigger = canvas.getByRole('button', { name: 'Export' });
        await userEvent.click(trigger);
        const menu = await body.findByRole('menu', { name: 'Export' });
        await waitFor(() => expect(menu).toBeVisible());
        const box = (element: Element) => element.getBoundingClientRect();
        // Under its trigger, from its start (`bottom start`)
        const popover = menu.closest('.panneau-popover') ?? menu;
        // Once it has popped in: it grows from a smaller scale
        await waitFor(() => expect(popover).not.toHaveAttribute('data-entering'));
        await expect(Math.abs(box(popover).left - box(trigger).left)).toBeLessThanOrEqual(1);
        await expect(box(popover).top).toBeGreaterThanOrEqual(box(trigger).bottom);
        // Nothing scrolls sideways, and each item is inside the menu, its label inside the item
        await expect(popover.scrollWidth).toBeLessThanOrEqual(popover.clientWidth);
        const items = within(menu).getAllByRole('menuitem');
        await expect(items).toHaveLength(3);
        for (const item of items) {
            await expect(box(item).left).toBeGreaterThanOrEqual(box(popover).left);
            await expect(box(item).right).toBeLessThanOrEqual(box(popover).right);
            await expect(item.scrollWidth).toBeLessThanOrEqual(item.clientWidth);
            const label = within(item).getByText(/^(Export|Prepare|Remove) /);
            await expect(box(label).right).toBeLessThanOrEqual(box(item).right);
        }
    },
};

const GROUPS = [1, 2, 3];
const GROUP_ITEMS = Array.from({ length: 10 }, (_, index) => index + 1);

/**
 * More items than the popover has room for: the menu scrolls, each item keeps the height of its
 * label and its description, and the separators stay.
 */
export const ManyDescribedItems: Story = {
    render: (args) => (
        <MenuTrigger>
            <IconButton icon={Ellipsis} label="More actions" showTooltip={false} />
            <Menu {...args}>
                {GROUPS.flatMap((group) => [
                    ...(group > 1 ? [<MenuSeparator key={`separator-${group}`} />] : []),
                    ...GROUP_ITEMS.map((item) => (
                        <MenuItem
                            key={`${group}-${item}`}
                            id={`${group}-${item}`}
                            description={`Of group ${group}`}
                        >
                            {`Action ${group}.${item}`}
                        </MenuItem>
                    )),
                ])}
            </Menu>
        </MenuTrigger>
    ),
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        await userEvent.click(canvas.getByRole('button', { name: 'More actions' }));
        const menu = await body.findByRole('menu');
        await waitFor(() => expect(menu).toBeVisible());
        await expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight);

        const items = within(menu).getAllByRole('menuitem');
        await expect(items).toHaveLength(GROUPS.length * GROUP_ITEMS.length);
        for (const item of items) {
            // Nothing of an item overflows it, onto the next one
            await expect(item.scrollHeight).toBeLessThanOrEqual(item.clientHeight);
        }
        const separators = within(menu).getAllByRole('separator');
        await expect(separators).toHaveLength(GROUPS.length - 1);
        for (const separator of separators) {
            await expect(separator.offsetHeight).toBe(1);
        }
        await userEvent.keyboard('{Escape}');
    },
};

function AccountPickerDemo({
    onSelectionChange,
}: {
    onSelectionChange?: (keys: Selection) => void;
}) {
    const [accountId, setAccountId] = useState('ada');
    const account = ACCOUNTS.find(({ id }) => id === accountId) ?? ACCOUNTS[0];
    return (
        <MenuTrigger>
            <PillTrigger
                size="sm"
                media={account !== undefined ? <StoryAvatar account={account} /> : undefined}
            >
                {account?.name}
            </PillTrigger>
            <Menu
                aria-label="Accounts"
                selectionMode="single"
                disallowEmptySelection
                selectedKeys={[accountId]}
                onSelectionChange={(keys) => {
                    onSelectionChange?.(keys);
                    const [key] = keys === 'all' ? [] : [...keys];
                    if (key !== undefined) {
                        setAccountId(String(key));
                    }
                }}
                footer="Only this step changes."
            >
                <MenuSection title="Publish on">
                    {ACCOUNTS.map((item) => (
                        <MenuItem
                            key={item.id}
                            id={item.id}
                            media={<StoryAvatar account={item} />}
                            description={item.handle}
                        >
                            {item.name}
                        </MenuItem>
                    ))}
                </MenuSection>
            </Menu>
        </MenuTrigger>
    );
}

/**
 * Picking one of several connected accounts: a pill trigger shows the current one, and the menu
 * has a section with a header, items with an avatar and a handle, a check on the selected one,
 * and a footer note.
 */
export const AccountPicker: Story = {
    render: (args) => <AccountPickerDemo onSelectionChange={args.onSelectionChange} />,
    args: { onSelectionChange: fn() },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        await userEvent.click(canvas.getByRole('button', { name: 'Ada Lovelace' }));
        const section = await body.findByRole('group', { name: 'Publish on' });
        await waitFor(() => expect(section).toBeVisible());
        await expect(body.getByText('Only this step changes.')).toBeVisible();
        const selected = body.getByRole('menuitemradio', { name: 'Ada Lovelace' });
        await expect(selected).toHaveAttribute('aria-checked', 'true');
        await expect(selected).toHaveAttribute('data-selected', 'true');

        // Arrow keys move between items, never to the footer.
        await userEvent.keyboard('{ArrowDown}');
        await expect(body.getByRole('menuitemradio', { name: 'Grace Hopper' })).toHaveFocus();
        await userEvent.keyboard('{ArrowDown}');
        await expect(body.getByRole('menuitemradio', { name: 'Studio Lumen' })).toHaveFocus();
        await userEvent.keyboard('{ArrowUp}{Enter}');
        await expect(args.onSelectionChange).toHaveBeenCalled();
        await expect(
            await canvas.findByRole('button', { name: 'Grace Hopper' }),
        ).toBeInTheDocument();
    },
};

/** Several choices at once: each selected item has a check. */
export const MultipleSelection: Story = {
    render: (args) => (
        <MenuTrigger>
            <PillTrigger>Columns</PillTrigger>
            <Menu
                {...args}
                aria-label="Columns"
                selectionMode="multiple"
                defaultSelectedKeys={['title', 'status']}
            >
                <MenuSection title="Show">
                    <MenuItem id="title">Title</MenuItem>
                    <MenuItem id="status">Status</MenuItem>
                    <MenuItem id="author">Author</MenuItem>
                </MenuSection>
            </Menu>
        </MenuTrigger>
    ),
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        await userEvent.click(canvas.getByRole('button', { name: 'Columns' }));
        const author = await body.findByRole('menuitemcheckbox', { name: 'Author' });
        await expect(author).toHaveAttribute('aria-checked', 'false');
        await userEvent.click(author);
        await expect(author).toHaveAttribute('aria-checked', 'true');
        await expect(body.getByRole('menuitemcheckbox', { name: 'Title' })).toHaveAttribute(
            'aria-checked',
            'true',
        );
    },
};
