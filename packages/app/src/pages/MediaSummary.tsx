import { ExternalLink } from 'lucide-react';
import { Link } from 'react-aria-components';

import { formatSize } from '@panneau/fields';
import { appMessages, mediaMessages } from '@panneau/intl/internal';
import type { Item } from '@panneau/protocol';
import { Icon, usePanneauIntl } from '@panneau/ui';

import styles from './MediaSummary.module.css';

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stringOf(value: unknown): string | null {
    return typeof value === 'string' && value !== '' ? value : null;
}

function numberOf(value: unknown): number | null {
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** The extension of a file name, in capitals (`JPG`), or `null`. As the media picker shows it. */
function extensionOf(name: string | null): string | null {
    return /\.([a-z0-9]+)$/i.exec(name ?? '')?.[1]?.toUpperCase() ?? null;
}

/** A playback time in seconds, as `m:ss` or `h:mm:ss`, as players and the media picker show it. */
function formatPlaybackTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const rest = String(Math.round(seconds % 60)).padStart(2, '0');
    return minutes >= 60
        ? `${String(Math.floor(minutes / 60))}:${String(minutes % 60).padStart(2, '0')}:${rest}`
        : `${String(minutes)}:${rest}`;
}

/** The formats of images that browsers show. */
const BROWSER_IMAGES = /^image\/(jpeg|png|gif|webp|avif|svg\+xml)$/;

export interface MediaSummaryProps {
    /** An item of a media library: its `media`, what the backend computed, and its `file`. */
    item: Item;
}

/**
 * A media of a library over its form: a large preview (the image, a player for a video or a
 * sound, or the thumbnail of a document) and what the backend knows about its file, read-only, as
 * the details of the media picker list it. A media that is still processing, that failed or that
 * has no URL shows what is known. The title of the page is its heading.
 */
export function MediaSummary({ item }: MediaSummaryProps) {
    const intl = usePanneauIntl();
    const media = isRecord(item.media) ? item.media : {};
    const file = isRecord(item.file) ? item.file : {};
    const type = stringOf(media.type);
    const url = stringOf(media.url);
    const thumbnailUrl = stringOf(media.thumbnailUrl) ?? stringOf(file.thumbnailUrl);
    const fileName = stringOf(file.name);
    const mime = stringOf(media.mime) ?? stringOf(file.mime);
    const size = numberOf(media.size) ?? numberOf(file.size);
    const width = numberOf(media.width);
    const height = numberOf(media.height);
    const duration = numberOf(media.duration);
    const originalUrl = stringOf(file.url) ?? url;

    let preview;
    if (type === 'video' && url !== null) {
        preview = (
            <video
                className={styles.media}
                src={url}
                controls
                preload="metadata"
                poster={thumbnailUrl ?? undefined}
            />
        );
    } else if (type === 'audio' && url !== null) {
        preview = <audio className={styles.audio} src={url} controls preload="metadata" />;
    } else {
        // The image itself when browsers show its format, or its thumbnail (a HEIC, a TIFF)
        const shown = type === 'image' && mime !== null && BROWSER_IMAGES.test(mime);
        const imageUrl = shown ? (url ?? thumbnailUrl) : thumbnailUrl;
        preview = imageUrl !== null ? <img className={styles.media} src={imageUrl} alt="" /> : null;
    }

    const properties: [string, string][] = [];
    if (fileName !== null) {
        properties.push([intl.formatMessage(mediaMessages.pickerFile), fileName]);
    }
    const extension = extensionOf(fileName) ?? type?.toUpperCase() ?? null;
    const fileType = [extension, mime].filter((part) => part !== null).join(' · ');
    if (fileType !== '') {
        properties.push([intl.formatMessage(mediaMessages.pickerFileType), fileType]);
    }
    if (size !== null) {
        properties.push([
            intl.formatMessage(mediaMessages.pickerSize),
            formatSize(size, intl.locale),
        ]);
    }
    if (width !== null && height !== null) {
        properties.push([
            intl.formatMessage(mediaMessages.pickerDimensions),
            `${intl.formatNumber(width)} × ${intl.formatNumber(height)}`,
        ]);
    }
    if (duration !== null) {
        properties.push([
            intl.formatMessage(mediaMessages.pickerDuration),
            formatPlaybackTime(duration),
        ]);
    }

    let status = null;
    if (media.status === 'pending') {
        status = intl.formatMessage(mediaMessages.statusPending);
    } else if (media.status === 'processing') {
        status = intl.formatMessage(mediaMessages.statusProcessing);
    } else if (media.status === 'failed') {
        const reason = isRecord(media.error) ? stringOf(media.error.message) : null;
        status =
            reason !== null
                ? intl.formatMessage(mediaMessages.statusFailedBecause, { error: reason })
                : intl.formatMessage(mediaMessages.statusFailed);
    }

    if (preview === null && properties.length === 0 && status === null) {
        return null;
    }
    return (
        <section
            className={styles.summary}
            aria-label={intl.formatMessage(appMessages.details)}
            data-has-preview={preview !== null ? true : undefined}
        >
            {preview !== null ? <div className={styles.preview}>{preview}</div> : null}
            <div className={styles.info}>
                {properties.length > 0 ? (
                    <dl className={styles.properties}>
                        {properties.map(([term, value]) => (
                            <div key={term}>
                                <dt>{term}</dt>
                                <dd>{value}</dd>
                            </div>
                        ))}
                    </dl>
                ) : null}
                {status !== null ? (
                    <p
                        className={styles.status}
                        data-failed={media.status === 'failed' || undefined}
                    >
                        {status}
                    </p>
                ) : null}
                {originalUrl !== null ? (
                    <Link
                        href={originalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.link}
                    >
                        <Icon icon={ExternalLink} size="sm" />
                        {intl.formatMessage(appMessages.openOriginal)}
                    </Link>
                ) : null}
            </div>
        </section>
    );
}
