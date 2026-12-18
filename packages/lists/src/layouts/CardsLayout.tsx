import { ImageOff } from 'lucide-react';

import { FileThumbnail } from '@panneau/fields';
import { Checkbox, Icon, usePanneauIntl } from '@panneau/ui';

import { RowActionsFit, fitContent, useRowActionsFit } from '../actions/fit';
import { getColumnLabel } from '../columns';
import { cx } from '../cx';
import { messages } from '../messages';
import type { ListColumn, ListItem, ListLayoutProps } from '../types';
import styles from './CardsLayout.module.css';
import { ItemTitle, hasContent, subtitleText } from './ItemTitle';
import highlight from './highlight.module.css';
import { getRowClickProps } from './rowClick';

/** Displays whose value is short and says what an item is: shown as chips, without their label. */
const CHIP_DISPLAYS = new Set(['select', 'relation', 'tags']);

function isEmpty(value: unknown): boolean {
    return (
        value === null ||
        value === undefined ||
        value === '' ||
        (Array.isArray(value) && value.length === 0)
    );
}

/**
 * Whether a column has something to show for an item. A column that renders itself always shows,
 * and so does one the item says nothing about: a skeleton, whose items only have an id.
 */
function hasValue(item: ListItem, column: ListColumn): boolean {
    return (
        column.render !== undefined || !Object.hasOwn(item, column.id) || !isEmpty(item[column.id])
    );
}

/**
 * Items as cards. The first column is the title, over the image of the item when the resource has
 * one (`itemImage`). The other columns follow by what they hold: what an item is (a select, a
 * relation, tags, a yes or no) as chips, whose label is only for assistive technologies, except
 * for a yes or no, which is its label; the rest (a date, a text) as labelled values. A column
 * without a value for an item is left out of its card. The actions stay on the card, at its foot, as icons.
 */
export function CardsLayout({
    items,
    columns,
    renderValue,
    getItemLabel,
    getItemHref,
    onItemIntent,
    getItemImage,
    getItemSubtitle,
    getItemFileKind,
    isItemUnpublished,
    isCurrent,
    isHighlighted,
    isLeaving,
    selectable,
    isSelected,
    onToggle,
    renderActions,
    label,
    pageSelection,
}: ListLayoutProps) {
    const intl = usePanneauIntl();
    const [title, ...others] = columns;
    const flags = others.filter((column) => column.display === 'boolean');
    const chips = others.filter((column) => CHIP_DISPLAYS.has(column.display ?? ''));
    const values = others.filter(
        (column) => column.display !== 'boolean' && !CHIP_DISPLAYS.has(column.display ?? ''),
    );
    const withImages = getItemImage !== undefined;
    const [fitLevel, measureList] = useRowActionsFit(fitContent(items, columns));
    return (
        // On a card every action is an icon, the main one too: its label is the card itself.
        <RowActionsFit value={Math.max(fitLevel, 1)}>
            <div ref={measureList}>
                {selectable ? <div className={styles.pageSelection}>{pageSelection}</div> : null}
                <ul className={styles.cards} aria-label={label}>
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
                        const itemChips = chips.filter((column) => hasValue(item, column));
                        const itemFlags = flags.filter((column) => hasValue(item, column));
                        const itemValues = values.filter((column) => hasValue(item, column));
                        return (
                            <li
                                key={item.id}
                                className={cx(
                                    styles.card,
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
                                {withImages ? (
                                    <div className={styles.media}>
                                        {image !== null || kind !== null ? (
                                            <FileThumbnail src={image} kind={kind} iconSize={40} />
                                        ) : (
                                            <span className={styles.placeholder}>
                                                <Icon icon={ImageOff} size="lg" />
                                            </span>
                                        )}
                                    </div>
                                ) : null}
                                <div className={styles.body}>
                                    <div className={styles.header}>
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
                                        {selectable ? (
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
                                        ) : null}
                                    </div>
                                    {itemChips.length + itemFlags.length > 0 ? (
                                        <dl className={styles.chips}>
                                            {itemChips.map((column) => (
                                                <div key={column.id} className={styles.chip}>
                                                    <dt className={styles.hidden}>
                                                        {getColumnLabel(column)}
                                                    </dt>
                                                    <dd>{renderValue(item, column)}</dd>
                                                </div>
                                            ))}
                                            {itemFlags.map((column) => (
                                                <div key={column.id} className={styles.flag}>
                                                    <dt>{getColumnLabel(column)}</dt>
                                                    <dd>{renderValue(item, column)}</dd>
                                                </div>
                                            ))}
                                        </dl>
                                    ) : null}
                                    {itemValues.length > 0 ? (
                                        <dl className={styles.values}>
                                            {itemValues.map((column) => (
                                                <div key={column.id} className={styles.value}>
                                                    <dt>{getColumnLabel(column)}</dt>
                                                    <dd>{renderValue(item, column)}</dd>
                                                </div>
                                            ))}
                                        </dl>
                                    ) : null}
                                </div>
                                {actions !== null ? (
                                    <div className={styles.actions} data-row-control>
                                        {actions}
                                    </div>
                                ) : null}
                            </li>
                        );
                    })}
                </ul>
            </div>
        </RowActionsFit>
    );
}
