import { type RefObject, useEffect, useRef } from 'react';
import type { IntlShape } from 'react-intl';

import { useFormSelector } from '@panneau/core';
import { Form, useFormContext, useLeaveConfirmation } from '@panneau/forms';
import { getActionLabel } from '@panneau/intl/internal';
import type { Action } from '@panneau/protocol';
import { Button, Dialog, usePanneauIntl } from '@panneau/ui';

import styles from './ActionRunner.module.css';
import { messages } from './messages';
import type { ActionOutcome } from './types';

export interface ParametersDialogProps {
    action: Action;
    /** How many items the action applies to, for the confirm label. */
    count?: number | undefined;
    locales?: readonly string[] | undefined;
    /** Runs the action with the values. A validation error (`422`) shows on the fields. */
    onSubmit: (values: Record<string, unknown>) => Promise<ActionOutcome>;
    onDone: (outcome: ActionOutcome) => void;
    onCancel: () => void;
}

/** Formats an ICU message of the definition (`{count, plural, …}`) in the locale. */
function formatDefinitionMessage(
    intl: IntlShape,
    message: string,
    values: Record<string, string | number>,
) {
    try {
        return String(intl.formatters.getMessageFormat(message, intl.locale).format(values));
    } catch {
        return message;
    }
}

/**
 * Cancel, inside the form: with changed values, it asks first, as leaving a form page does. The
 * dialog asks it to close (Escape, a click outside) through `closeRef`.
 */
function CancelButton({
    label,
    closeRef,
    onCancel,
}: {
    label: string | undefined;
    closeRef: RefObject<(() => void) | null>;
    onCancel: () => void;
}) {
    const intl = usePanneauIntl();
    const form = useFormContext();
    const dirty = useFormSelector(form, (state) => state.dirty);
    const leave = useLeaveConfirmation(dirty);
    const request = () => {
        void leave.confirmLeave().then((confirmed) => {
            if (confirmed) {
                onCancel();
            }
        });
    };
    useEffect(() => {
        closeRef.current = request;
    });
    return (
        <>
            <Button onPress={request}>{label ?? intl.formatMessage(messages.cancel)}</Button>
            {leave.dialog}
        </>
    );
}

/**
 * The parameters of an action (`fields`, in its `layout`), in a dialog, with the client validation
 * of forms. The action runs when the form is submitted; errors of the action endpoint (`422`, keyed
 * by paths inside `values`) show on the fields, and other errors in the form.
 *
 * It is the confirmation of the action too, which lists and the header of an item don't ask first
 * (`asksConfirmation()`, #634): the title and the message of its `confirm` (ICU messages with
 * `{count}` and `{action}`) head the form, and its labels are those of the buttons.
 *
 * Closing the dialog with changed values (Escape, a click outside, Cancel) asks first, as leaving
 * a form page does.
 */
export function ParametersDialog({
    action,
    count = 1,
    locales,
    onSubmit,
    onDone,
    onCancel,
}: ParametersDialogProps) {
    const intl = usePanneauIntl();
    const close = useRef<(() => void) | null>(null);
    const label = getActionLabel(action, intl);
    const confirm = typeof action.confirm === 'object' ? action.confirm : {};
    const values = { count, action: label };
    const message =
        confirm.message !== undefined
            ? formatDefinitionMessage(intl, confirm.message, values)
            : null;
    return (
        <Dialog
            isOpen
            onOpenChange={(open) => {
                if (!open) {
                    (close.current ?? onCancel)();
                }
            }}
            title={
                confirm.title !== undefined
                    ? formatDefinitionMessage(intl, confirm.title, values)
                    : label
            }
            size="md"
        >
            {message !== null ? <p className={styles.message}>{message}</p> : null}
            <Form
                fields={action.fields ?? []}
                layout={action.layout ?? []}
                {...(locales !== undefined ? { locales } : {})}
                aria-label={label}
                submitLabel={confirm.confirmLabel ?? label}
                actions={
                    <CancelButton
                        label={confirm.cancelLabel}
                        closeRef={close}
                        onCancel={onCancel}
                    />
                }
                onSubmit={(values) => onSubmit(values)}
                onSubmitted={(outcome) => onDone(outcome as ActionOutcome)}
                showSavedToast={false}
                className={styles.parameters}
            />
        </Dialog>
    );
}
