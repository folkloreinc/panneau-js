import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { UploadItem, UploadItemStatus, UploadSource, UploadedFile, Uploader } from './types';
import { useUploads } from './useUploads';

const NO_ITEMS: never[] = [];

const file = (name: string, type: string, size = 10) =>
    new File([new Uint8Array(size)], name, { type });

/** A source that uploads each file at once, as `upl_1`, `upl_2`… */
function createSource(): UploadSource & { destroyed: number } {
    const source = {
        destroyed: 0,
        createUploader({ onUploaded }: { onUploaded: (file: UploadedFile) => void }): Uploader {
            let next = 1;
            return {
                getItems: () => NO_ITEMS,
                subscribe: () => () => undefined,
                add(files) {
                    for (const added of files) {
                        onUploaded({
                            upload: `upl_${String(next++)}`,
                            name: added.name,
                            mime: added.type,
                            size: added.size,
                        });
                    }
                },
                pause: () => undefined,
                resume: () => undefined,
                cancel: () => undefined,
                retry: () => undefined,
                destroy: () => {
                    source.destroyed += 1;
                },
            };
        },
    };
    return source;
}

describe('useUploads', () => {
    it('is sending while a file uploads, is paused or completes, not once it failed', async () => {
        const status = (value: UploadItemStatus): UploadItem => ({
            id: value,
            name: `${value}.png`,
            size: 10,
            mime: 'image/png',
            progress: null,
            status: value,
            error: null,
            canPause: true,
        });
        const sending = async (statuses: UploadItemStatus[]) => {
            const items = statuses.map(status);
            const source: UploadSource = {
                createUploader: () => ({
                    ...createSource().createUploader({ onUploaded: () => undefined }),
                    getItems: () => items,
                }),
            };
            const { result, unmount } = renderHook(() =>
                useUploads({ source, onUploaded: () => undefined }),
            );
            await waitFor(() => expect(result.current.items).toBe(items));
            const value = result.current.sending;
            unmount();
            return value;
        };
        expect(await sending(['uploading'])).toBe(true);
        expect(await sending(['paused'])).toBe(true);
        expect(await sending(['completing'])).toBe(true);
        expect(await sending(['failed'])).toBe(false);
        expect(await sending(['failed', 'paused'])).toBe(true);
        expect(await sending([])).toBe(false);
    });

    it('uploads files through its source, and gives their upload', async () => {
        const source = createSource();
        const onUploaded = vi.fn();
        const { result, unmount } = renderHook(() => useUploads({ source, onUploaded }));
        // The uploader is made after the first render.
        await waitFor(() => expect(result.current.items).toEqual([]));
        await act(async () => {
            await Promise.resolve();
        });

        act(() => result.current.add([file('clip.mp4', 'video/mp4')]));

        expect(onUploaded).toHaveBeenCalledWith({
            upload: 'upl_1',
            name: 'clip.mp4',
            mime: 'video/mp4',
            size: 10,
        });
        unmount();
        expect(source.destroyed).toBe(1);
    });

    it('gives the files themselves without a source, and refuses others', () => {
        const onUploaded = vi.fn();
        const onRejected = vi.fn();
        const { result } = renderHook(() =>
            useUploads({ source: null, accept: ['text/*'], maxSize: 100, onUploaded, onRejected }),
        );
        const text = file('notes.txt', 'text/plain');
        const image = file('photo.jpg', 'image/jpeg');
        const large = file('big.txt', 'text/plain', 200);

        act(() => result.current.add([text, image, large]));

        expect(onUploaded).toHaveBeenCalledExactlyOnceWith(text);
        expect(onRejected.mock.calls).toEqual([
            [image, 'accept'],
            [large, 'maxSize'],
        ]);
        expect(result.current.items).toEqual([]);
    });
});
