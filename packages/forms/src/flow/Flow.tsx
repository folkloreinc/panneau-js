import { type ComponentType, type ReactNode, useEffect, useId, useRef, useState } from 'react';

import {
    type FlowState,
    type FlowStepState,
    type WithDefinitionProps,
    getFlowState,
    useFormSelector,
} from '@panneau/core';
import type { Flow as FlowDefinition, FlowRun } from '@panneau/protocol';
import { Alert, Button, Heading, Steps, Text, usePanneauIntl } from '@panneau/ui';

import { Form, type FormProps } from '../Form';
import { useFormContext } from '../context';
import { cx } from '../cx';
import { messages } from '../messages';
import { useLeaveConfirmation } from '../unsaved';
import styles from './Flow.module.css';

/**
 * What a `Flow` submits through (decision 0132): the backend that keeps the run. Both resolve with
 * the run, now at its next step, or finished. A submission that the backend refuses rejects with
 * an error that has a `problem` (`422`: its `errors` show on the fields), as the forms of
 * `@panneau/core` read them.
 */
export interface FlowSource {
    /** Submits the values of a step: `POST /flows/{flow}/runs/{run}/steps/{step}`. */
    submit(step: string, values: Record<string, unknown>): Promise<FlowRun>;
    /** Skips an `optional` step: the same request, with `{ "skip": true }`. */
    skip(step: string): Promise<FlowRun>;
}

/** What the component of a step with a `component` gets. */
export interface FlowStepComponentProps {
    flow: FlowDefinition;
    run: FlowRun;
    /** The step, with its values from the run. */
    step: FlowStepState;
    /** Submits values for the step, and goes on with the run the backend answers. */
    submit: (values: Record<string, unknown>) => Promise<void>;
    /** Skips the step, when it is `optional`. */
    skip: () => Promise<void>;
}

declare module '@panneau/core' {
    interface PluginKinds {
        /**
         * Components of the steps of flows that are not forms, by the step's `component`
         * (decision 0132): an explanation, a connection to another service, a wait.
         */
        flowSteps: ComponentType<WithDefinitionProps<FlowStepComponentProps>>;
    }
}

export interface FlowProps extends Pick<
    FormProps,
    'relationSource' | 'uploadSource' | 'checkSource' | 'components' | 'panels' | 'locales'
> {
    flow: FlowDefinition;
    /** The run, as the backend last answered it. */
    run: FlowRun;
    source: FlowSource;
    /**
     * The step to show, such as a step done the user went back to. A step they can't show, or
     * `null`, shows the current one.
     */
    step?: string | null | undefined;
    /** The user goes to another step: Back, or a step of the progress. `null`: the current one. */
    onStepChange?: ((step: string | null) => void) | undefined;
    /**
     * The backend answered a submission or a skip with this run: show its current step now (a
     * `step` of `null`), or its end once it is finished.
     */
    onRun: (run: FlowRun) => void;
    /** The components of the steps with a `component`, by name: the `flowSteps` of plugins. */
    stepComponents?: Readonly<Record<string, ComponentType<FlowStepComponentProps>>> | undefined;
    /** The level of the title of the step. Defaults to 2. */
    headingLevel?: 2 | 3 | undefined;
    className?: string | undefined;
}

function BackButton({ onBack }: { onBack: () => void }) {
    const intl = usePanneauIntl();
    const form = useFormContext();
    const dirty = useFormSelector(form, (state) => state.dirty);
    const leave = useLeaveConfirmation(dirty);
    return (
        <>
            <Button
                onPress={() => {
                    void leave.confirmLeave().then((confirmed) => {
                        if (confirmed) {
                            onBack();
                        }
                    });
                }}
            >
                {intl.formatMessage(messages.flowBack)}
            </Button>
            {leave.dialog}
        </>
    );
}

/**
 * A run of a guided flow (decision 0132): the progress of its steps, and the step shown, a form of
 * its fields in its layout, with the client validation of forms and the `422` of the backend on
 * its fields. Under it: Back to the step before, which the user can submit again, Skip on an
 * `optional` step, and Continue, or the `submitLabel` of the step, "Finish" on the last one. An
 * error that isn't about the values shows in the form, with "Try again".
 *
 * It only draws the run it gets and submits through `source`: the caller keeps the run (`onRun`)
 * and the step shown (`onStepChange`), starts the run, cancels it, and draws its end. The focus
 * moves to the title of the step when the step shown changes.
 */
export function Flow({
    flow,
    run,
    source,
    step,
    onStepChange,
    onRun,
    stepComponents,
    headingLevel = 2,
    className,
    ...formProps
}: FlowProps) {
    const intl = usePanneauIntl();
    const titleId = useId();
    const state: FlowState = getFlowState(flow, run, step);
    const shown = state.shown;
    const [skipError, setSkipError] = useState<unknown>(null);
    const [skipping, setSkipping] = useState(false);
    const shownId = shown?.id ?? null;
    const lastShown = useRef(shownId);
    useEffect(() => {
        if (lastShown.current !== shownId) {
            lastShown.current = shownId;
            document.getElementById(titleId)?.focus();
        }
    }, [shownId, titleId]);
    if (shown === null) {
        return null;
    }
    const goOn = (next: FlowRun) => {
        setSkipError(null);
        onRun(next);
    };
    const skip = async () => {
        setSkipping(true);
        setSkipError(null);
        let next: FlowRun | null = null;
        try {
            next = await source.skip(shown.id);
        } catch (error) {
            setSkipError(error);
        }
        setSkipping(false);
        if (next !== null) {
            goOn(next);
        }
    };
    const back = state.previous;
    const extraActions: ReactNode = (
        <>
            {back !== null ? <BackButton onBack={() => onStepChange?.(back)} /> : null}
            {state.canSkip ? (
                <Button onPress={() => void skip()} isPending={skipping}>
                    {intl.formatMessage(messages.flowSkip)}
                </Button>
            ) : null}
        </>
    );
    const submitLabel =
        shown.step.submitLabel ??
        intl.formatMessage(state.isLast ? messages.flowFinish : messages.flowContinue);
    const component = shown.step.component;
    const StepComponent = component !== undefined ? stepComponents?.[component] : undefined;
    return (
        <div className={cx(styles.flow, className)}>
            <Steps
                label={flow.label}
                items={state.steps.map(({ id, label, status, reachable }) => ({
                    id,
                    label,
                    status: id === shown.id && status !== 'current' ? 'current' : status,
                    reachable: reachable && id !== shown.id,
                }))}
                onPress={(id) => onStepChange?.(id === state.current?.id ? null : id)}
            />
            <section aria-labelledby={titleId} className={styles.step}>
                <Heading level={headingLevel} size={3} id={titleId} tabIndex={-1}>
                    {shown.label}
                </Heading>
                {shown.step.description !== undefined ? (
                    <Text className={styles.description}>{shown.step.description}</Text>
                ) : null}
                {skipError !== null ? (
                    <Alert
                        tone="danger"
                        role="alert"
                        title={intl.formatMessage(messages.flowSkipFailed)}
                    >
                        {skipError instanceof Error ? skipError.message : null}
                    </Alert>
                ) : null}
                {component !== undefined ? (
                    StepComponent !== undefined ? (
                        <StepComponent
                            flow={flow}
                            run={run}
                            step={shown}
                            submit={async (values) => goOn(await source.submit(shown.id, values))}
                            skip={skip}
                        />
                    ) : (
                        <Alert tone="danger">
                            {intl.formatMessage(messages.flowMissingComponent, { component })}
                        </Alert>
                    )
                ) : (
                    <Form
                        // A new form for each step, and for the values the run gives it
                        key={`${String(run.id)}:${shown.id}:${run.updatedAt ?? ''}`}
                        {...formProps}
                        fields={shown.step.fields ?? []}
                        {...(shown.step.layout !== undefined ? { layout: shown.step.layout } : {})}
                        values={shown.values}
                        mode="create"
                        onSubmit={(values) => source.submit(shown.id, values)}
                        onSubmitted={(next) => goOn(next as FlowRun)}
                        submitLabel={submitLabel}
                        actions={extraActions}
                        showSavedToast={false}
                        aria-label={shown.label}
                    />
                )}
            </section>
        </div>
    );
}
