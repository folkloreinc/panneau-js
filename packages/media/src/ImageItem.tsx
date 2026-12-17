import { Crop, FileImage, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';

import { fieldsMessages, mediaMessages as messages } from '@panneau/intl/internal';
import type { MediaReference } from '@panneau/protocol';
import {
    Badge,
    Button,
    IconButton,
    ReorderHandle,
    ReorderItem,
    ReorderMenu,
    Text,
    usePanneauIntl,
} from '@panneau/ui';

import styles from './MediaField.module.css';
import { TransformedImage, ownTransform, ratioLabel, renderedImage } from './editor/draw';
import { sameEdits } from './editor/geometry';
import type { EditedImage } from './editor/types';

/** The image of a reference, as the editor reads it, or null when its media can't be edited. */
export function editedImageOf(reference: MediaReference): EditedImage | null {
    const media = reference.media;
    const url = media?.url ?? media?.thumbnailUrl;
    if (
        media?.type !== 'image' ||
        typeof url !== 'string' ||
        typeof media.width !== 'number' ||
        typeof media.height !== 'number'
    ) {
        return null;
    }
    return {
        label: reference.label ?? reference.id,
        url,
        width: media.width,
        height: media.height,
        mediaTransform: media.transform ?? null,
    };
}

/**
 * Whether the media's own transform changed since the transform for this use was made over it
 * (decision 0031).
 */
export function libraryChanged(reference: MediaReference): boolean {
    const transform = reference.transform;
    return (
        transform?.base === 'media' &&
        transform.baseTransform !== undefined &&
        !sameEdits(transform.baseTransform, reference.media?.transform ?? {})
    );
}

export interface ImageItemProps {
    reference: MediaReference;
    /** A gallery tile, or the card of a single image. */
    tile: boolean;
    cropRequired: boolean;
    /** The status badge of a media being processed. */
    status: ReactNode;
    /**
     * Its place in a gallery that reorders its images (decision 0111), with a key that stays when
     * it moves: a handle at the start of its name, and a menu of moves at its end.
     */
    reorder?: { index: number; id: string } | null;
    /** The buttons that replace the image of a single value, before the others. */
    replace?: ReactNode;
    onEdit: (() => void) | null;
    onRemove: (() => void) | null;
}

/** An image of an `image` field: as it is rendered for this use, with its crop and its actions. */
export function ImageItem({
    reference,
    tile,
    cropRequired,
    status,
    reorder = null,
    replace = null,
    onEdit,
    onRemove,
}: ImageItemProps) {
    const intl = usePanneauIntl();
    const name = reference.label ?? reference.id;
    const image = editedImageOf(reference);
    const cropped = reference.transform?.crop !== undefined;
    const changed = libraryChanged(reference);
    const needsCrop = cropRequired && !cropped;
    // Edits over the original file, when the library has its own: the library's are left out.
    const fromOriginal =
        reference.transform !== null &&
        reference.transform !== undefined &&
        reference.transform.base !== 'media' &&
        image !== null &&
        ownTransform(image) !== null;

    let size: string | null = null;
    if (image !== null) {
        // The crop is in the coordinates of the image as rendered.
        const { crop } = renderedImage(image, reference.transform);
        size = intl.formatMessage(messages.editorResultSize, {
            width: Math.round(crop.width),
            height: Math.round(crop.height),
            ratio: ratioLabel(crop.width, crop.height),
        });
    }

    const preview =
        image !== null ? (
            <TransformedImage
                image={image}
                transform={reference.transform}
                // The thumbnail, drawn at the size of the original: the original is for the editor.
                previewUrl={reference.media?.thumbnailUrl}
                alt=""
                fit={tile ? 'slice' : 'meet'}
                className={tile ? styles.tilePreview : styles.preview}
                frameClassName={tile ? undefined : styles.previewFrame}
            />
        ) : typeof reference.media?.thumbnailUrl === 'string' ? (
            <img
                src={reference.media.thumbnailUrl}
                alt=""
                loading="lazy"
                className={tile ? styles.tilePreview : `${styles.preview} ${styles.previewImage}`}
            />
        ) : (
            <span className={tile ? styles.tilePreview : styles.preview}>
                <FileImage aria-hidden />
            </span>
        );

    // Badges for what stands out, not for the usual state: a crop is news only where the field
    // doesn't require one, and edits over the library's version are the default.
    const badges = (
        <span className={styles.badges}>
            {needsCrop ? (
                <Badge tone="warning">{intl.formatMessage(messages.imageNeedsCrop)}</Badge>
            ) : cropped && !cropRequired ? (
                <Badge tone="info">{intl.formatMessage(messages.imageCropped)}</Badge>
            ) : null}
            {changed ? (
                <Badge tone="warning">{intl.formatMessage(messages.imageLibraryChanged)}</Badge>
            ) : null}
            {fromOriginal ? <Badge>{intl.formatMessage(messages.imageFromOriginal)}</Badge> : null}
            {status}
        </span>
    );

    const edit =
        onEdit !== null && image !== null ? (
            tile ? (
                <IconButton
                    icon={Crop}
                    size="sm"
                    label={intl.formatMessage(messages.imageEditOf, { name })}
                    onPress={onEdit}
                />
            ) : (
                <Button
                    size="sm"
                    icon={Crop}
                    tone={needsCrop || changed ? 'accent' : undefined}
                    aria-label={intl.formatMessage(messages.imageEditOf, { name })}
                    onPress={onEdit}
                >
                    {intl.formatMessage(messages.imageEdit)}
                </Button>
            )
        ) : null;
    // In a card, with its label, as the other buttons; a tile has the room of an icon
    const remove =
        onRemove === null ? null : tile ? (
            <IconButton
                icon={Trash2}
                size="sm"
                label={intl.formatMessage(fieldsMessages.removeFile, { name })}
                onPress={onRemove}
            />
        ) : (
            <Button
                size="sm"
                icon={Trash2}
                aria-label={intl.formatMessage(fieldsMessages.removeFile, { name })}
                onPress={onRemove}
            >
                {intl.formatMessage(fieldsMessages.remove)}
            </Button>
        );

    if (tile) {
        const content = (
            <>
                {preview}
                {reorder !== null ? (
                    <span className={styles.tileName}>
                        <ReorderHandle />
                        <span className={styles.name}>{name}</span>
                        <ReorderMenu />
                    </span>
                ) : (
                    <span className={styles.name}>{name}</span>
                )}
                {badges}
                {edit !== null || remove !== null ? (
                    <span className={styles.tileActions}>
                        {edit}
                        {remove}
                    </span>
                ) : null}
            </>
        );
        return reorder !== null ? (
            <ReorderItem id={reorder.id} index={reorder.index} className={styles.tile}>
                {content}
            </ReorderItem>
        ) : (
            <li className={styles.tile}>{content}</li>
        );
    }
    return (
        <li className={styles.imageCard}>
            {preview}
            <span className={styles.details}>
                <span className={styles.name}>{name}</span>
                {size !== null ? (
                    <Text as="span" size="sm" muted numeric>
                        {size}
                    </Text>
                ) : null}
                {badges}
                {replace !== null || edit !== null || remove !== null ? (
                    <span className={styles.imageActions}>
                        {edit}
                        {replace}
                        {remove}
                    </span>
                ) : null}
            </span>
        </li>
    );
}
