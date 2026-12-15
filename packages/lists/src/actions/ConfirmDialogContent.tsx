import { useId, useState } from 'react';
import type { IntlShape } from 'react-intl';

import { actionsMessages, getActionLabel } from '@panneau/intl/internal';
import type { ActionRelatedGroup, RelatedItems } from '@panneau/protocol';
import { Button, Checkbox, Dialog, Spinner, usePanneauIntl } from '@panneau/ui';

import { messages } from '../messages';
import type { ListActionEvent } from '../types';
import styles from './Actions.module.css';
import type { ConfirmDialogProps } from './ConfirmDialog';

/** Formats an ICU message of the definition (`{count, plural, …}`) in the locale. */
function formatDefinitionMessage(
    intl: IntlShape,
    message: string,
    values: Record<string, unknown>,
) {
    try {
        return String(
            intl.formatters
                .getMessageFormat(message, intl.locale)
                .format(values as Record<string, string | number>),
        );
    } catch {
        return message;
    }
}

/**
 * What an action applies to, for its confirmation (decision 0062): the item by its title, or the
 * count of items with the resource's labels. `null` when there is nothing to name it by.
 */
function describeSubject(
    event: ListActionEvent,
    itemLabel: string | undefined,
    labels: ConfirmDialogProps['labels'],
    intl: IntlShape,
): string | null {
    if (event.scope === 'item' || event.item !== undefined) {
        return itemLabel !== undefined && itemLabel !== ''
            ? intl.formatMessage(actionsMessages.subjectItem, { title: itemLabel })
            : null;
    }
    return labels !== undefined
        ? intl.formatMessage(actionsMessages.subjectCount, {
              count: event.count,
              singular: labels.singular,
              plural: labels.plural,
          })
        : null;
}

/** How many titles of a group of related items the confirmation shows. */
const RELATED_TITLES = 5;

/**
 * What a group of related items holds, under its checkbox: the titles of its first items, then
 * how many more, why it can't be chosen (too many to list), and whether its items can be put back.
 */
function describeGroup(group: ActionRelatedGroup, intl: IntlShape): string | undefined {
    const titles = group.items
        .slice(0, RELATED_TITLES)
        .flatMap((item) => (item.title !== undefined && item.title !== '' ? [item.title] : []));
    const more = group.total - titles.length;
    const parts = [
        ...(group.items.length === 0
            ? [intl.formatMessage(messages.relatedTooMany)]
            : titles.length === 0
              ? []
              : more > 0
                ? [
                      intl.formatMessage(messages.relatedMore, {
                          titles: intl.formatList(titles, { type: 'unit' }),
                          count: more,
                      }),
                  ]
                : [intl.formatList(titles, { type: 'unit' })]),
        ...(group.undoable === false && group.items.length > 0
            ? [intl.formatMessage(messages.relatedNotUndoable)]
            : []),
    ];
    return parts.length > 0 ? parts.join(' ') : undefined;
}

/**
 * The chosen related items: by group, the items of each checked group that the user didn't
 * uncheck one by one.
 */
function chooseRelated(
    groups: readonly ActionRelatedGroup[],
    chosenItems: (group: ActionRelatedGroup) => readonly string[],
): RelatedItems | undefined {
    const chosen = groups
        .map((group) => [group.id, chosenItems(group)] as const)
        .filter(([, ids]) => ids.length > 0);
    return chosen.length > 0
        ? Object.fromEntries(chosen.map(([id, ids]) => [id, [...ids]]))
        : undefined;
}

/**
 * A group of related items: its checkbox, all or nothing, and, for a group of several items, a
 * button that lists them to uncheck some (decision 0137). Checking an item of an unchecked group
 * checks it with that item alone; unchecking its last item unchecks the group.
 */
function RelatedGroup({
    group,
    checked,
    excluded,
    onChange,
}: {
    group: ActionRelatedGroup;
    checked: boolean;
    excluded: readonly string[];
    onChange: (checked: boolean, excluded: readonly string[]) => void;
}) {
    const intl = usePanneauIntl();
    const listId = useId();
    const [expanded, setExpanded] = useState(false);
    const ids = group.items.map((item) => String(item.id));
    const chosen = checked ? ids.filter((id) => !excluded.includes(id)) : [];
    const choosable = group.items.length > 1;
    return (
        <div className={styles.relatedGroup}>
            <Checkbox
                isSelected={chosen.length > 0}
                isIndeterminate={chosen.length > 0 && chosen.length < ids.length}
                isDisabled={group.items.length === 0}
                onChange={(selected) => onChange(selected, [])}
                description={describeGroup(group, intl)}
            >
                {intl.formatMessage(messages.relatedGroup, {
                    label: group.label,
                    count: group.total,
                })}
            </Checkbox>
            {choosable ? (
                <Button
                    appearance="ghost"
                    size="sm"
                    className={styles.relatedToggle}
                    aria-expanded={expanded}
                    aria-controls={expanded ? listId : undefined}
                    onPress={() => setExpanded((current) => !current)}
                >
                    {intl.formatMessage(messages.relatedChoose)}
                </Button>
            ) : null}
            {choosable && expanded ? (
                <ul id={listId} className={styles.relatedItems}>
                    {group.items.map((item) => {
                        const id = String(item.id);
                        return (
                            <li key={id}>
                                <Checkbox
                                    isSelected={chosen.includes(id)}
                                    onChange={(selected) => {
                                        if (selected) {
                                            // From an unchecked group: this item alone
                                            onChange(
                                                true,
                                                checked
                                                    ? excluded.filter((other) => other !== id)
                                                    : ids.filter((other) => other !== id),
                                            );
                                            return;
                                        }
                                        const next = [...excluded, id];
                                        onChange(
                                            next.length < ids.length,
                                            next.length < ids.length ? next : [],
                                        );
                                    }}
                                >
                                    {item.title !== undefined && item.title !== ''
                                        ? item.title
                                        : intl.formatMessage(messages.relatedUntitled, { id })}
                                </Checkbox>
                            </li>
                        );
                    })}
                </ul>
            ) : null}
        </div>
    );
}

/** The dialog of `ConfirmDialog`, loaded when it first opens. */
export function ConfirmDialogContent({
    event,
    preview = null,
    itemLabel,
    labels,
    onConfirm,
    onCancel,
}: ConfirmDialogProps & { event: ListActionEvent }) {
    const intl = usePanneauIntl();
    const { action, count } = event;
    const loading = preview?.status === 'loading';
    // The groups of items that go with the items of the action (decision 0137), unchecked unless
    // the backend offers them checked, until the user changes them.
    const groups = preview?.status === 'done' ? (preview.related ?? []) : [];
    const [changed, setChanged] = useState<Readonly<Record<string, boolean>>>({});
    // The items the user unchecked one by one, in a checked group
    const [excluded, setExcluded] = useState<Readonly<Record<string, readonly string[]>>>({});
    const isChecked = (group: ActionRelatedGroup) =>
        group.items.length > 0 && (changed[group.id] ?? group.checked === true);
    const chosenItems = (group: ActionRelatedGroup) =>
        isChecked(group)
            ? group.items
                  .map((item) => String(item.id))
                  .filter((id) => !(excluded[group.id] ?? []).includes(id))
            : [];
    const destructive = action.destructive === true;
    const skipped = preview?.status === 'done' ? preview.skipped : event.skipped.length;
    const confirm = typeof action.confirm === 'object' ? action.confirm : {};
    const label = getActionLabel(action, intl);
    const values = { count, action: label };
    const subject = describeSubject(event, itemLabel, labels, intl);
    // The built-in `delete` says what it deletes in its title, which needs no message under it
    const isBuiltInDelete = action.id === 'delete' && action.label === undefined;
    const title =
        confirm.title !== undefined
            ? formatDefinitionMessage(intl, confirm.title, values)
            : subject !== null && isBuiltInDelete
              ? intl.formatMessage(messages.confirmDeleteTitle, { subject })
              : intl.formatMessage(messages.confirmTitle, { action: label });
    const message =
        confirm.message !== undefined
            ? formatDefinitionMessage(intl, confirm.message, values)
            : subject === null
              ? intl.formatMessage(messages.confirmMessage, values)
              : confirm.title === undefined && isBuiltInDelete
                ? null
                : intl.formatMessage(messages.confirmMessageFor, { action: label, subject });
    return (
        <Dialog
            isOpen
            onOpenChange={(open) => {
                if (!open) {
                    onCancel();
                }
            }}
            role="alertdialog"
            isDismissable={false}
            size="sm"
            title={title}
            footer={
                <>
                    {/* The safe choice has the focus when the action destroys (decision 0095) */}
                    <Button appearance="ghost" autoFocus={destructive} onPress={onCancel}>
                        {confirm.cancelLabel ?? intl.formatMessage(messages.cancel)}
                    </Button>
                    {/* Pending while the dry run counts: it keeps the focus, and ignores presses */}
                    <Button
                        tone={destructive ? 'danger' : 'accent'}
                        autoFocus={!destructive}
                        isPending={loading}
                        onPress={() => {
                            const related = chooseRelated(groups, chosenItems);
                            const { related: _previous, ...rest } = event;
                            onConfirm(related !== undefined ? { ...rest, related } : rest);
                        }}
                    >
                        {confirm.confirmLabel ?? label}
                    </Button>
                </>
            }
        >
            {message !== null ? <p className={styles.message}>{message}</p> : null}
            {loading ? (
                <div className={styles.skipped}>
                    <Spinner
                        size="sm"
                        label={intl.formatMessage(messages.confirmChecking)}
                        showLabel
                    />
                </div>
            ) : skipped > 0 ? (
                <p className={styles.skipped}>
                    {intl.formatMessage(messages.confirmSkipped, { count: skipped })}
                </p>
            ) : null}
            {groups.length > 0 ? (
                <fieldset className={styles.related}>
                    <legend className={styles.relatedLegend}>
                        {action.id === 'delete'
                            ? intl.formatMessage(messages.confirmRelatedDelete)
                            : intl.formatMessage(messages.confirmRelated, { action: label })}
                    </legend>
                    {groups.map((group) => (
                        <RelatedGroup
                            key={group.id}
                            group={group}
                            checked={isChecked(group)}
                            excluded={excluded[group.id] ?? []}
                            onChange={(checked, unchecked) => {
                                setChanged((current) => ({ ...current, [group.id]: checked }));
                                setExcluded((current) => ({ ...current, [group.id]: unchecked }));
                            }}
                        />
                    ))}
                </fieldset>
            ) : null}
        </Dialog>
    );
}
