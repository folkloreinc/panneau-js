import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PanneauProvider } from '@panneau/core';
import type { Item } from '@panneau/protocol';
import { DefinitionSchema } from '@panneau/protocol/schemas';

import { createDefinition } from '../__fixtures__/definition';
import { MediaSummary } from './MediaSummary';

const definition = DefinitionSchema.parse(createDefinition());

function renderSummary(item: Record<string, unknown>) {
    return render(
        <PanneauProvider definition={definition}>
            <MediaSummary item={{ id: '1', abilities: {}, ...item } as Item} />
        </PanneauProvider>,
    );
}

const properties = () =>
    [...document.querySelectorAll('dl > div')].map((row) => [
        row.querySelector('dt')?.textContent,
        row.querySelector('dd')?.textContent,
    ]);

describe('MediaSummary', () => {
    it('shows an image and what is known about its file', () => {
        renderSummary({
            file: { name: 'cover.png', url: '/files/cover.png' },
            media: {
                type: 'image',
                mime: 'image/png',
                size: 2048,
                url: '/files/cover.png',
                thumbnailUrl: '/thumbnails/cover.jpg',
                width: 1200,
                height: 800,
            },
        });
        expect(document.querySelector('img')?.getAttribute('src')).toBe('/files/cover.png');
        expect(properties()).toEqual([
            ['File', 'cover.png'],
            ['Type', 'PNG · image/png'],
            ['Size', '2 KB'],
            ['Dimensions', '1,200 × 800'],
        ]);
        expect(screen.getByRole('link', { name: 'Open the original file' })).toHaveAttribute(
            'href',
            '/files/cover.png',
        );
    });

    it('shows the thumbnail of an image that browsers do not show', () => {
        renderSummary({
            media: {
                type: 'image',
                mime: 'image/heic',
                url: '/files/photo.heic',
                thumbnailUrl: '/thumbnails/photo.jpg',
            },
        });
        expect(document.querySelector('img')?.getAttribute('src')).toBe('/thumbnails/photo.jpg');
    });

    it('plays a video, with its poster and its duration', () => {
        renderSummary({
            file: { name: 'clip.mp4' },
            media: {
                type: 'video',
                mime: 'video/mp4',
                url: '/files/clip.mp4',
                thumbnailUrl: '/thumbnails/clip.jpg',
                duration: 119,
            },
        });
        const video = document.querySelector('video');
        expect(video?.getAttribute('src')).toBe('/files/clip.mp4');
        expect(video?.getAttribute('poster')).toBe('/thumbnails/clip.jpg');
        expect(properties()).toContainEqual(['Duration', '1:59']);
    });

    it('shows a document without a thumbnail without a preview, and says why a media failed', () => {
        renderSummary({
            file: { name: 'report.pdf' },
            media: {
                type: 'document',
                mime: 'application/pdf',
                status: 'failed',
                error: { message: 'The file is damaged' },
            },
        });
        expect(document.querySelector('img, video, audio')).toBeNull();
        expect(properties()).toContainEqual(['Type', 'PDF · application/pdf']);
        expect(screen.getByText(/The file is damaged/)).toBeInTheDocument();
    });

    it('shows nothing for an item without a media', () => {
        const { container } = renderSummary({});
        expect(container).toBeEmptyDOMElement();
    });
});
