import { ChevronDown, ImageOff } from 'lucide-react';
import { useState } from 'react';

import { FileThumbnail } from '@panneau/fields';
import { Checkbox, Icon, Skeleton, usePanneauIntl } from '@panneau/ui';

import { RowActionsFit, fitContent, useRowActionsFit } from '../actions/fit';
import { getColumnLabel } from '../columns';
import { cx } from '../cx';
import { messages } from '../messages';
import type { ListColumn, ListItem, ListLayoutProps } from '../types';
import { getColumnValue } from '../values';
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

/** Keep groups of tags or relations intact. A long group can be read in full in the details. */
function cardFields(
    item: ListItem,
    columns: ListColumn[],
    locale: string,
    loading: boolean,
    publication: ListLayoutProps['itemPublication'],
    live: boolean,
) {
    const fields = columns.filter(
        (column) =>
            loading ||
            column.render !== undefined ||
            !isEmpty(getColumnValue(item, column, locale)),
    );
    const chips: ListColumn[] = [];
    const flags: ListColumn[] = [];
    const values: ListColumn[] = [];
    const details: ListColumn[] = [];
    const publishedAt =
        live && publication?.by === 'flag'
            ? fields.find(
                  (column) =>
                      (column.field?.name ?? column.id) === publication.publishedAt &&
                      (column.display === 'date' || column.display === 'datetime') &&
                      !column.render,
              )
            : undefined;
    if (publishedAt) values.push(publishedAt);
    let remaining = 2;
    for (const column of fields) {
        if (column === publishedAt) continue;
        if (column.display === 'boolean') {
            // The date already says the item is published. Keep other flags, including false.
            if (
                publishedAt &&
                !column.render &&
                (column.field?.name ?? column.id) === publication?.published
            )
                continue;
            if (flags.length === 0) {
                flags.push(column);
                continue;
            }
        } else if (CHIP_DISPLAYS.has(column.display ?? '')) {
            const value = getColumnValue(item, column, locale);
            const size = Array.isArray(value) ? value.length : 1;
            if (size <= remaining) {
                chips.push(column);
                remaining -= size;
                continue;
            }
        } else if (values.length < 2) {
            values.push(column);
            continue;
        }
        details.push(column);
    }
    return { chips, flags, values, details };
}

function CardFields({
    item,
    fields,
    renderValue,
}: {
    item: ListItem;
    fields: ListColumn[];
    renderValue: ListLayoutProps['renderValue'];
}) {
    return (
        <dl className={styles.values}>
            {fields.map((column) => (
                <div key={column.id} className={styles.value}>
                    <dt>{getColumnLabel(column)}</dt>
                    <dd>{renderValue(item, column)}</dd>
                </div>
            ))}
        </dl>
    );
}

/** Mount the remaining displays only when the user asks for them. */
function CardDetails({
    item,
    fields,
    renderValue,
    label,
}: {
    item: ListItem;
    fields: ListColumn[];
    renderValue: ListLayoutProps['renderValue'];
    label: string;
}) {
    const intl = usePanneauIntl();
    const [expanded, setExpanded] = useState(false);
    return (
        <div className={styles.details} data-row-control>
            <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
                <Icon icon={ChevronDown} size="sm" />
                {expanded
                    ? intl.formatMessage(messages.cardLess)
                    : intl.formatMessage(messages.cardMore, { count: fields.length })}
                <span className={styles.hidden}>{label}</span>
            </button>
            {expanded ? <CardFields item={item} fields={fields} renderValue={renderValue} /> : null}
        </div>
    );
}

/** The first column names the card. Extra fields stay in column order in its disclosure. */
export function CardsLayout({
    items,
    columns,
    isLoading = false,
    itemPublication,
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
                        const {
                            chips: itemChips,
                            flags: itemFlags,
                            values: itemValues,
                            details,
                        } = cardFields(
                            item,
                            others,
                            intl.locale,
                            isLoading,
                            itemPublication,
                            isItemUnpublished !== undefined && !unpublished,
                        );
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
                                            <div
                                                className={styles.heading}
                                                title={getItemLabel(item)}
                                            >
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
                                            </div>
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
                                        <CardFields
                                            item={item}
                                            fields={itemValues}
                                            renderValue={renderValue}
                                        />
                                    ) : null}
                                    {details.length > 0 ? (
                                        isLoading ? (
                                            <Skeleton width="48%" />
                                        ) : (
                                            <CardDetails
                                                item={item}
                                                fields={details}
                                                renderValue={renderValue}
                                                label={getItemLabel(item)}
                                            />
                                        )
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
