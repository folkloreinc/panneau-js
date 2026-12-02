import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useForm } from '@panneau/core';
import { type FieldEntryProps, getFieldProps } from '@panneau/fields';
import { FormView } from '@panneau/forms';
import type { Field, Item, MediaInfo, MediaReference } from '@panneau/protocol';

import { type MediaAdapter, MediaField, toMediaReference } from './MediaField';
import { renderInRoot } from './__fixtures__/render';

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
}: {
    adapter: MediaAdapter;
    values?: Record<string, unknown>;
    version?: string | null;
    onSubmit?: (values: Record<string, unknown>) => unknown;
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
    const view = renderInRoot(<Editor />);
    return { ...view, states };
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
});
