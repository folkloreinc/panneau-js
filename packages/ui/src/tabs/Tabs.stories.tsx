import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Badge } from '../badge/Badge';
import { TextInput } from '../text-input/TextInput';
import { Tab, TabList, TabPanel, Tabs } from './Tabs';

const meta = {
    title: 'UI/Tabs',
    component: Tabs,
    parameters: {
        viewport: {
            options: {
                phone: {
                    name: 'Phone',
                    styles: { width: '390px', height: '844px' },
                    type: 'mobile',
                },
            },
        },
    },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithErrorCount: Story = {
    render: (args) => (
        <Tabs {...args}>
            <TabList aria-label="Sections of the form">
                <Tab id="content">Content</Tab>
                <Tab id="seo">
                    SEO
                    <Badge tone="danger" label="2 errors">
                        2
                    </Badge>
                </Tab>
                <Tab id="sharing">Sharing</Tab>
                <Tab id="advanced">Advanced settings</Tab>
            </TabList>
            <TabPanel id="content">
                <TextInput label="Title" />
            </TabPanel>
            <TabPanel id="seo">
                <TextInput label="Meta title" errors={['This field is required.']} />
            </TabPanel>
            <TabPanel id="sharing">Sharing settings</TabPanel>
            <TabPanel id="advanced">Advanced settings</TabPanel>
        </Tabs>
    ),
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.click(canvas.getByRole('tab', { name: /SEO/ }));
        await expect(canvas.getByRole('tabpanel')).toHaveTextContent('Meta title');
        // The selected tab stands on the line under the list, which goes on under it: its fill
        // stops above the line, drawn by the list (which scrolls), without a second line.
        const list = canvas.getByRole('tablist');
        const selected = canvas.getByRole('tab', { selected: true });
        await expect(getComputedStyle(list).borderBottomWidth).toBe('0px');
        await expect(selected.getBoundingClientRect().bottom).toBe(
            list.getBoundingClientRect().bottom,
        );
        await expect(getComputedStyle(selected).backgroundClip).toBe('padding-box');
        await expect(getComputedStyle(selected).borderBottomColor).toBe('rgba(0, 0, 0, 0)');
        await expect(getComputedStyle(selected, '::after').content).toBe('none');
    },
};

/** The sections of a long form: the selected tab stands on the line, filled with a tint of the accent. */
export const FormSections: Story = {
    render: (args) => (
        <Tabs {...args} defaultSelectedKey="classification">
            <TabList aria-label="Sections of the film">
                <Tab id="film">Film</Tab>
                <Tab id="images">Images and trailer</Tab>
                <Tab id="classification">Classification</Tab>
                <Tab id="credits">Credits</Tab>
                <Tab id="access">Access</Tab>
            </TabList>
            <TabPanel id="film">
                <TextInput label="Title" />
            </TabPanel>
            <TabPanel id="images">Images and trailer</TabPanel>
            <TabPanel id="classification">
                <TextInput label="Categories" />
            </TabPanel>
            <TabPanel id="credits">
                <TextInput label="Filmmakers" />
            </TabPanel>
            <TabPanel id="access">Access</TabPanel>
        </Tabs>
    ),
};

const SECTIONS = [
    'Content',
    'Media',
    'Classification',
    'Credits',
    'Screenings',
    'Access',
    'Sharing',
    'Advanced settings',
];

function isInView(list: HTMLElement, tab: HTMLElement) {
    const box = list.getBoundingClientRect();
    const rect = tab.getBoundingClientRect();
    return rect.left >= box.left - 0.5 && rect.right <= box.right + 0.5;
}

/**
 * More tabs than a phone shows: the row scrolls sideways. The side that has more tabs fades out,
 * under a button that scrolls it, and the selected tab is scrolled into view.
 */
export const ManyTabsOnAPhone: Story = {
    tags: ['visual'],
    globals: { viewport: { value: 'phone', isRotated: false } },
    render: (args) => (
        <Tabs {...args} defaultSelectedKey="Sharing">
            <TabList aria-label="Sections of the film">
                {SECTIONS.map((section) => (
                    <Tab key={section} id={section}>
                        {section}
                    </Tab>
                ))}
            </TabList>
            {SECTIONS.map((section) => (
                <TabPanel key={section} id={section}>
                    <TextInput label={section} />
                </TabPanel>
            ))}
        </Tabs>
    ),
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const list = canvas.getByRole('tablist');
        // The selected tab, past the edge at first, is in view, with more tabs on both sides.
        await waitFor(() =>
            expect(isInView(list, canvas.getByRole('tab', { selected: true }))).toBe(true),
        );
        await waitFor(() => expect(list.parentElement).toHaveAttribute('data-overflow-left'));
        await expect(list.parentElement).toHaveAttribute('data-overflow-right');
    },
};

/** The keys and the scroll buttons move along a row of tabs wider than a phone. */
export const ScrollingManyTabs: Story = {
    globals: { viewport: { value: 'phone', isRotated: false } },
    render: (args) => (
        <Tabs {...args} defaultSelectedKey="Sharing">
            <TabList aria-label="Sections of the film">
                {SECTIONS.map((section) => (
                    <Tab key={section} id={section}>
                        {section}
                    </Tab>
                ))}
            </TabList>
            {SECTIONS.map((section) => (
                <TabPanel key={section} id={section}>
                    <TextInput label={section} />
                </TabPanel>
            ))}
        </Tabs>
    ),
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const list = canvas.getByRole('tablist');
        const scroller = list.parentElement;
        // The arrow keys bring the next tab into view, up to the last one: nothing more on its right.
        await userEvent.click(canvas.getByRole('tab', { name: 'Sharing' }));
        await userEvent.keyboard('{ArrowRight}');
        const last = canvas.getByRole('tab', { name: 'Advanced settings' });
        await expect(last).toHaveAttribute('aria-selected', 'true');
        await waitFor(() => expect(isInView(list, last)).toBe(true));
        await waitFor(() => expect(scroller).not.toHaveAttribute('data-overflow-right'));
        await expect(scroller?.querySelectorAll('button')).toHaveLength(1);
        // The button on the left scrolls back: the pointer doesn't need to swipe.
        const back = scroller?.querySelector('button');
        if (back != null) {
            await userEvent.click(back);
        }
        await waitFor(() => expect(scroller).toHaveAttribute('data-overflow-right'));
        // Home goes to the first tab: nothing more on its left, and no button there.
        await userEvent.keyboard('{Home}');
        const first = canvas.getByRole('tab', { name: 'Content' });
        await expect(first).toHaveAttribute('aria-selected', 'true');
        await waitFor(() => expect(scroller).not.toHaveAttribute('data-overflow-left'));
        await expect(isInView(list, first)).toBe(true);
    },
};

/** Tabs that fit: no fade and no button. */
export const AllTabsFit: Story = {
    globals: { viewport: { value: 'phone', isRotated: false } },
    render: (args) => (
        <Tabs {...args}>
            <TabList aria-label="Sections of the film">
                <Tab id="content">Content</Tab>
                <Tab id="media">Media</Tab>
                <Tab id="credits">Credits</Tab>
            </TabList>
            <TabPanel id="content">Content</TabPanel>
            <TabPanel id="media">Media</TabPanel>
            <TabPanel id="credits">Credits</TabPanel>
        </Tabs>
    ),
    play: async ({ canvasElement }) => {
        const list = within(canvasElement).getByRole('tablist');
        await expect(list.parentElement).not.toHaveAttribute('data-overflow-left');
        await expect(list.parentElement).not.toHaveAttribute('data-overflow-right');
        await expect(list.parentElement?.querySelector('button')).toBeNull();
        await expect(getComputedStyle(list).maskImage).toBe('none');
    },
};
