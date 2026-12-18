import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

import { Button } from '../button/Button';
import { Checkbox } from '../checkbox/Checkbox';
import { Heading } from '../heading/Heading';
import { Inline } from '../inline/Inline';
import { Select } from '../select/Select';
import { Stack } from '../stack/Stack';
import { TagsInput } from '../tags-input/TagsInput';
import { TextInput } from '../text-input/TextInput';
import type { Density } from '../theme/theme';
import { Tile } from '../tile/Tile';
import { PanneauRoot } from './PanneauRoot';

const meta = {
    title: 'UI/Density',
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const DENSITIES: Exclude<Density, 'auto'>[] = ['compact', 'comfortable', 'touch'];

/** The same controls in each density: heights, control text, paddings and rows change. */
export const Densities: Story = {
    render: () => (
        <Inline align="start" gap={6}>
            {DENSITIES.map((density) => (
                <PanneauRoot key={density} density={density} style={{ width: '16rem' }}>
                    <Stack gap={3}>
                        <Heading level={1}>{density}</Heading>
                        <TextInput label={`Title (${density})`} defaultValue="Spring issue" />
                        <Select
                            label={`Status (${density})`}
                            options={[
                                { value: 'draft', label: 'Draft' },
                                { value: 'published', label: 'Published' },
                            ]}
                            value="draft"
                        />
                        <Checkbox>{`Featured (${density})`}</Checkbox>
                        <TagsInput
                            label={`Topics (${density})`}
                            value={['culture']}
                            onChange={() => undefined}
                        />
                        <Tile
                            title="Spring issue"
                            media={<span data-testid={`thumbnail-${density}`} />}
                        />
                        <Inline gap={2}>
                            <Button size="sm">{`Preview (${density})`}</Button>
                            <Button tone="accent">{`Save (${density})`}</Button>
                        </Inline>
                    </Stack>
                </PanneauRoot>
            ))}
        </Inline>
    ),
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const height = (name: string) =>
            canvas.getByRole('button', { name }).getBoundingClientRect().height;
        await expect(height('Save (compact)')).toBe(32);
        await expect(height('Save (comfortable)')).toBe(36);
        await expect(height('Save (touch)')).toBe(44);
        await expect(height('Preview (touch)')).toBe(36);
        const input = canvas.getByRole('textbox', { name: 'Title (touch)' });
        await expect(getComputedStyle(input).fontSize).toBe('16px');
        // Rows of checkboxes are a target of the density tall: 24px, and 44px in touch
        const row = (name: string) =>
            canvas.getByRole('checkbox', { name }).closest('label')?.getBoundingClientRect().height;
        await expect(row('Featured (compact)')).toBe(24);
        await expect(row('Featured (comfortable)')).toBe(24);
        await expect(row('Featured (touch)')).toBe(44);
        // The tags input is as tall as a text input, with its tags inside
        for (const density of DENSITIES) {
            const heading = canvas.getByRole('heading', { name: density });
            await expect(getComputedStyle(heading).fontSize).toBe(
                { compact: '24px', comfortable: '28px', touch: '30px' }[density],
            );
            const field = canvas.getByRole('textbox', { name: `Title (${density})` });
            const size = { compact: '13px', comfortable: '14px', touch: '16px' }[density];
            await expect(getComputedStyle(field).fontSize).toBe(size);
            await expect(getComputedStyle(canvas.getByText(`Title (${density})`)).fontSize).toBe(
                size,
            );
            await expect(
                getComputedStyle(canvas.getByRole('button', { name: `Save (${density})` }))
                    .fontSize,
            ).toBe(size);
            await expect(getComputedStyle(field).paddingLeft).toBe(
                { compact: '8px', comfortable: '12px', touch: '14px' }[density],
            );
            const thumbnail = canvas.getByTestId(`thumbnail-${density}`).parentElement;
            await expect(thumbnail?.getBoundingClientRect().width).toBe(
                { compact: 32, comfortable: 40, touch: 48 }[density],
            );
            const box = (element: HTMLElement) =>
                (element.parentElement ?? element).getBoundingClientRect().height;
            await expect(box(canvas.getByRole('textbox', { name: `Topics (${density})` }))).toBe(
                canvas.getByRole('textbox', { name: `Title (${density})` }).getBoundingClientRect()
                    .height,
            );
        }
    },
};
