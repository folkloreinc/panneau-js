/**
 * The summary of a media of a library, over its form on its edit page: its preview and what is
 * known about its file, in a card.
 */
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

import { MediaSummary } from './MediaSummary';
import { PageLayout } from './PageHeader';

const harbour = `data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="#7dd3fc"/><rect y="2" width="4" height="1" fill="#0369a1"/><circle cx="3" cy="0.8" r="0.4" fill="#fde047"/></svg>',
)}`;

const meta = {
    title: 'App/Media summary',
    component: MediaSummary,
    parameters: { layout: 'fullscreen' },
    decorators: [
        (Story) => (
            <PageLayout>
                <Story />
            </PageLayout>
        ),
    ],
} satisfies Meta<typeof MediaSummary>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The value of a CSS property once a token is resolved, read from an element in the page. */
function resolved(
    container: HTMLElement,
    property: 'backgroundColor' | 'borderTopColor',
    value: string,
) {
    const probe = document.createElement('div');
    probe.style[property] = value;
    container.append(probe);
    const result = getComputedStyle(probe)[property];
    probe.remove();
    return result;
}

/** An image: its preview beside its properties, in a card. */
export const Image: Story = {
    args: {
        item: {
            id: 'med_1',
            version: null,
            abilities: {},
            file: { name: 'harbour.svg', url: harbour },
            media: {
                type: 'image',
                mime: 'image/svg+xml',
                size: 482_000,
                url: harbour,
                width: 4000,
                height: 3000,
            },
        },
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const summary = canvas.getByRole('region', { name: 'Details' });
        await expect(within(summary).getAllByRole('term')).toHaveLength(4);
        // A card: the sunken surface and the border of the tokens, and a padding around its content
        const style = getComputedStyle(summary);
        await expect(style.backgroundColor).toBe(
            resolved(summary, 'backgroundColor', 'var(--panneau-color-surface-sunken)'),
        );
        await expect(style.borderTopColor).toBe(
            resolved(summary, 'borderTopColor', 'var(--panneau-color-border)'),
        );
        await expect(parseFloat(style.borderTopWidth)).toBeGreaterThan(0);
        await expect(parseFloat(style.paddingTop)).toBeGreaterThan(0);
        await expect(parseFloat(style.paddingLeft)).toBeGreaterThan(0);
        // The preview sits on the card, without a frame of its own (its image is decorative,
        // `alt=""`, without a role)
        const preview = summary.querySelector('img')?.parentElement;
        if (preview === undefined || preview === null) {
            throw new Error('No preview');
        }
        await expect(getComputedStyle(preview).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    },
};

const lighthouse = `data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 4"><rect width="3" height="4" fill="#fecaca"/><rect x="1.1" y="1" width="0.8" height="3" fill="#ffffff"/><rect x="1.1" y="1.6" width="0.8" height="0.4" fill="#dc2626"/><rect x="1.1" y="2.6" width="0.8" height="0.4" fill="#dc2626"/></svg>',
)}`;

/** A portrait image, narrower than its column: it sits on the card, without a second frame. */
export const Portrait: Story = {
    args: {
        item: {
            id: 'med_3',
            version: null,
            abilities: {},
            file: { name: 'lighthouse.svg', url: lighthouse },
            media: {
                type: 'image',
                mime: 'image/svg+xml',
                size: 214_000,
                url: lighthouse,
                width: 3000,
                height: 4000,
            },
        },
    },
    play: async ({ canvasElement }) => {
        const summary = within(canvasElement).getByRole('region', { name: 'Details' });
        await expect(summary.querySelector('img')).toBeVisible();
        await expect(within(summary).getByText('3,000 × 4,000')).toBeVisible();
    },
};

/** A media still processing, without a preview yet: its properties alone, in the card. */
export const Processing: Story = {
    args: {
        item: {
            id: 'med_2',
            version: null,
            abilities: {},
            file: { name: 'interview.mov', url: '/files/interview.mov' },
            media: {
                type: 'video',
                mime: 'video/quicktime',
                size: 52_400_000,
                status: 'processing',
            },
        },
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const summary = canvas.getByRole('region', { name: 'Details' });
        await expect(summary.querySelector('img')).toBeNull();
        await expect(within(summary).getByText('interview.mov')).toBeVisible();
        await expect(parseFloat(getComputedStyle(summary).paddingTop)).toBeGreaterThan(0);
    },
};
