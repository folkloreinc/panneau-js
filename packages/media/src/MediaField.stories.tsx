import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';

import type { Item, MediaInfo, MediaReference } from '@panneau/protocol';

import { type MediaAdapter, MediaField } from './MediaField';
import { dragFiles, pasteFiles } from './__fixtures__/dataTransfer';
import {
    createMemorySource,
    documentMedia,
    instantUploadSource,
    libraryMedia,
} from './__fixtures__/mediaSources';
import { afterSlides, dragHandle } from './__fixtures__/reorder';

const reference = (
    media: Partial<MediaInfo> = {},
    overrides: Partial<MediaReference> = {},
): MediaReference => ({
    id: 'med_1',
    label: 'interview.mp4',
    media: { type: 'video', size: 2_147_483_648, thumbnailUrl: null, ...media },
    ...overrides,
});

/** Makes a pending media of each file, which is processed, then ready, as it is read again. */
function createExampleAdapter(): MediaAdapter {
    let next = 1;
    const reads = new Map<string, number>();
    const created = new Map<string, Item>();
    return {
        create(_resource, values) {
            const file = values.file;
            const name = file instanceof File ? file.name : 'upload';
            const item: Item = {
                id: `med_${String(next++)}`,
                version: '1',
                abilities: {},
                name,
                media: {
                    type: name.endsWith('.jpg') ? 'image' : 'video',
                    mime: file instanceof File ? file.type : 'video/mp4',
                    size: file instanceof File ? file.size : 0,
                    status: 'pending',
                },
            };
            created.set(item.id, item);
            return Promise.resolve(item);
        },
        get(_resource, id) {
            const count = (reads.get(id) ?? 0) + 1;
            reads.set(id, count);
            const item = created.get(id) ?? { id, version: '1', abilities: {} };
            return Promise.resolve({
                ...item,
                media: { ...(item.media as MediaInfo), status: count < 2 ? 'processing' : 'ready' },
            });
        },
    };
}

const fileInput = (container: HTMLElement) => {
    const input = container.querySelector<HTMLInputElement>('input[type="file"]');
    if (input === null) {
        throw new Error('No file input.');
    }
    return input;
};

const meta = {
    title: 'Media/MediaField',
    component: MediaField,
    args: { label: 'Video', resource: 'media', refreshInterval: 300 },
} satisfies Meta<typeof MediaField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A file becomes a media, whose status the field follows until it is ready. */
export const Ingest: Story = {
    render: function Render(args) {
        const [adapter] = useState(createExampleAdapter);
        const [value, setValue] = useState<MediaReference | null>(null);
        return (
            <MediaField
                label={args.label}
                resource="media"
                adapter={adapter}
                uploadSource={null}
                refreshInterval={args.refreshInterval ?? 300}
                value={value}
                onChange={setValue}
            />
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(canvas.getByText('or drop them here')).toBeVisible();

        await userEvent.upload(
            fileInput(canvasElement),
            new File([new Uint8Array(64)], 'clip.mp4', { type: 'video/mp4' }),
        );

        await expect(await canvas.findByText('clip.mp4')).toBeVisible();
        await expect(await canvas.findByText('Processing')).toBeVisible();
        await waitFor(() => expect(canvas.queryByText('Processing')).not.toBeInTheDocument(), {
            timeout: 3000,
        });
    },
};

/**
 * Media of a multiple value, one of which failed to process. Removing one offers "Undo" in a toast
 * (decision 0063), which puts it back at its place.
 */
export const Gallery: Story = {
    render: function Render() {
        const [adapter] = useState(createExampleAdapter);
        const [value, setValue] = useState<MediaReference[] | null>([
            reference(),
            reference({ type: 'image', size: 320_000 }, { id: 'med_2', label: 'poster.jpg' }),
            reference({ type: 'image', status: 'failed' }, { id: 'med_3', label: 'broken.jpg' }),
        ]);
        return (
            <MediaField
                label="Gallery"
                resource="media"
                multiple
                adapter={adapter}
                uploadSource={null}
                value={value}
                onChange={setValue}
            />
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(canvas.getByText('Processing failed')).toBeVisible();

        await userEvent.click(canvas.getByRole('button', { name: 'Remove broken.jpg' }));
        await expect(canvas.queryByText('broken.jpg')).not.toBeInTheDocument();
        await expect(canvas.getByText('poster.jpg')).toBeVisible();

        const body = within(canvasElement.ownerDocument.body);
        await userEvent.click(canvas.getByRole('button', { name: 'Remove interview.mp4' }));
        await expect(await body.findByText('“interview.mp4” removed')).toBeInTheDocument();
        const [undo] = (await body.findAllByRole('button', { name: 'Undo' })).filter((button) =>
            button.closest('.panneau-toast')?.textContent?.includes('interview.mp4'),
        );
        await userEvent.click(undo as HTMLElement);
        await expect(await body.findByText('“interview.mp4” put back')).toBeInTheDocument();
        await expect(canvas.getAllByRole('listitem').map((tile) => tile.textContent ?? '')).toEqual(
            [expect.stringContaining('interview.mp4'), expect.stringContaining('poster.jpg')],
        );
    },
};

const handleNames = (element: HTMLElement) =>
    [...element.querySelectorAll('[data-reorder-handle]')].map((handle) =>
        handle.getAttribute('aria-label'),
    );

/**
 * Media other than images reorder as cards (decision 0111): by the handle at their start, with the
 * pointer or the keyboard, or from the menu of moves before their button to remove them. A drag
 * of a card is not a drag of files: the field, which takes dropped files, lets it go.
 */
export const Reorder: Story = {
    render: function Render() {
        const [adapter] = useState(createExampleAdapter);
        const [value, setValue] = useState<MediaReference[] | null>([
            reference(),
            reference({ type: 'audio', size: 4_200_000 }, { id: 'med_2', label: 'theme.mp3' }),
            reference({ type: 'document', size: 82_000 }, { id: 'med_3', label: 'script.pdf' }),
        ]);
        return (
            <MediaField
                label="Attachments"
                resource="media"
                multiple
                adapter={adapter}
                uploadSource={null}
                value={value}
                onChange={setValue}
            />
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);

        // The pointer: on the upper half of the first card, without the overlay of a file drop
        const first = canvas.getAllByRole('listitem')[0] as HTMLElement;
        await dragHandle(
            canvas.getByRole('button', { name: 'Move script.pdf' }),
            first,
            first.getBoundingClientRect().top + 4,
        );
        await waitFor(() =>
            expect(handleNames(canvasElement)).toEqual([
                'Move script.pdf',
                'Move interview.mp4',
                'Move theme.mp3',
            ]),
        );
        await expect(canvas.queryByText('Drop to upload')).not.toBeInTheDocument();
        await afterSlides();

        // The keyboard: the places of the list, not the drop zone of the field
        canvas.getByRole('button', { name: 'Move theme.mp3' }).focus();
        await userEvent.keyboard('{Enter}');
        await waitFor(() => expect(document.activeElement).toHaveAttribute('data-reorder-gap'));
        for (let step = 0; step < 4; step += 1) {
            if (document.activeElement?.getAttribute('aria-label') === 'Before script.pdf') {
                break;
            }
            await userEvent.keyboard('{ArrowUp}');
            await new Promise((resolve) => requestAnimationFrame(resolve));
        }
        await expect(document.activeElement).toHaveAccessibleName('Before script.pdf');
        await userEvent.keyboard('{Enter}');
        await waitFor(() =>
            expect(handleNames(canvasElement)).toEqual([
                'Move theme.mp3',
                'Move script.pdf',
                'Move interview.mp4',
            ]),
        );
        await afterSlides();

        // The menu
        await userEvent.click(canvas.getByRole('button', { name: 'Reorder theme.mp3' }));
        await userEvent.click(await screen.findByRole('menuitem', { name: 'Move to the end' }));
        await waitFor(() =>
            expect(handleNames(canvasElement)).toEqual([
                'Move script.pdf',
                'Move interview.mp4',
                'Move theme.mp3',
            ]),
        );
        // Let axe measure contrast after the moving items have stopped overlapping.
        await afterSlides();
    },
};

/**
 * Files can be dropped anywhere on the field, its media included: it shows and announces where
 * they go while they are dragged over it, and says why a file is refused, as its button does.
 */
export const DropOnField: Story = {
    render: function Render() {
        const [adapter] = useState(createExampleAdapter);
        const [value, setValue] = useState<MediaReference[] | null>([
            reference({ type: 'image', size: 320_000 }, { id: 'med_0', label: 'poster.jpg' }),
        ]);
        return (
            <MediaField
                label="Gallery"
                resource="media"
                multiple
                accept={['image/*']}
                adapter={adapter}
                uploadSource={null}
                value={value}
                onChange={setValue}
            />
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const poster = canvas.getByText('poster.jpg');

        dragFiles(poster, [new File(['image'], 'photo.jpg', { type: 'image/jpeg' })], {
            drop: false,
        });
        await expect(await canvas.findByText('Drop to upload')).toHaveAttribute('role', 'status');
        await expect(canvas.getByText('Drop to upload')).toBeVisible();

        dragFiles(poster, [new File(['image'], 'photo.jpg', { type: 'image/jpeg' })]);
        await expect(await canvas.findByText('photo.jpg')).toBeVisible();
        await waitFor(() => expect(canvas.queryByText('Drop to upload')).toBeNull());

        dragFiles(poster, [new File(['pdf'], 'terms.pdf', { type: 'application/pdf' })]);
        await expect(
            await canvas.findByText('terms.pdf: this type of file is not accepted.'),
        ).toBeVisible();
    },
};

/** A file pasted while the focus is inside the field is uploaded, as one chosen or dropped. */
export const PasteInField: Story = {
    render: function Render() {
        const [adapter] = useState(createExampleAdapter);
        const [value, setValue] = useState<MediaReference[] | null>([
            reference({ type: 'image', size: 320_000 }, { id: 'med_0', label: 'poster.jpg' }),
        ]);
        return (
            <MediaField
                label="Gallery"
                resource="media"
                multiple
                adapter={adapter}
                uploadSource={null}
                value={value}
                onChange={setValue}
            />
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const remove = canvas.getByRole('button', { name: 'Remove poster.jpg' });
        remove.focus();

        await expect(
            pasteFiles(remove, [new File(['image'], 'screenshot.jpg', { type: 'image/jpeg' })]),
        ).toBe(false);
        await expect(await canvas.findByText('screenshot.jpg')).toBeVisible();
    },
};

/** "Choose media" opens the picker on the library: the media picked replaces the current one. */
export const ChooseMedia: Story = {
    render: function Render() {
        const [adapter] = useState(createExampleAdapter);
        const [sources] = useState(() => [
            createMemorySource({ id: 'media', label: 'Media', items: libraryMedia }),
        ]);
        const [value, setValue] = useState<MediaReference | null>(null);
        return (
            <MediaField
                label="Cover"
                resource="media"
                adapter={adapter}
                sources={sources}
                uploadSource={instantUploadSource}
                accept={['image/*']}
                value={value}
                onChange={setValue}
            />
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.click(canvas.getByRole('button', { name: 'Choose media' }));
        const dialog = within(await screen.findByRole('dialog', { name: 'Choose media' }));
        await userEvent.click(await dialog.findByRole('row', { name: 'autumn forest' }));
        await userEvent.click(dialog.getByRole('button', { name: 'Select' }));

        await expect(await canvas.findByText('autumn forest')).toBeVisible();
        await expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        // One box: the card holds the actions that replace the media, and no zone stays under it
        await expect(canvas.getByRole('button', { name: 'Choose media' })).toBeVisible();
        await expect(canvas.getByRole('button', { name: 'Upload a file' })).toBeVisible();
        await expect(canvas.queryByText('or drop them here')).not.toBeInTheDocument();
    },
};

/**
 * A field is one box (#542): empty, a dashed zone with both buttons; with a media, its card, which
 * holds the actions that replace or remove it; with several, the cards, then one row to add more.
 */
export const OneBox: Story = {
    render: function Render() {
        const [adapter] = useState(createExampleAdapter);
        const [sources] = useState(() => [
            createMemorySource({ id: 'media', label: 'Media', items: libraryMedia }),
        ]);
        const [empty, setEmpty] = useState<MediaReference | null>(null);
        const [single, setSingle] = useState<MediaReference | null>(reference());
        const [several, setSeveral] = useState<MediaReference[] | null>([
            reference(),
            reference({ type: 'image', size: 320_000 }, { id: 'med_2', label: 'poster.jpg' }),
        ]);
        const common = { resource: 'media', adapter, sources, uploadSource: null };
        return (
            <div style={{ display: 'grid', gap: 'var(--panneau-space-5)' }}>
                <MediaField {...common} label="Empty" value={empty} onChange={setEmpty} />
                <MediaField {...common} label="With a media" value={single} onChange={setSingle} />
                <MediaField
                    {...common}
                    label="Several"
                    multiple
                    value={several}
                    onChange={setSeveral}
                />
            </div>
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(canvas.getAllByText('or drop them here')).toHaveLength(2);
        await expect(canvas.getAllByRole('button', { name: 'Choose media' })).toHaveLength(2);
        await expect(canvas.getByRole('button', { name: 'Add media' })).toBeVisible();
    },
};

/** "Add media" adds media of two libraries to a gallery. */
export const AddFromLibraries: Story = {
    render: function Render() {
        const [adapter] = useState(createExampleAdapter);
        const [sources] = useState(() => [
            createMemorySource({ id: 'media', label: 'Media', items: libraryMedia }),
            createMemorySource({ id: 'documents', label: 'Documents', items: documentMedia }),
        ]);
        const [value, setValue] = useState<MediaReference[] | null>([
            reference({ type: 'image', size: 320_000 }, { id: 'med_1', resource: 'media' }),
        ]);
        return (
            <MediaField
                label="Gallery"
                resource="media"
                multiple
                adapter={adapter}
                sources={sources}
                uploadSource={instantUploadSource}
                value={value}
                onChange={setValue}
            />
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.click(canvas.getByRole('button', { name: 'Add media' }));
        const dialog = within(await screen.findByRole('dialog', { name: 'Add media' }));
        await userEvent.click(await dialog.findByRole('row', { name: 'autumn forest' }));
        await userEvent.click(dialog.getByRole('radio', { name: 'Documents' }));
        await userEvent.click(await dialog.findByRole('row', { name: 'annual report 2025' }));
        await userEvent.click(dialog.getByRole('button', { name: 'Select' }));

        await expect(await canvas.findByText('annual report 2025')).toBeVisible();
        await expect(canvas.getByText('autumn forest')).toBeVisible();
        await expect(canvas.getByText('interview.mp4')).toBeVisible();
    },
};

/** Without an adapter, the field only shows its media, and says why. */
export const WithoutAdapter: Story = {
    render: (args) => (
        <MediaField label={args.label} resource="media" adapter={null} value={reference()} />
    ),
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(canvas.getByText(/Files can’t be uploaded here./)).toBeVisible();
        await expect(canvas.queryByRole('button')).not.toBeInTheDocument();
    },
};
