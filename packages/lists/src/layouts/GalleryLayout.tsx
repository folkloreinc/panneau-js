import { ImageOff } from 'lucide-react';

import { FileThumbnail } from '@panneau/fields';
import { Checkbox, Icon, usePanneauIntl } from '@panneau/ui';

import { RowActionsFit, fitContent, useRowActionsFit } from '../actions/fit';
import { cx } from '../cx';
import { messages } from '../messages';
import type { ListLayoutProps } from '../types';
import styles from './GalleryLayout.module.css';
import { ItemTitle, hasContent, subtitleText } from './ItemTitle';
import highlight from './highlight.module.css';
import { getRowClickProps } from './rowClick';

/**
 * Items as a grid of images (decision 0044): the image of each item (`itemImage` of the
 * resource), and under it its checkbox, its title and its actions. Nothing covers the image: a
 * selected item has an accent outline. An item without an image shows the icon of its file's kind (a PDF), or a placeholder.
 */
export function GalleryLayout({
    items,
    columns,
    renderValue,
    getItemLabel,
    getItemHref,
    onItemIntent,
    getItemImage,
    getItemSubtitle,
    getItemFileKind,
    isCurrent,
    isHighlighted,
    isLeaving,
    isItemUnpublished,
    selectable,
    isSelected,
    onToggle,
    renderActions,
    label,
    pageSelection,
}: ListLayoutProps) {
    const intl = usePanneauIntl();
    const [title] = columns;
    const [fitLevel, measureList] = useRowActionsFit(fitContent(items, columns));
    return (
        <RowActionsFit value={fitLevel}>
            <div ref={measureList}>
                {selectable ? <div className={styles.pageSelection}>{pageSelection}</div> : null}
                <ul className={styles.gallery} aria-label={label}>
                    {items.map((item) => {
                        const selected = selectable && isSelected(item);
                        const actions = renderActions(item);
                        const current = isCurrent?.(item) ?? false;
                        const highlighted = isHighlighted?.(item) ?? false;
                        const leaving = isLeaving?.(item) ?? false;
                        const unpublished = isItemUnpublished?.(item) ?? false;
                        const href = getItemHref?.(item) ?? null;
                        const opens = selectable || href !== null;
                        const image = getItemImage?.(item) ?? null;
                        const kind = getItemFileKind?.(item) ?? null;
                        const subtitle = getItemSubtitle?.(item);
                        return (
                            <li
                                key={item.id}
                                className={cx(
                                    styles.tile,
                                    highlighted && highlight.highlighted,
                                    leaving && highlight.leaving,
                                )}
                                data-selected={selected || undefined}
                                data-current={current || undefined}
                                data-highlighted={highlighted || undefined}
                                data-item-id={item.id}
                                data-leaving={leaving || undefined}
                                data-unpublished={unpublished || undefined}
                                data-opens={opens || undefined}
                                inert={leaving || undefined}
                                {...(opens
                                    ? getRowClickProps({
                                          selecting: selectable,
                                          onToggle: () => onToggle(item),
                                      })
                                    : {})}
                            >
                                <div className={styles.media}>
                                    {image !== null || kind !== null ? (
                                        <FileThumbnail src={image} kind={kind} iconSize={40} />
                                    ) : (
                                        <span className={styles.placeholder}>
                                            <Icon icon={ImageOff} size="lg" />
                                        </span>
                                    )}
                                </div>
                                <div className={styles.caption}>
                                    {selectable ? (
                                        <span className={styles.check}>
                                            <Checkbox
                                                aria-label={intl.formatMessage(
                                                    messages.selectItem,
                                                    {
                                                        item: getItemLabel(item),
                                                    },
                                                )}
                                                isSelected={selected}
                                                onChange={() => onToggle(item)}
                                            />
                                        </span>
                                    ) : null}
                                    <div className={styles.title} data-item-title>
                                        <ItemTitle
                                            href={href}
                                            onIntent={
                                                onItemIntent !== undefined
                                                    ? () => onItemIntent(item)
                                                    : undefined
                                            }
                                            current={current}
                                            unpublished={unpublished}
                                        >
                                            {title !== undefined
                                                ? renderValue(item, title)
                                                : getItemLabel(item)}
                                        </ItemTitle>
                                        {hasContent(subtitle) ? (
                                            <span
                                                className={styles.subtitle}
                                                title={subtitleText(subtitle)}
                                            >
                                                {subtitle}
                                            </span>
                                        ) : null}
                                    </div>
                                    {actions !== null ? (
                                        <div className={styles.actions} data-row-control>
                                            {actions}
                                        </div>
                                    ) : null}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </RowActionsFit>
    );
}
