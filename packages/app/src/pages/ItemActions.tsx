import { useEffect, useRef, useState } from 'react';

import {
    type ActionOutcome,
    type ActionTarget,
    useActionPreview,
    useActionRunner,
} from '@panneau/actions';
import { asksConfirmation, usePanneau } from '@panneau/core';
import { type ItemAction } from '@panneau/core/internal';
import { actionsMessages, getActionLabel, listsMessages } from '@panneau/intl/internal';
import type { ListActionEvent } from '@panneau/lists';
import { ActionButton, ConfirmDialog, type ConfirmPreview } from '@panneau/lists/internal';
import type { Action, Item } from '@panneau/protocol';
import { usePanneauIntl, useToast } from '@panneau/ui';

import { usePublishItemActions } from '../currentPage';
import { getItemTitle } from './itemTitle';

export interface ItemActionsProps {
    /** The id of the resource. */
    resource: string;
    /**
     * The actions of the item on this surface, with their links: `getItemActions()` of
     * `@panneau/core`, as rows and their menu show them.
     */
    actions: readonly ItemAction[];
    item: Item;
    /** Runs an action, in place of the action runner: the app's, which also duplicates items. */
    runAction?: (target: ActionTarget) => Promise<ActionOutcome | false>;
    /** Called once an action has run, has been queued or has navigated. */
    onRun?: (action: Action, outcome: ActionOutcome) => void;
}

/**
 * The actions of an item in the header of its panel or of its edit page (decision 0040), those
 * that destroy last and outlined (decision 0088). Links are links, in a new tab when they leave the
 * admin. Other actions run through the action runner (parameters, results, queued runs), after a
 * confirmation when they ask for one. The confirmation and the toast of a failure name the item by
 * its title (decision 0062). An action with `related` (decision 0137) first asks the backend which
 * items go with the item: the confirmation offers them, and without any, it runs as it would.
 */
export function ItemActions({
    resource,
    actions,
    item,
    runAction: runActionProp,
    onRun,
}: ItemActionsProps) {
    const intl = usePanneauIntl();
    const toasts = useToast();
    const runner = useActionRunner(resource);
    const previewAction = useActionPreview(resource);
    const runAction = runActionProp ?? runner;
    const [pending, setPending] = useState<string | null>(null);
    const [confirming, setConfirming] = useState<ListActionEvent | null>(null);
    const [preview, setPreview] = useState<ConfirmPreview | null>(null);
    // The confirmation a dry run belongs to: a later one, or a cancel, discards its answer.
    const confirmation = useRef(0);
    // The dry run asked without a confirmation, by action: only a later one of the same action
    // discards its answer.
    const lookups = useRef(new Map<string, number>());
    // A confirmation that waits for the open one to close: an answer that arrives while another
    // confirmation is open doesn't replace it.
    const confirmationOpen = useRef(false);
    const waiting = useRef<{ event: ListActionEvent; preview: ConfirmPreview | null } | null>(null);
    useEffect(() => {
        confirmationOpen.current = confirming !== null;
    }, [confirming]);
    const { definition } = usePanneau();
    // The title in the locale of the content, as the header of the item shows it
    const resources = definition?.resources ?? [];
    const itemTitle = resources.find((candidate) => candidate.id === resource)?.itemTitle;
    const locale = definition !== null ? definition.locale : intl.locale;
    const title = getItemTitle(item, itemTitle, locale) ?? '';
    const subject =
        title !== '' ? intl.formatMessage(actionsMessages.subjectItem, { title }) : null;
    const closeConfirmation = () => {
        confirmation.current += 1;
        const next = waiting.current;
        waiting.current = null;
        confirmationOpen.current = next !== null;
        setConfirming(next?.event ?? null);
        setPreview(next?.preview ?? null);
    };
    // Opens a confirmation with its preview, or keeps it until the open one closes.
    const confirmLater = (event: ListActionEvent, confirmPreview: ConfirmPreview | null) => {
        if (confirmationOpen.current) {
            waiting.current = { event, preview: confirmPreview };
            return;
        }
        confirmationOpen.current = true;
        setConfirming(event);
        setPreview(confirmPreview);
    };
    /**
     * Runs an action. `close`: false when it runs without having been confirmed, so that it
     * leaves alone a confirmation opened in the meantime.
     */
    const execute = async (action: Action, related?: ListActionEvent['related'], close = true) => {
        if (close) {
            closeConfirmation();
        }
        setPending(action.id);
        // A promise chain rather than `try`, which the React Compiler only handles in part.
        await Promise.resolve()
            .then(() =>
                runAction({
                    action,
                    scope: 'item',
                    item,
                    count: 1,
                    ...(related !== undefined ? { related } : {}),
                }),
            )
            .then((outcome) => {
                // `false`: the user cancelled its parameters
                if (outcome !== false) {
                    onRun?.(action, outcome);
                }
            })
            .catch((caught: unknown) => {
                const label = getActionLabel(action, intl);
                toasts.show({
                    title:
                        subject !== null
                            ? intl.formatMessage(actionsMessages.failedFor, {
                                  action: label,
                                  subject,
                              })
                            : intl.formatMessage(listsMessages.actionFailed, { action: label }),
                    ...(caught instanceof Error && caught.message !== ''
                        ? { description: caught.message }
                        : {}),
                    tone: 'danger',
                });
            });
        setPending(null);
    };
    const run = (action: Action) => {
        const event: ListActionEvent = { action, scope: 'item', item, count: 1, skipped: [] };
        const asks = asksConfirmation(action);
        // The items that go with this one, which only the backend knows (decision 0137): the
        // confirmation offers them. It shows while the backend looks when it would ask anyway;
        // otherwise the action is pending until the backend answers.
        if (action.related === true && (action.kind ?? 'server') === 'server') {
            if (asks) {
                const current = ++confirmation.current;
                confirmationOpen.current = true;
                setConfirming(event);
                setPreview({ status: 'loading' });
                void previewAction(event).then(
                    (result) => {
                        if (confirmation.current === current) {
                            setPreview(result !== null ? { status: 'done', ...result } : null);
                        }
                    },
                    () => {
                        if (confirmation.current === current) {
                            setPreview(null);
                        }
                    },
                );
                return;
            }
            // Otherwise the action is pending until the backend says whether there is something
            // to choose.
            const token = (lookups.current.get(action.id) ?? 0) + 1;
            lookups.current.set(action.id, token);
            setPending(action.id);
            const answered = () => {
                if (lookups.current.get(action.id) !== token) {
                    return false;
                }
                lookups.current.delete(action.id);
                setPending((current) => (current === action.id ? null : current));
                return true;
            };
            void previewAction(event).then(
                (result) => {
                    if (!answered()) {
                        return;
                    }
                    if ((result?.related ?? []).length === 0) {
                        void execute(action, undefined, false);
                    } else {
                        confirmLater(event, result !== null ? { status: 'done', ...result } : null);
                    }
                },
                () => {
                    // Without an answer, the action runs as it would without related items.
                    if (answered()) {
                        void execute(action, undefined, false);
                    }
                },
            );
            return;
        }
        // An undoable action runs at once: "Undo" in its toast replaces the confirmation.
        if (asks) {
            setConfirming(event);
        } else {
            void execute(action);
        }
    };

    // The palette offers them too, run as their buttons run them (decision 0116)
    usePublishItemActions(
        actions.map(({ action, href }) => ({ action, href, run: () => run(action) })),
    );
    if (actions.length === 0) {
        return null;
    }

    return (
        <>
            {[
                ...actions.filter(({ action }) => action.destructive !== true),
                ...actions.filter(({ action }) => action.destructive === true),
            ].map(({ action, href }) => (
                <ActionButton
                    key={action.id}
                    action={action}
                    href={href}
                    size="md"
                    inHeader
                    isPending={pending === action.id}
                    isDisabled={pending !== null && pending !== action.id}
                    onPress={() => run(action)}
                />
            ))}
            <ConfirmDialog
                event={confirming}
                preview={preview}
                itemLabel={title !== '' ? title : undefined}
                onConfirm={(event) => void execute(event.action, event.related)}
                onCancel={closeConfirmation}
            />
        </>
    );
}
