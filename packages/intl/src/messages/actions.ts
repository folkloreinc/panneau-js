import { defineMessage } from '../message';

/**
 * The messages of `@panneau/actions`, with their English text, which is also the default one.
 * French is in `../fr/actions.ts`.
 */
export const actionsMessages = {
    cancel: defineMessage({ id: 'panneau.actions.cancel', defaultMessage: 'Cancel' }),
    /** The labels of the built-in item actions, which backends don't label (decision 0040). */
    show: defineMessage({ id: 'panneau.actions.show', defaultMessage: 'View' }),
    edit: defineMessage({ id: 'panneau.actions.edit', defaultMessage: 'Edit' }),
    duplicate: defineMessage({ id: 'panneau.actions.duplicate', defaultMessage: 'Duplicate' }),
    delete: defineMessage({ id: 'panneau.actions.delete', defaultMessage: 'Delete' }),
    /** The built-in action that opens the page of an item on the site (decision 0131). */
    visit: defineMessage({ id: 'panneau.actions.visit', defaultMessage: 'View on site' }),
    duplicated: defineMessage<{ title: string }>({
        id: 'panneau.actions.duplicated',
        defaultMessage: '“{title}” is duplicated.',
    }),
    done: defineMessage<{ action: string }>({
        id: 'panneau.actions.done',
        defaultMessage: '“{action}” is done.',
    }),
    doneFor: defineMessage<{ action: string; subject: string }>({
        id: 'panneau.actions.doneFor',
        defaultMessage: '“{action}” is done for {subject}.',
    }),
    failedFor: defineMessage<{ action: string; subject: string }>({
        id: 'panneau.actions.failedFor',
        defaultMessage: '“{action}” failed for {subject}.',
    }),
    cancelledFor: defineMessage<{ action: string; subject: string }>({
        id: 'panneau.actions.cancelledFor',
        defaultMessage: '“{action}” was cancelled for {subject}.',
    }),
    /** The button of a toast that undoes what was done (decision 0063). */
    undo: defineMessage({ id: 'panneau.actions.undo', defaultMessage: 'Undo' }),
    undone: defineMessage<{ action: string }>({
        id: 'panneau.actions.undone',
        defaultMessage: '“{action}” is undone.',
    }),
    undoneFor: defineMessage<{ action: string; subject: string }>({
        id: 'panneau.actions.undoneFor',
        defaultMessage: '“{action}” is undone for {subject}.',
    }),
    /** What went with the items of a run, in its toast (decision 0137): "With 1 event". */
    relatedDone: defineMessage<{ list: string }>({
        id: 'panneau.actions.relatedDone',
        defaultMessage: 'With {list}',
    }),
    /**
     * The chosen related items a run couldn't include, in its toast (decision 0137): "Left out:
     * 1 event".
     */
    relatedLeftOut: defineMessage<{ list: string }>({
        id: 'panneau.actions.relatedLeftOut',
        defaultMessage: 'Left out: {list}',
    }),
    /** A group of related items of a run whose resource has no labels: its label and count. */
    relatedGroup: defineMessage<{ label: string; count: number }>({
        id: 'panneau.actions.relatedGroup',
        defaultMessage: '{label} ({count, number})',
    }),
    undoFailed: defineMessage<{ action: string }>({
        id: 'panneau.actions.undoFailed',
        defaultMessage: '“{action}” could not be undone.',
    }),
    /** What an action applied to, in its toast: one item by its title. */
    subjectItem: defineMessage<{ title: string }>({
        id: 'panneau.actions.subjectItem',
        defaultMessage: '“{title}”',
    }),
    /** What an action applied to, in its toast: a count of items, with the resource's labels. */
    subjectCount: defineMessage<{ count: number; singular: string; plural: string }>({
        id: 'panneau.actions.subjectCount',
        defaultMessage: '{count, plural, one {# {singular}} other {# {plural}}}',
    }),
    failed: defineMessage<{ action: string }>({
        id: 'panneau.actions.failed',
        defaultMessage: '“{action}” failed.',
    }),
    cancelled: defineMessage<{ action: string }>({
        id: 'panneau.actions.cancelled',
        defaultMessage: '“{action}” was cancelled.',
    }),
    succeededCount: defineMessage<{ count: number }>({
        id: 'panneau.actions.succeededCount',
        defaultMessage: '{count, plural, one {# item done} other {# items done}}',
    }),
    failedCount: defineMessage<{ count: number }>({
        id: 'panneau.actions.failedCount',
        defaultMessage: '{count, plural, one {# failed} other {# failed}}',
    }),
    skippedCount: defineMessage<{ count: number }>({
        id: 'panneau.actions.skippedCount',
        defaultMessage: '{count, plural, one {# skipped} other {# skipped}}',
    }),
    details: defineMessage({ id: 'panneau.actions.details', defaultMessage: 'Details' }),
    download: defineMessage({ id: 'panneau.actions.download', defaultMessage: 'Download' }),
    showChanged: defineMessage({ id: 'panneau.actions.showChanged', defaultMessage: 'Show' }),
    resultsTitle: defineMessage<{ action: string }>({
        id: 'panneau.actions.resultsTitle',
        defaultMessage: '“{action}”: items not done',
    }),
    close: defineMessage({ id: 'panneau.actions.close', defaultMessage: 'Close' }),
    item: defineMessage<{ id: string }>({
        id: 'panneau.actions.item',
        defaultMessage: 'Item {id}',
    }),
    statusFailed: defineMessage({ id: 'panneau.actions.statusFailed', defaultMessage: 'Failed' }),
    statusSkipped: defineMessage({
        id: 'panneau.actions.statusSkipped',
        defaultMessage: 'Skipped',
    }),
    reasonForbidden: defineMessage({
        id: 'panneau.actions.reasonForbidden',
        defaultMessage: 'Not allowed',
    }),
    reasonNotFound: defineMessage({
        id: 'panneau.actions.reasonNotFound',
        defaultMessage: 'Not found',
    }),
    reasonUnchanged: defineMessage({
        id: 'panneau.actions.reasonUnchanged',
        defaultMessage: 'Unchanged',
    }),
    /** The reason `in_use`: something else uses the item, so it can't be deleted. */
    reasonInUse: defineMessage({
        id: 'panneau.actions.reasonInUse',
        defaultMessage: 'In use elsewhere',
    }),
    /** The toast of a result whose item is skipped as `in_use`, by its title. */
    inUseItem: defineMessage<{ title: string }>({
        id: 'panneau.actions.inUseItem',
        defaultMessage:
            '“{title}” is in use elsewhere: remove it from where it is used, then try again.',
    }),
    /** The toast of a result whose items are skipped as `in_use`, by their count. */
    inUseCount: defineMessage<{ count: number }>({
        id: 'panneau.actions.inUseCount',
        defaultMessage:
            '{count, plural, one {# item is in use elsewhere: remove it from where it is used, then try again.} other {# items are in use elsewhere: remove them from where they are used, then try again.}}',
    }),
    queued: defineMessage<{ action: string }>({
        id: 'panneau.actions.queued',
        defaultMessage: '“{action}” is running in the background.',
    }),
    queuedDescription: defineMessage({
        id: 'panneau.actions.queuedDescription',
        defaultMessage: 'You will be notified when it ends.',
    }),
    /** The review of an action before it runs (decision 0144). */
    review: defineMessage({ id: 'panneau.actions.review', defaultMessage: 'Review' }),
    back: defineMessage({ id: 'panneau.actions.back', defaultMessage: 'Back' }),
    reviewTable: defineMessage<{ action: string }>({
        id: 'panneau.actions.reviewTable',
        defaultMessage: 'What “{action}” will do',
    }),
    reviewStatus: defineMessage({ id: 'panneau.actions.reviewStatus', defaultMessage: 'Status' }),
    yes: defineMessage({ id: 'panneau.actions.yes', defaultMessage: 'Yes' }),
    no: defineMessage({ id: 'panneau.actions.no', defaultMessage: 'No' }),
    reviewReady: defineMessage<{ count: number }>({
        id: 'panneau.actions.reviewReady',
        defaultMessage: '{count, plural, one {# row ready} other {# rows ready}}',
    }),
    reviewFailed: defineMessage<{ count: number }>({
        id: 'panneau.actions.reviewFailed',
        defaultMessage: '{count, plural, one {# row with an error} other {# rows with errors}}',
    }),
    reviewSkipped: defineMessage<{ count: number }>({
        id: 'panneau.actions.reviewSkipped',
        defaultMessage: '{count, plural, one {# row skipped} other {# rows skipped}}',
    }),
    reviewFirstRows: defineMessage<{ shown: number; total: number }>({
        id: 'panneau.actions.reviewFirstRows',
        defaultMessage: 'The first {shown, number} rows of {total, number}.',
    }),
    reviewNothingReady: defineMessage({
        id: 'panneau.actions.reviewNothingReady',
        defaultMessage: 'No row is ready.',
    }),
    reviewBlocked: defineMessage({
        id: 'panneau.actions.reviewBlocked',
        defaultMessage: 'Fix the rows with errors first.',
    }),
    runs: defineMessage({ id: 'panneau.actions.runs', defaultMessage: 'Actions in progress' }),
    progress: defineMessage<{ progress: number; total: number }>({
        id: 'panneau.actions.progress',
        defaultMessage: '{progress, number} of {total, number}',
    }),
    runQueued: defineMessage({ id: 'panneau.actions.runQueued', defaultMessage: 'Waiting' }),
    runRunning: defineMessage({ id: 'panneau.actions.runRunning', defaultMessage: 'Running' }),
    runSucceeded: defineMessage({ id: 'panneau.actions.runSucceeded', defaultMessage: 'Done' }),
    runPartial: defineMessage({
        id: 'panneau.actions.runPartial',
        defaultMessage: 'Done, with errors',
    }),
    runFailed: defineMessage({ id: 'panneau.actions.runFailed', defaultMessage: 'Failed' }),
    runCancelled: defineMessage({
        id: 'panneau.actions.runCancelled',
        defaultMessage: 'Cancelled',
    }),
    cancelRun: defineMessage<{ action: string }>({
        id: 'panneau.actions.cancelRun',
        defaultMessage: 'Cancel “{action}”',
    }),
    dismissRun: defineMessage<{ action: string }>({
        id: 'panneau.actions.dismissRun',
        defaultMessage: 'Dismiss “{action}”',
    }),
};
