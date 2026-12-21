import { type RefObject, useEffect, useRef, useState } from 'react';
import type { IntlShape } from 'react-intl';

import { type Form as FormInstance, type Values, useFormSelector } from '@panneau/core';
import { Form, useFormContext, useLeaveConfirmation } from '@panneau/forms';
import { getActionLabel } from '@panneau/intl/internal';
import type { Action, ActionResult, ActionReview } from '@panneau/protocol';
import { Button, Dialog, usePanneauIntl } from '@panneau/ui';

import styles from './ActionRunner.module.css';
import { ReviewStep } from './ReviewStep';
import { messages } from './messages';
import type { ActionOutcome } from './types';

export interface ParametersDialogProps {
    action: Action;
    /** How many items the action applies to, for the confirm label. */
    count?: number | undefined;
    locales?: readonly string[] | undefined;
    /** Runs the action with the values. A validation error (`422`) shows on the fields. */
    onSubmit: (values: Record<string, unknown>) => Promise<ActionOutcome>;
    /**
     * Reviews the action with the values (decision 0144): the request of a run with `review`, which
     * resolves with the action result that holds its `review`. With it, an action with `review` has
     * two steps: its parameters, then the table of its review, from which it runs. A validation
     * error (`422`) shows on the fields.
     */
    onReview?: ((values: Record<string, unknown>) => Promise<ActionResult>) | undefined;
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

/** Gives the form of the dialog to the dialog, which drives its review step. */
function FormHandle({
    formRef,
    startRef,
}: {
    formRef: RefObject<FormInstance | null>;
    startRef: RefObject<Values | null>;
}) {
    const form = useFormContext();
    useEffect(() => {
        formRef.current = form;
        startRef.current ??= form.getState().initialValues;
    });
    return null;
}

/** Whether a result is the answer to a review: it has its `review`. */
function isReview(result: unknown): result is ActionResult & { review: ActionReview } {
    return (
        result !== null &&
        typeof result === 'object' &&
        'review' in result &&
        result.review !== null &&
        typeof result.review === 'object'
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
 *
 * An action with `review`, given `onReview`, has two steps (decision 0144): the button of the form
 * asks for the review, whose table replaces the form, with "Back" to the form and the action's own
 * button, which runs it with the values that were reviewed. A `422` of the run shows on the fields
 * of the form, which comes back.
 */
export function ParametersDialog({
    action,
    count = 1,
    locales,
    onSubmit,
    onReview,
    onDone,
    onCancel,
}: ParametersDialogProps) {
    const intl = usePanneauIntl();
    const close = useRef<(() => void) | null>(null);
    const formRef = useRef<FormInstance | null>(null);
    // The values the form started from, which a review keeps the form dirty against
    const start = useRef<Values | null>(null);
    // Set while the reviewed values run, through the submit of the form
    const running = useRef(false);
    const [review, setReview] = useState<(ActionResult & { review: ActionReview }) | null>(null);
    const [isRunning, setRunning] = useState(false);
    const reviews = action.review === true && onReview !== undefined;
    const label = getActionLabel(action, intl);
    const confirm = typeof action.confirm === 'object' ? action.confirm : {};
    const values = { count, action: label };
    const message =
        confirm.message !== undefined
            ? formatDefinitionMessage(intl, confirm.message, values)
            : null;
    const runLabel = confirm.confirmLabel ?? label;

    const showReview = (result: unknown) => {
        const form = formRef.current;
        if (!isReview(result) || form === null) {
            // A backend that answered a review without one: nothing to show
            console.error(`The review of the action "${action.id}" has no \`review\`.`);
            return;
        }
        // A submit makes its values the initial ones: they are not reviewed when they run, so the
        // form stays dirty, and asks before it closes, as before the review.
        const { values } = form.getState();
        form.reset(start.current ?? {});
        Object.entries(values).forEach(([key, value]) => form.setValue(key, value));
        setReview(result);
    };

    const run = async () => {
        const form = formRef.current;
        if (form === null) {
            return;
        }
        running.current = true;
        setRunning(true);
        try {
            const outcome = await form.submit();
            if (outcome.status === 'submitted') {
                onDone(outcome.result as ActionOutcome);
                return;
            }
        } finally {
            running.current = false;
            setRunning(false);
        }
        // Back to the form: it shows the errors of the run
        setReview(null);
    };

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
            size={review !== null ? 'lg' : 'md'}
        >
            {message !== null && review === null ? (
                <p className={styles.message}>{message}</p>
            ) : null}
            {review !== null ? (
                <ReviewStep
                    label={label}
                    runLabel={runLabel}
                    result={review}
                    isRunning={isRunning}
                    onBack={() => setReview(null)}
                    onRun={() => void run()}
                />
            ) : null}
            {/* Kept while the review shows: it holds the values, and the errors of the run */}
            <div hidden={review !== null}>
                <Form
                    fields={action.fields ?? []}
                    layout={action.layout ?? []}
                    {...(locales !== undefined ? { locales } : {})}
                    aria-label={label}
                    submitLabel={reviews ? intl.formatMessage(messages.review) : runLabel}
                    actions={
                        <>
                            <FormHandle formRef={formRef} startRef={start} />
                            <CancelButton
                                label={confirm.cancelLabel}
                                closeRef={close}
                                onCancel={onCancel}
                            />
                        </>
                    }
                    onSubmit={(values) =>
                        reviews && !running.current ? onReview(values) : onSubmit(values)
                    }
                    onSubmitted={(outcome) => {
                        if (reviews) {
                            showReview(outcome);
                        } else {
                            onDone(outcome as ActionOutcome);
                        }
                    }}
                    showSavedToast={false}
                    className={styles.parameters}
                />
            </div>
        </Dialog>
    );
}
