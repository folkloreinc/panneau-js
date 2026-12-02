import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { LeaveGuardsProvider, useForm } from '@panneau/core';
import { createLeaveGuards } from '@panneau/core/internal';
import { type FieldEntryProps, getFieldProps } from '@panneau/fields';
import { FormView } from '@panneau/forms';
import type { Field, Item, MediaInfo, MediaReference } from '@panneau/protocol';

import { type MediaAdapter, MediaField, toMediaReference } from './MediaField';
import { file, fileInput, renderInRoot } from './__fixtures__/render';

/** A media item of the library, as `get()` and `create()` give it. */
const item = (media: Partial<MediaInfo> = {}): Item => ({
    id: 'med_1',
    version: '1',
    abilities: {},
    name: 'clip.mp4',
    media: {
        type: 'video',
        mime: 'video/mp4',
        size: 2048,
        url: 'https://files.test/clip.mp4',
        thumbnailUrl: null,
        ...media,
    },
});

const processing: MediaReference = {
    id: 'med_1',
    resource: 'media',
    label: 'clip.mp4',
    media: { type: 'video', size: 2048, thumbnailUrl: null, status: 'processing' },
};

const FIELDS: Field[] = [{ name: 'video', type: 'media', label: 'Video' }];

/** A form with a media field on an adapter, as a page of the app renders it. */
function renderEditor({
    adapter,
    values,
    version = null,
    onSubmit = vi.fn(),
    guards = createLeaveGuards(),
}: {
    adapter: MediaAdapter;
    values?: Record<string, unknown>;
    version?: string | null;
    onSubmit?: (values: Record<string, unknown>) => unknown;
    guards?: ReturnType<typeof createLeaveGuards>;
}) {
    const states: { dirty: boolean }[] = [];
    function Media(props: FieldEntryProps) {
        return (
            <MediaField
                {...getFieldProps(props)}
                resource="media"
                adapter={adapter}
                refreshInterval={10}
                value={toMediaReference(props.value)}
                onChange={props.onChange}
                {...(props.hold !== undefined ? { hold: props.hold } : {})}
            />
        );
    }
    function Editor() {
        const { form, dirty } = useForm({ fields: FIELDS, values, version, onSubmit });
        states.push({ dirty });
        return (
            <FormView
                form={form}
                fields={FIELDS}
                components={{ media: Media }}
                aria-label="Editor"
            />
        );
    }
    const view = renderInRoot(
        <LeaveGuardsProvider guards={guards}>
            <Editor />
        </LeaveGuardsProvider>,
    );
    return { ...view, states, guards };
}

describe('MediaField in a form', () => {
    it('shows a media once it is processed, and leaves the form clean', async () => {
        const get = vi
            .fn<MediaAdapter['get']>()
            .mockResolvedValue(
                item({ status: 'ready', thumbnailUrl: 'https://files.test/poster.jpg' }),
            );
        const adapter: MediaAdapter = { create: vi.fn<MediaAdapter['create']>(), get };
        const { container, states } = renderEditor({
            adapter,
            values: { video: processing },
            version: '1',
        });

        expect(screen.getByText('Processing')).toBeInTheDocument();
        await waitFor(() => expect(screen.queryByText('Processing')).not.toBeInTheDocument());
        expect(container.querySelector('img')).toHaveAttribute(
            'src',
            'https://files.test/poster.jpg',
        );
        expect(get).toHaveBeenCalledWith('media', 'med_1', expect.anything());
        expect(states.at(-1)?.dirty).toBe(false);
        const save = screen.getByRole('button', { name: 'Save' });
        expect(save).toHaveAttribute('aria-disabled', 'true');
        expect(save).toHaveAccessibleDescription('No changes to save');
    });

    it('waits for a media being created before it saves, and sends its reference', async () => {
        let created: (item: Item) => void = () => undefined;
        const create = vi.fn<MediaAdapter['create']>(
            () =>
                new Promise<Item>((done) => {
                    created = done;
                }),
        );
        const adapter: MediaAdapter = {
            create,
            get: vi.fn<MediaAdapter['get']>().mockResolvedValue(item({ status: 'ready' })),
        };
        const onSubmit = vi.fn((values: Record<string, unknown>) => values);
        const { container } = renderEditor({ adapter, onSubmit });

        await userEvent.upload(fileInput(container), file('clip.mp4', 'video/mp4'));
        expect(create).toHaveBeenCalledTimes(1);
        expect(await screen.findByText('Sending a file…')).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        await new Promise((done) => setTimeout(done, 20));
        expect(onSubmit).not.toHaveBeenCalled();

        await act(async () => {
            created(item({ status: 'pending' }));
            await Promise.resolve();
        });
        await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
        expect(onSubmit.mock.calls[0]?.[0]).toEqual({
            video: expect.objectContaining({ id: 'med_1', resource: 'media' }),
        });
    });

    it('asks before the page is left while a media is being created', async () => {
        const create = vi.fn<MediaAdapter['create']>(() => new Promise<Item>(() => undefined));
        const adapter: MediaAdapter = { create, get: vi.fn<MediaAdapter['get']>() };
        const { container, guards } = renderEditor({ adapter, values: {}, version: '1' });
        expect(guards.isBlocking()).toBe(false);

        await userEvent.upload(fileInput(container), file('clip.mp4', 'video/mp4'));
        await waitFor(() => expect(guards.isBlocking()).toBe(true));
        let leave: Promise<boolean> = Promise.resolve(true);
        act(() => {
            leave = guards.confirmLeave();
        });
        const dialog = await screen.findByRole('alertdialog', { name: 'Leave without saving?' });
        await userEvent.click(within(dialog).getByRole('button', { name: 'Stay' }));
        await expect(leave).resolves.toBe(false);
    });
});
