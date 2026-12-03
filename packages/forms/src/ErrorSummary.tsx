import type { Ref } from 'react';

import { useFormSelector } from '@panneau/core';
import { fieldsMessages } from '@panneau/intl/internal';
import type { Field } from '@panneau/protocol';
import { Alert, usePanneauIntl } from '@panneau/ui';

import styles from './Form.module.css';
import { useFormContext } from './context';
import { describePath } from './describe';
import { messages } from './messages';

export interface ErrorSummaryProps {
    /** Errors by dot path, in the order to list them. */
    errors: Record<string, string[]>;
    /** The fields of the form, for the names of the paths. */
    fields: readonly Field[];
    /** The values of the form: a block is named by the fields of its own type. */
    values?: Record<string, unknown>;
    /** Called with a path when its link is pressed. */
    onSelect: (path: string) => void;
    ref?: Ref<HTMLDivElement>;
    className?: string;
}

/** The labels of the parts of an address and of a link, which have errors at their own paths. */
const PART_LABELS: Record<string, Record<string, typeof fieldsMessages.linkLabel>> = {
    address: {
        country: fieldsMessages.addressCountry,
        street: fieldsMessages.addressStreet,
        unit: fieldsMessages.addressUnit,
        city: fieldsMessages.addressCity,
        region: fieldsMessages.addressRegion,
        postalCode: fieldsMessages.addressPostalCode,
    },
    link: {
        type: fieldsMessages.linkType,
        url: fieldsMessages.linkUrl,
        page: fieldsMessages.linkPage,
        file: fieldsMessages.linkFile,
        label: fieldsMessages.linkLabel,
        newTab: fieldsMessages.linkNewTab,
    },
};

/**
 * The errors of a form, listed at the top after a failed submit: each one links to its field.
 * Assistive technologies announce it when it appears.
 */
export function ErrorSummary({
    errors,
    fields,
    values,
    onSelect,
    ref,
    className,
}: ErrorSummaryProps) {
    const intl = usePanneauIntl();
    const partLabel = (field: Field, part: string) => {
        const label = PART_LABELS[field.type]?.[part];
        return label !== undefined ? intl.formatMessage(label) : undefined;
    };
    const entries = Object.entries(errors).filter(([, list]) => list.length > 0);
    if (entries.length === 0) {
        return null;
    }
    return (
        <Alert
            ref={ref}
            tone="danger"
            role="alert"
            tabIndex={-1}
            className={className ?? styles.summary}
            title={intl.formatMessage(messages.summaryTitle, { count: entries.length })}
        >
            <ul className={styles.summaryList}>
                {entries.map(([path, list]) => {
                    const name = describePath(fields, path, {
                        partLabel,
                        ...(values !== undefined ? { values } : {}),
                    });
                    return (
                        <li key={path}>
                            <button
                                type="button"
                                className={styles.summaryLink}
                                onClick={() => onSelect(path)}
                            >
                                {name}
                            </button>
                            {`: ${list.join(' ')}`}
                        </li>
                    );
                })}
            </ul>
        </Alert>
    );
}

/** The error summary of the form around it, with its values. */
export function FormErrorSummary(props: Omit<ErrorSummaryProps, 'values'>) {
    const form = useFormContext();
    const values = useFormSelector(form, (state) => state.values);
    return <ErrorSummary {...props} values={values} />;
}
