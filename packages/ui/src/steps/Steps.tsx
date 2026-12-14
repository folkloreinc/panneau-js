import { Check, SkipForward } from 'lucide-react';
import { Button } from 'react-aria-components';

import { Icon } from '../icon/Icon';
import { messages } from '../intl/messages';
import { usePanneauIntl } from '../intl/usePanneauIntl';
import { cx } from '../utils/cx';
import styles from './Steps.module.css';

/** Where a step of `Steps` stands. */
export type StepStatus = 'done' | 'skipped' | 'current' | 'upcoming';

/** A step of `Steps`. */
export interface StepItem {
    id: string;
    label: string;
    status: StepStatus;
    /**
     * Whether the user can go back to the step: a step done or skipped by the user, before the
     * current one. `onPress` gets it. `false` by default.
     */
    reachable?: boolean | undefined;
}

export interface StepsProps {
    /** Every step, in order. One of them is `current`, unless every step is done. */
    items: readonly StepItem[];
    /** Goes back to a `reachable` step. Without it, no step can be pressed. */
    onPress?: ((id: string) => void) | undefined;
    /** Names the progress. Defaults to "Progress". */
    label?: string | undefined;
    className?: string | undefined;
}

/**
 * The progress of a task in several steps (decision 0132): the label of every step in order, the
 * current one marked (`aria-current="step"`), the ones done checked, and the ones skipped marked as
 * such. A step the user can go back to is a button. Below 40rem of its container, one line instead,
 * "Step 2 of 3 · Selection", over a bar: the steps are still there for assistive technologies.
 */
export function Steps({ items, onPress, label, className }: StepsProps) {
    const intl = usePanneauIntl();
    const name = label ?? intl.formatMessage(messages.steps);
    const currentIndex = items.findIndex((item) => item.status === 'current');
    const shownIndex = currentIndex >= 0 ? currentIndex : items.length - 1;
    const shown = items[shownIndex];
    const total = items.length;
    const progress = total > 0 ? (currentIndex >= 0 ? currentIndex : total) / total : 0;
    return (
        <nav aria-label={name} className={cx('panneau-steps', styles.steps, className)}>
            <ol className={styles.list}>
                {items.map((item, index) => {
                    const statusLabel =
                        item.status === 'done'
                            ? intl.formatMessage(messages.stepDone)
                            : item.status === 'skipped'
                              ? intl.formatMessage(messages.stepSkipped)
                              : null;
                    const marker = (
                        <span className={styles.marker} aria-hidden="true">
                            {item.status === 'done' ? (
                                <Icon icon={Check} size="sm" />
                            ) : item.status === 'skipped' ? (
                                <Icon icon={SkipForward} size="sm" />
                            ) : (
                                intl.formatNumber(index + 1)
                            )}
                        </span>
                    );
                    const content = (
                        <>
                            {marker}
                            <span className={styles.label}>
                                {item.label}
                                {statusLabel !== null ? (
                                    <span className={styles.hidden}>{`, ${statusLabel}`}</span>
                                ) : null}
                            </span>
                        </>
                    );
                    return (
                        <li
                            key={item.id}
                            className={styles.item}
                            data-status={item.status}
                            {...(item.status === 'current'
                                ? { 'aria-current': 'step' as const }
                                : {})}
                        >
                            {item.reachable === true &&
                            item.status !== 'current' &&
                            onPress !== undefined ? (
                                <Button className={styles.button} onPress={() => onPress(item.id)}>
                                    {content}
                                </Button>
                            ) : (
                                <span className={styles.step}>{content}</span>
                            )}
                        </li>
                    );
                })}
            </ol>
            {shown !== undefined ? (
                <div className={styles.compact} aria-hidden="true">
                    <p className={styles.line}>
                        {intl.formatMessage(messages.stepOf, {
                            number: shownIndex + 1,
                            total,
                            label: shown.label,
                        })}
                    </p>
                    <div className={styles.bar}>
                        <div
                            className={styles.fill}
                            style={{ inlineSize: `${String(Math.round(progress * 100))}%` }}
                        />
                    </div>
                </div>
            ) : null}
        </nav>
    );
}
