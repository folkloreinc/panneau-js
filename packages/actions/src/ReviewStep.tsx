import { useEffect, useId, useRef } from 'react';
import type { IntlShape } from 'react-intl';

import type { ActionResult, ActionReview } from '@panneau/protocol';
import { Badge, Button, usePanneauIntl } from '@panneau/ui';

import styles from './ActionRunner.module.css';
import { messages } from './messages';

export interface ReviewStepProps {
    /** The label of the action, for the table. */
    label: string;
    /** The label of the button that runs the action. */
    runLabel: string;
    /** The answer of the review: its `review`, its `summary` and its `message`. */
    result: ActionResult & { review: ActionReview };
    isRunning: boolean;
    onBack: () => void;
    onRun: () => void;
}

type Cell = ActionReview['rows'][number]['values'][string];

function formatCell(value: Cell | undefined, intl: IntlShape): string {
    if (value === undefined || value === null) {
        return '';
    }
    if (typeof value === 'number') {
        // Without separators: a year or a number of the file reads as it was written
        return intl.formatNumber(value, { useGrouping: false });
    }
    if (typeof value === 'boolean') {
        return intl.formatMessage(value ? messages.yes : messages.no);
    }
    return value;
}

/** The counts of a review, from its summary or, without one, from its rows. */
function countRows(result: ActionResult & { review: ActionReview }) {
    if (result.summary !== undefined) {
        return result.summary;
    }
    const { rows } = result.review;
    const failed = rows.filter((row) => row.status === 'failed').length;
    const skipped = rows.filter((row) => row.status === 'skipped').length;
    return { succeeded: rows.length - failed - skipped, failed, skipped };
}

/** Whether the reviewed values can run: the review isn't `blocked`, and a row is ready. */
export function canRunReview(result: ActionResult & { review: ActionReview }): boolean {
    return result.review.blocked !== true && countRows(result).succeeded > 0;
}

/**
 * The review of an action (decision 0144): what it will do with the values of its parameters, as
 * rows in a table, with "Back" to the parameters and the action's own button to run it. The button
 * is disabled when the review is `blocked` or when no row is ready, with the reason next to it.
 */
export function ReviewStep({ label, runLabel, result, isRunning, onBack, onRun }: ReviewStepProps) {
    const intl = usePanneauIntl();
    const reasonId = useId();
    const captionId = useId();
    const root = useRef<HTMLDivElement | null>(null);
    // The button that asked for the review is hidden with the form: the focus comes here, and
    // the counts are read first
    useEffect(() => {
        root.current?.focus();
    }, []);
    const { review } = result;
    const counts = countRows(result);
    const hasStatus = review.rows.some((row) => row.status !== undefined);
    const parts = [
        counts.succeeded > 0 || (counts.failed === 0 && counts.skipped === 0)
            ? intl.formatMessage(messages.reviewReady, { count: counts.succeeded })
            : null,
        counts.failed > 0
            ? intl.formatMessage(messages.reviewFailed, { count: counts.failed })
            : null,
        counts.skipped > 0
            ? intl.formatMessage(messages.reviewSkipped, { count: counts.skipped })
            : null,
    ].filter((part): part is string => part !== null);
    const blocked = review.blocked === true;
    const reason = blocked
        ? (result.message ?? intl.formatMessage(messages.reviewBlocked))
        : counts.succeeded === 0
          ? intl.formatMessage(messages.reviewNothingReady)
          : null;
    const total = review.total ?? review.rows.length;
    // A column of numbers is aligned at the end, its header too
    const numeric = new Set(
        review.columns
            .filter((column) => {
                const values = review.rows
                    .map((row) => row.values[column.id])
                    .filter((value) => value !== undefined && value !== null);
                return values.length > 0 && values.every((value) => typeof value === 'number');
            })
            .map((column) => column.id),
    );
    return (
        <div ref={root} className={styles.review} tabIndex={-1}>
            {result.message !== undefined && !blocked ? (
                <p className={styles.message}>{result.message}</p>
            ) : null}
            <p className={styles.reviewCounts}>
                {intl.formatList(parts, { type: 'conjunction' })}
                {total > review.rows.length
                    ? ` ${intl.formatMessage(messages.reviewFirstRows, { shown: review.rows.length, total })}`
                    : null}
            </p>
            {/* Focusable, so that the keyboard can scroll a long table */}
            <div
                className={styles.reviewScroll}
                role="region"
                aria-labelledby={captionId}
                tabIndex={0}
            >
                <table className={styles.reviewTable}>
                    <caption id={captionId} className={styles.reviewCaption}>
                        {intl.formatMessage(messages.reviewTable, { action: label })}
                    </caption>
                    <thead>
                        <tr>
                            {review.columns.map((column) => (
                                <th
                                    key={column.id}
                                    scope="col"
                                    className={
                                        numeric.has(column.id) ? styles.reviewNumber : undefined
                                    }
                                >
                                    {column.label}
                                </th>
                            ))}
                            {hasStatus ? (
                                <th scope="col">{intl.formatMessage(messages.reviewStatus)}</th>
                            ) : null}
                        </tr>
                    </thead>
                    <tbody>
                        {review.rows.map((row, index) => (
                            // Rows have no id of their own: they are read in order, and never move
                            <tr key={index}>
                                {review.columns.map((column) => {
                                    const value = row.values[column.id];
                                    return (
                                        <td
                                            key={column.id}
                                            className={
                                                numeric.has(column.id)
                                                    ? styles.reviewNumber
                                                    : undefined
                                            }
                                        >
                                            {formatCell(value, intl)}
                                        </td>
                                    );
                                })}
                                {hasStatus ? (
                                    <td className={styles.reviewStatus}>
                                        {row.status !== undefined ? (
                                            <>
                                                <Badge
                                                    tone={
                                                        row.status === 'failed'
                                                            ? 'danger'
                                                            : 'neutral'
                                                    }
                                                >
                                                    {intl.formatMessage(
                                                        row.status === 'failed'
                                                            ? messages.statusFailed
                                                            : messages.statusSkipped,
                                                    )}
                                                </Badge>
                                                {row.message !== undefined ? (
                                                    <span className={styles.resultReason}>
                                                        {row.message}
                                                    </span>
                                                ) : null}
                                            </>
                                        ) : null}
                                    </td>
                                ) : null}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className={styles.reviewFooter}>
                {reason !== null ? (
                    <span id={reasonId} className={styles.reviewReason}>
                        {reason}
                    </span>
                ) : null}
                <Button onPress={onBack} isDisabled={isRunning}>
                    {intl.formatMessage(messages.back)}
                </Button>
                <Button
                    tone="accent"
                    onPress={() => {
                        if (reason === null) {
                            onRun();
                        }
                    }}
                    isPending={isRunning}
                    aria-describedby={reason !== null ? reasonId : undefined}
                    // Disabled as the button of a form without changes is: it keeps its place in
                    // the tab order, and assistive technologies read why
                    render={
                        reason === null
                            ? undefined
                            : (props) => <button {...props} aria-disabled="true" data-disabled="" />
                    }
                >
                    {runLabel}
                </Button>
            </div>
        </div>
    );
}
