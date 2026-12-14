import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useEffectEvent, useState } from 'react';

import { getEntries, getFlowState, usePlugins } from '@panneau/core';
import { findResource } from '@panneau/core/internal';
import type { DataAdapter, FlowRunStart } from '@panneau/data';
import { storeFlowRun, useDataAdapter, useFlowRun, useSubmitFlowStep } from '@panneau/data/query';
import { RelationField } from '@panneau/fields/relation';
import { Flow as FlowView } from '@panneau/forms';
import { appMessages } from '@panneau/intl/internal';
import type { Definition, Flow, FlowRun, FlowRunItem } from '@panneau/protocol';
import {
    Alert,
    Button,
    Dialog,
    LinkButton,
    Text,
    getNamedIcon,
    usePanneauIntl,
    useToast,
} from '@panneau/ui';

import { useDocumentTitle } from '../documentTitle';
import { navigate } from '../location';
import { capitalize } from '../navigation';
import { ErrorPage, getErrorPageKind } from '../pages/ErrorPage';
import { PageHeader, PageLayout } from '../pages/PageHeader';
import { PageSkeleton } from '../pages/PageSkeleton';
import { resolveRoute } from '../routeReference';
import { routePath } from '../routes';
import styles from './FlowPage.module.css';
import { getFlowPath, getRunItems, getRunPath, getRunPosition } from './flows';
import { finishFlow, getFlowExit } from './leave';

interface FlowPageProps {
    definition: Definition;
    basePath: string;
    flow: Flow;
}

// The start of a flow, shared by the renders of a page that starts it twice (a strict mode)
const starting = new Map<string, Promise<FlowRunStart>>();

function startOnce(adapter: DataAdapter, flow: string): Promise<FlowRunStart> {
    const pending = starting.get(flow);
    if (pending !== undefined) {
        return pending;
    }
    const started = (
        adapter.startFlow?.(flow) ??
        Promise.reject(new Error('The data adapter has no startFlow().'))
    ).then(
        (answer) => {
            starting.delete(flow);
            return answer;
        },
        (error: unknown) => {
            starting.delete(flow);
            throw error;
        },
    );
    starting.set(flow, started);
    return started;
}

/** Keeps a run the backend answered, and refreshes what it changed. */
function useStoreRun() {
    const queryClient = useQueryClient();
    return (run: FlowRun) => void storeFlowRun(queryClient, run);
}

/**
 * `{basePath}/flows/{flow}` (decision 0132): starts a run and goes to its first step, in place of
 * this route. When the user already has an open run of the flow, it offers to continue it, or to
 * start over, which cancels it and keeps what it saved.
 */
export function FlowStartPage({ basePath, flow }: FlowPageProps) {
    const intl = usePanneauIntl();
    const adapter = useDataAdapter();
    const storeRun = useStoreRun();
    const [resumed, setResumed] = useState<FlowRun | null>(null);
    const [error, setError] = useState<unknown>(null);
    const [attempt, setAttempt] = useState(0);
    useDocumentTitle([flow.label]);
    // The answer of a start, with the latest props
    const onStarted = useEffectEvent(({ run, resumed: wasOpen }: FlowRunStart) => {
        storeRun(run);
        if (wasOpen) {
            setResumed(run);
        } else {
            navigate(getRunPath(basePath, run, run.step), { replace: true });
        }
    });
    useEffect(() => {
        let current = true;
        startOnce(adapter, flow.id).then(
            (answer) => {
                if (current) {
                    onStarted(answer);
                }
            },
            (failure: unknown) => {
                if (current) {
                    setError(failure);
                }
            },
        );
        return () => {
            current = false;
        };
    }, [adapter, flow.id, attempt]);
    const startOver = async (run: FlowRun) => {
        try {
            if (adapter.cancelFlowRun !== undefined) {
                storeRun(await adapter.cancelFlowRun(run.flow, String(run.id)));
            }
            setResumed(null);
            setAttempt((count) => count + 1);
        } catch (failure) {
            setError(failure);
        }
    };
    const header = (
        <PageHeader
            title={flow.label}
            {...(flow.icon !== undefined ? { icon: getNamedIcon(flow.icon) } : {})}
        />
    );
    if (error !== null) {
        return (
            <PageLayout width="narrow">
                {header}
                <Alert
                    tone="danger"
                    role="alert"
                    title={intl.formatMessage(appMessages.flowStartFailed)}
                >
                    {error instanceof Error ? error.message : null}
                </Alert>
                <div className={styles.buttons}>
                    <Button
                        onPress={() => {
                            setError(null);
                            setAttempt((count) => count + 1);
                        }}
                    >
                        {intl.formatMessage(appMessages.retry)}
                    </Button>
                </div>
            </PageLayout>
        );
    }
    const position = resumed !== null ? getRunPosition(flow, resumed) : null;
    if (resumed === null || position === null) {
        return (
            <PageLayout width="narrow">
                {header}
                <Text role="status">{intl.formatMessage(appMessages.flowStarting)}</Text>
            </PageLayout>
        );
    }
    return (
        <PageLayout width="narrow">
            {header}
            <div className={styles.content}>
                <Alert tone="info" title={intl.formatMessage(appMessages.flowResumeTitle)}>
                    {intl.formatMessage(appMessages.flowResumeText, position)}
                </Alert>
                <div className={styles.buttons}>
                    <Button
                        tone="accent"
                        autoFocus
                        onPress={() =>
                            navigate(getRunPath(basePath, resumed, resumed.step), {
                                replace: true,
                            })
                        }
                    >
                        {intl.formatMessage(appMessages.flowContinueAt, position)}
                    </Button>
                    <Button onPress={() => void startOver(resumed)}>
                        {intl.formatMessage(appMessages.flowStartOver)}
                    </Button>
                </div>
            </div>
        </PageLayout>
    );
}

function SavedItems({
    definition,
    items,
}: {
    definition: Definition;
    items: readonly FlowRunItem[];
}) {
    const groups = new Map<string, FlowRunItem[]>();
    items.forEach((item) =>
        groups.set(item.resource, [...(groups.get(item.resource) ?? []), item]),
    );
    return (
        <div className={styles.items}>
            {[...groups].map(([id, saved]) => {
                const resource = findResource(definition, id);
                return (
                    <RelationField
                        key={id}
                        multiple
                        readOnly
                        sortable={false}
                        name={`flow-${id}`}
                        resource={id}
                        label={capitalize(
                            saved.length > 1
                                ? (resource?.label.plural ?? id)
                                : (resource?.label.singular ?? id),
                            definition.locale,
                        )}
                        value={saved.map((item) => ({ id: item.id, label: item.title ?? item.id }))}
                    />
                );
            })}
        </div>
    );
}

/** Asks before cancelling a run that saved items: keep them, or delete them when it can. */
function CancelDialog({
    flow,
    run,
    definition,
    onCancel,
    onClose,
}: {
    flow: Flow;
    run: FlowRun;
    definition: Definition;
    onCancel: (discard: boolean) => Promise<void>;
    onClose: () => void;
}) {
    const intl = usePanneauIntl();
    const [pending, setPending] = useState<'keep' | 'delete' | null>(null);
    const items = getRunItems(run);
    const cancel = async (discard: boolean) => {
        setPending(discard ? 'delete' : 'keep');
        await onCancel(discard);
        setPending(null);
    };
    return (
        <Dialog
            isOpen
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
            role="alertdialog"
            size="sm"
            title={intl.formatMessage(appMessages.flowCancelTitle, { flow: flow.label })}
            footer={
                <>
                    <Button onPress={onClose}>{intl.formatMessage(appMessages.flowStay)}</Button>
                    {run.discardable === true ? (
                        <Button
                            tone="danger"
                            isPending={pending === 'delete'}
                            onPress={() => void cancel(true)}
                        >
                            {intl.formatMessage(appMessages.flowDelete)}
                        </Button>
                    ) : null}
                    {/* The choice that destroys nothing has the focus (decision 0095) */}
                    <Button
                        tone="accent"
                        autoFocus
                        isPending={pending === 'keep'}
                        onPress={() => void cancel(false)}
                    >
                        {intl.formatMessage(appMessages.flowKeep)}
                    </Button>
                </>
            }
        >
            <Text>
                {intl.formatMessage(
                    run.discardable === true
                        ? appMessages.flowCancelText
                        : appMessages.flowCancelTextKeep,
                )}
            </Text>
            <ul className={styles.saved}>
                {items.map((item) => {
                    const resource = findResource(definition, item.resource);
                    return (
                        <li key={`${item.resource}:${item.id}`}>
                            {capitalize(
                                resource?.label.singular ?? item.resource,
                                definition.locale,
                            )}
                            {` · ${item.title ?? item.id}`}
                        </li>
                    );
                })}
            </ul>
        </Dialog>
    );
}

/** The end of a run: what it saved, its message and links, and "Done". */
function FlowEnd({ definition, basePath, flow, run }: FlowPageProps & { run: FlowRun }) {
    const intl = usePanneauIntl();
    const items = getRunItems(run);
    const skipped = flow.steps.filter(({ id }) =>
        run.steps.some(
            (step) => step.id === id && step.status === 'skipped' && step.reason === 'user',
        ),
    );
    const links = (run.result?.links ?? []).flatMap((link) => {
        const href =
            typeof link.to === 'string' ? link.to : resolveRoute(definition, basePath, link.to);
        return href !== null ? [{ label: link.label, href }] : [];
    });
    return (
        <div className={styles.content}>
            <Alert
                tone="success"
                title={intl.formatMessage(appMessages.flowFinishedTitle, { flow: flow.label })}
            >
                {run.result?.message ?? intl.formatMessage(appMessages.flowFinishedText)}
            </Alert>
            {items.length > 0 ? <SavedItems definition={definition} items={items} /> : null}
            {skipped.length > 0 ? (
                <Text>
                    {intl.formatMessage(appMessages.flowSkippedSteps, {
                        steps: intl.formatList(skipped.map(({ label }) => label)),
                    })}
                </Text>
            ) : null}
            <div className={styles.buttons}>
                <Button
                    tone="accent"
                    autoFocus
                    onPress={() => finishFlow(definition, basePath, run)}
                >
                    {intl.formatMessage(appMessages.flowDone)}
                </Button>
                {links.map((link) => (
                    <LinkButton key={`${link.label}:${link.href}`} href={link.href}>
                        {link.label}
                    </LinkButton>
                ))}
            </div>
        </div>
    );
}

function OpenRun({
    definition,
    basePath,
    flow,
    run,
    step,
}: FlowPageProps & { run: FlowRun; step: string | undefined }) {
    const intl = usePanneauIntl();
    const plugins = usePlugins();
    const submit = useSubmitFlowStep(flow.id, String(run.id));
    const state = getFlowState(flow, run, step);
    const shown = state.shown;
    // The route names the step shown: the current one, without a step or for one it can't show
    const shownPath = shown !== null ? getRunPath(basePath, run, shown.id) : null;
    useEffect(() => {
        if (shownPath !== null && shownPath !== window.location.pathname) {
            navigate(shownPath, { replace: true });
        }
    }, [shownPath]);
    return (
        <>
            {shown !== null && state.position !== null ? (
                <p className={styles.hidden} aria-live="polite">
                    {intl.formatMessage(appMessages.flowStepAnnounced, {
                        number: state.position,
                        total: state.total,
                        step: shown.label,
                    })}
                </p>
            ) : null}
            <FlowView
                flow={flow}
                run={run}
                step={step ?? null}
                locales={definition.locales}
                stepComponents={Object.fromEntries(getEntries(plugins, 'flowSteps'))}
                source={{
                    submit: (id, values) => submit.mutateAsync({ step: id, values }),
                    skip: (id) => submit.mutateAsync({ step: id, skip: true }),
                }}
                onStepChange={(id) => navigate(getRunPath(basePath, run, id ?? run.step))}
                onRun={(next) =>
                    navigate(getRunPath(basePath, next, next.status === 'open' ? next.step : null))
                }
            />
        </>
    );
}

/**
 * `{basePath}/flows/{flow}/{run}/{step}` (decision 0132): a run of a flow, under the shell. An
 * open run shows the step of the route, or its current one, with "Finish later" and Cancel in its
 * header; a finished run, its end; a cancelled one says so.
 */
export function FlowRunPage({
    definition,
    basePath,
    flow,
    runId,
    step,
}: FlowPageProps & { runId: string; step: string | undefined }) {
    const intl = usePanneauIntl();
    const toasts = useToast();
    const adapter = useDataAdapter();
    const storeRun = useStoreRun();
    const query = useFlowRun(flow.id, runId);
    const [cancelling, setCancelling] = useState(false);
    useDocumentTitle([flow.label]);
    const run = query.data;
    const homeHref = routePath({ name: 'home' }, basePath);
    if (run === undefined) {
        return query.isError ? (
            <ErrorPage
                kind={getErrorPageKind(query.error)}
                homeHref={homeHref}
                onRetry={() => void query.refetch()}
            />
        ) : (
            <PageSkeleton width="narrow" />
        );
    }
    const exit = getFlowExit(definition, basePath, flow.id);
    const cancel = (discard: boolean) =>
        (
            adapter.cancelFlowRun?.(flow.id, runId, { ...(discard && { discard: true }) }) ??
            Promise.reject(new Error('The data adapter has no cancelFlowRun().'))
        ).then(
            (cancelled) => {
                setCancelling(false);
                navigate(exit);
                storeRun(cancelled);
                toasts.show({
                    title: intl.formatMessage(appMessages.flowCancelled, { flow: flow.label }),
                    tone: 'success',
                });
            },
            (error: unknown) => {
                toasts.show({
                    title: intl.formatMessage(appMessages.flowCancelFailed),
                    description: error instanceof Error ? error.message : undefined,
                    tone: 'danger',
                });
            },
        );
    const open = run.status === 'open';
    return (
        <PageLayout width="narrow">
            <PageHeader
                title={flow.label}
                {...(flow.icon !== undefined ? { icon: getNamedIcon(flow.icon) } : {})}
                actions={
                    open ? (
                        <>
                            {flow.resumable !== false ? (
                                <LinkButton href={exit}>
                                    {intl.formatMessage(appMessages.flowFinishLater)}
                                </LinkButton>
                            ) : null}
                            <Button
                                onPress={() =>
                                    // Nothing saved yet: nothing to ask
                                    getRunItems(run).length > 0
                                        ? setCancelling(true)
                                        : void cancel(false)
                                }
                            >
                                {intl.formatMessage(appMessages.flowCancel)}
                            </Button>
                        </>
                    ) : undefined
                }
            />
            {run.status === 'finished' ? (
                <FlowEnd definition={definition} basePath={basePath} flow={flow} run={run} />
            ) : run.status === 'cancelled' ? (
                <div className={styles.content}>
                    <Alert tone="neutral">{intl.formatMessage(appMessages.flowCancelledRun)}</Alert>
                    <div className={styles.buttons}>
                        <LinkButton href={getFlowPath(basePath, flow.id)} tone="accent">
                            {intl.formatMessage(appMessages.flowStartOver)}
                        </LinkButton>
                    </div>
                </div>
            ) : (
                <OpenRun
                    definition={definition}
                    basePath={basePath}
                    flow={flow}
                    run={run}
                    step={step}
                />
            )}
            {cancelling ? (
                <CancelDialog
                    flow={flow}
                    run={run}
                    definition={definition}
                    onCancel={cancel}
                    onClose={() => setCancelling(false)}
                />
            ) : null}
        </PageLayout>
    );
}

/**
 * The routes of a flow (decision 0132): the one that starts it, and those of its runs. One
 * component, so that going from the first to the second doesn't wait for code again.
 */
export function FlowRoutePage({
    route,
    ...props
}: FlowPageProps & { route: { run?: string; step?: string } }) {
    return route.run !== undefined ? (
        <FlowRunPage key={route.run} {...props} runId={route.run} step={route.step} />
    ) : (
        <FlowStartPage {...props} />
    );
}
