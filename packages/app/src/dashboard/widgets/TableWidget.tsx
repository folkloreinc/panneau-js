import type { CSSProperties } from 'react';
import { Link } from 'react-aria-components';
import type { FormatNumberOptions } from 'react-intl';

import type { WidgetProps } from '@panneau/core';
import { appMessages } from '@panneau/intl/internal';
import type { TableWidgetData } from '@panneau/protocol';
import { readWidgetFormat } from '@panneau/protocol/runtime';
import { Card, EmptyState, Sparkline, Text, type Tone, usePanneauIntl } from '@panneau/ui';

import styles from '../Dashboard.module.css';
import { type BodyProps, formatOf } from './format';
import { useStickyHead } from './useStickyHead';

/** The number of a cell of a table: a number, `null`, or a number with a tone, a word, a format. */
function cellOf(cell: TableWidgetData['rows'][number]['cells'][string] | undefined): {
    value: number | null | undefined;
    tone?: Tone | undefined;
    help?: string | undefined;
    format?: unknown;
} {
    if (cell === undefined || cell === null || typeof cell === 'number') {
        return { value: cell };
    }
    if (typeof cell === 'string') {
        // Only in a column of text, which the schema checks
        return { value: undefined };
    }
    return {
        value: cell.value,
        tone: (cell.tone ?? undefined) as Tone | undefined,
        help: cell.help ?? undefined,
        format: cell.format,
    };
}

/**
 * The text of a cell of a column of text: as it is, empty when it is missing or empty, and a dash
 * for `null`, as for a number.
 */
function textOf(cell: TableWidgetData['rows'][number]['cells'][string] | undefined): string {
    if (cell === null) {
        return '—';
    }
    return typeof cell === 'string' ? cell : '';
}

/** How a column aligns its cells: `end` for numbers, `start` for text, by default. */
const alignOf = (column: TableWidgetData['columns'][number]) =>
    column.align ?? (column.type === 'text' ? 'start' : 'end');

/**
 * A `table` (decision 0089): a row per subject, its label linking to its list, its numbers in
 * columns, aligned to the end and formatted, its texts in columns of text, as they are, and its
 * trend as a small line in a last column.
 *
 * Its header stays in view while a long table scrolls with the page: a copy of it, hidden from
 * screen readers, lies on it and sticks under the top of the window (`--panneau-frame-top`), and
 * scrolls sideways with the table (`useStickyHead`).
 */
function TableBody({ widget, data }: BodyProps<TableWidgetData>) {
    const intl = usePanneauIntl();
    const widgetFormat = formatOf(widget, data, undefined);
    const hasTrend = data.rows.some((row) => (row.points ?? []).length > 1);
    const url = data.url ?? undefined;
    const { measureTable, measureCopy, layout } = useStickyHead(
        [...data.columns.map((column) => column.key), hasTrend ? 'trend' : ''].join(' '),
    );
    const headRow = (
        <tr>
            <td />
            {data.columns.map((column) => (
                <th key={column.key} scope="col" data-align={alignOf(column)}>
                    {column.label}
                </th>
            ))}
            {hasTrend ? (
                <th scope="col" data-align="end">
                    {intl.formatMessage(appMessages.widgetColumnTrend)}
                </th>
            ) : null}
        </tr>
    );
    return (
        <Card
            title={widget.label}
            className={styles.widget}
            footer={
                url !== undefined ? (
                    <Link href={url} className={styles.seeAll}>
                        {intl.formatMessage(appMessages.widgetSeeAll)}
                    </Link>
                ) : undefined
            }
        >
            {data.rows.length === 0 ? (
                <EmptyState
                    size="sm"
                    title={data.empty ?? intl.formatMessage(appMessages.widgetEmpty)}
                />
            ) : (
                <div
                    className={styles.tableFrame}
                    style={
                        layout !== null
                            ? ({
                                  '--_panneau-head-height': `${String(layout.height)}px`,
                              } as CSSProperties)
                            : undefined
                    }
                >
                    {layout !== null ? (
                        <div
                            ref={measureCopy}
                            className={styles.stickyHead}
                            // Hidden from screen readers, out of the tab order (a box that
                            // scrolls can take the focus), and not inert: a tap on it stays on
                            // it rather than reach the row under it, and a swipe scrolls it
                            aria-hidden
                            tabIndex={-1}
                            // A click doesn't focus it: hidden from screen readers, it must not
                            // take the focus. Wheels and touches still scroll it.
                            onMouseDown={(event) => event.preventDefault()}
                            data-scrolls={layout.scrolls || undefined}
                        >
                            <table
                                className={styles.table}
                                style={{ width: layout.width, tableLayout: 'fixed' }}
                            >
                                <colgroup>
                                    {layout.widths.map((width, index) => (
                                        <col key={index} style={{ width }} />
                                    ))}
                                </colgroup>
                                <thead>{headRow}</thead>
                            </table>
                        </div>
                    ) : null}
                    <div
                        className={styles.tableScroll}
                        {...(layout?.scrolls === true
                            ? { role: 'group', tabIndex: 0, 'aria-label': widget.label }
                            : {})}
                    >
                        <table ref={measureTable} className={styles.table}>
                            {widget.label !== undefined ? (
                                <caption className={styles.visuallyHidden}>{widget.label}</caption>
                            ) : null}
                            <thead>{headRow}</thead>
                            <tbody>
                                {data.rows.map((row, index) => (
                                    <tr key={index}>
                                        <th scope="row">
                                            {row.url !== undefined && row.url !== null ? (
                                                <Link href={row.url} className={styles.itemTitle}>
                                                    {row.label}
                                                </Link>
                                            ) : (
                                                <span className={styles.itemTitle}>
                                                    {row.label}
                                                </span>
                                            )}
                                        </th>
                                        {data.columns.map((column) => {
                                            if (column.type === 'text') {
                                                return (
                                                    <td
                                                        key={column.key}
                                                        data-align={alignOf(column)}
                                                    >
                                                        <Text as="span" size="sm">
                                                            {textOf(row.cells[column.key])}
                                                        </Text>
                                                    </td>
                                                );
                                            }
                                            const cell = cellOf(row.cells[column.key]);
                                            const format =
                                                (readWidgetFormat(cell.format) as
                                                    FormatNumberOptions | undefined) ??
                                                (readWidgetFormat(column.format) as
                                                    FormatNumberOptions | undefined) ??
                                                widgetFormat;
                                            // A cell missing is empty, a `null` says there is none
                                            const text =
                                                cell.value === undefined
                                                    ? ''
                                                    : cell.value !== null
                                                      ? intl.formatNumber(cell.value, format)
                                                      : '—';
                                            return (
                                                <td key={column.key} data-align={alignOf(column)}>
                                                    <Text as="span" size="sm" tone={cell.tone}>
                                                        {text}
                                                    </Text>
                                                    {/* Its help after the number, smaller, in its
                                                    tone or muted, a space between them for a
                                                    screen reader */}
                                                    {cell.help !== undefined && text !== '' ? (
                                                        <>
                                                            {' '}
                                                            <Text
                                                                as="span"
                                                                tone={cell.tone}
                                                                className={styles.cellHelp}
                                                                data-toned={
                                                                    cell.tone !== undefined ||
                                                                    undefined
                                                                }
                                                            >
                                                                {cell.help}
                                                            </Text>
                                                        </>
                                                    ) : null}
                                                </td>
                                            );
                                        })}
                                        {hasTrend ? (
                                            <td data-align="end" className={styles.trend}>
                                                {(row.points ?? []).length > 1 ? (
                                                    <Sparkline
                                                        values={(row.points ?? []).map(
                                                            (point) => point.value,
                                                        )}
                                                    />
                                                ) : null}
                                            </td>
                                        ) : null}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </Card>
    );
}

/**
 * The `table` widget (decision 0097): rows of cells, with their links. Its data is checked against
 * the protocol's schema of `table` before it gets it.
 */
export function TableWidget({ widget, data }: WidgetProps) {
    return <TableBody widget={widget} data={data as TableWidgetData} />;
}
