import { Fragment, type ReactNode, useId } from 'react';

import { cx } from '../utils/cx';
import styles from './Field.module.css';

export interface FieldsetProps {
    /** Title of the group of controls. */
    legend?: ReactNode;
    /**
     * Controls at the end of the legend's line, such as the locales of a value. The group is then
     * named by the legend through `aria-labelledby`, since a `<legend>` can't share its line. The
     * line is the container `panneau-fieldset-legend`, for compact controls in a narrow group.
     */
    legendEnd?: ReactNode;
    description?: ReactNode;
    /**
     * Where the description goes: `above` the content, under the legend (the default, for groups
     * whose content can be long), or `below` it, as simple controls do, for a fieldset that holds
     * one control (a value per locale, a relation, a media).
     */
    descriptionPlacement?: 'above' | 'below';
    /** Errors of the group as a whole. */
    errors?: readonly string[];
    isRequired?: boolean;
    isDisabled?: boolean;
    children?: ReactNode;
    className?: string;
    legendClassName?: string;
    descriptionClassName?: string;
    errorsClassName?: string;
}

/**
 * Groups related controls under a legend, with a description and errors: for composite values
 * (a group of fields, a list of blocks, a value per locale). The description and the errors
 * describe the group for assistive technologies. The errors go last; the description goes above
 * the content, or below it for a fieldset that is one control (`descriptionPlacement`).
 */
export function Fieldset({
    legend,
    legendEnd,
    description,
    descriptionPlacement = 'above',
    errors = [],
    isRequired = false,
    isDisabled = false,
    children,
    className,
    legendClassName,
    descriptionClassName,
    errorsClassName,
}: FieldsetProps) {
    const id = useId();
    const descriptionId = description !== undefined ? `${id}-description` : null;
    const errorsId = errors.length > 0 ? `${id}-errors` : null;
    const describedBy = [descriptionId, errorsId].filter(Boolean).join(' ');
    const hasLegend = legend !== undefined && legend !== null;
    const hasLegendEnd = legendEnd !== undefined && legendEnd !== null;
    const legendContent = (
        <>
            {legend}
            {isRequired ? (
                <span className={styles.required} aria-hidden="true">
                    *
                </span>
            ) : null}
        </>
    );
    const descriptionElement =
        descriptionId !== null ? (
            <div
                id={descriptionId}
                className={cx(
                    styles.description,
                    descriptionPlacement === 'below' && styles.descriptionBelow,
                    descriptionClassName,
                )}
            >
                {description}
            </div>
        ) : null;
    return (
        <fieldset
            className={cx('panneau-fieldset', styles.fieldset, className)}
            aria-labelledby={hasLegend && hasLegendEnd ? `${id}-legend` : undefined}
            aria-describedby={describedBy !== '' ? describedBy : undefined}
            aria-invalid={errors.length > 0 ? true : undefined}
            disabled={isDisabled}
        >
            {hasLegendEnd ? (
                <div className={styles.legendRow}>
                    {hasLegend ? (
                        <span id={`${id}-legend`} className={cx(styles.label, legendClassName)}>
                            {legendContent}
                        </span>
                    ) : null}
                    <div className={styles.legendEnd}>{legendEnd}</div>
                </div>
            ) : hasLegend ? (
                <legend className={cx(styles.legend, styles.label, legendClassName)}>
                    {legendContent}
                </legend>
            ) : null}
            {descriptionPlacement === 'above' ? descriptionElement : null}
            {children}
            {descriptionPlacement === 'below' ? descriptionElement : null}
            {errorsId !== null ? (
                <div id={errorsId} className={cx(styles.errors, errorsClassName)}>
                    {errors.map((error, index) => (
                        <Fragment key={index}>
                            {/* A space between messages, for assistive technologies. */}
                            {index > 0 ? ' ' : null}
                            <span className={styles.error}>{error}</span>
                        </Fragment>
                    ))}
                </div>
            ) : null}
        </fieldset>
    );
}
