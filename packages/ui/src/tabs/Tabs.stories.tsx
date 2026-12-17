import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';

import { Badge } from '../badge/Badge';
import { TextInput } from '../text-input/TextInput';
import { Tab, TabList, TabPanel, Tabs } from './Tabs';

const meta = { title: 'UI/Tabs', component: Tabs } satisfies Meta<typeof Tabs>;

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
