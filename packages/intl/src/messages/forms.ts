import { defineMessage } from '../message';

/**
 * The messages of `@panneau/forms`, with their English text, which is also the default one. French
 * is in `../fr/forms.ts`.
 */
export const formsMessages = {
    save: defineMessage({ id: 'panneau.forms.save', defaultMessage: 'Save' }),
    /** The group of the shortcuts of forms, in the help of shortcuts (decision 0112). */
    shortcutsGroup: defineMessage({ id: 'panneau.forms.shortcutsGroup', defaultMessage: 'Forms' }),
    /** Why the Save button of an update without changes is disabled. */
    nothingToSave: defineMessage({
        id: 'panneau.forms.nothingToSave',
        defaultMessage: 'No changes to save',
    }),
    saved: defineMessage({ id: 'panneau.forms.saved', defaultMessage: 'Saved' }),
    /** The buttons of a step of a flow (decision 0132). */
    flowBack: defineMessage({ id: 'panneau.forms.flow.back', defaultMessage: 'Back' }),
    flowSkip: defineMessage({ id: 'panneau.forms.flow.skip', defaultMessage: 'Skip' }),
    flowContinue: defineMessage({ id: 'panneau.forms.flow.continue', defaultMessage: 'Continue' }),
    flowFinish: defineMessage({ id: 'panneau.forms.flow.finish', defaultMessage: 'Finish' }),
    /** A skip that failed, for another reason than the values. */
    flowSkipFailed: defineMessage({
        id: 'panneau.forms.flow.skipFailed',
        defaultMessage: 'The step couldn’t be skipped.',
    }),
    /** A step with a component that no plugin gives. */
    flowMissingComponent: defineMessage<{ component: string }>({
        id: 'panneau.forms.flow.missingComponent',
        defaultMessage: 'This step needs the component “{component}”, which no plugin gives.',
    }),
    loading: defineMessage({ id: 'panneau.forms.loading', defaultMessage: 'Loading the form…' }),
    sidebar: defineMessage({ id: 'panneau.forms.sidebar', defaultMessage: 'Sidebar' }),
    contentLocale: defineMessage({
        id: 'panneau.forms.contentLocale',
        defaultMessage: 'Language of the content',
    }),
    contentLocaleInvalid: defineMessage<{ locale: string }>({
        id: 'panneau.forms.contentLocaleInvalid',
        defaultMessage: '{locale}, has errors',
    }),
    contentLocaleMissing: defineMessage<{ locale: string }>({
        id: 'panneau.forms.contentLocaleMissing',
        defaultMessage: '{locale}, required values missing',
    }),
    unsaved: defineMessage({ id: 'panneau.forms.unsaved', defaultMessage: 'Unsaved changes' }),
    sending: defineMessage({ id: 'panneau.forms.sending', defaultMessage: 'Sending a file…' }),
    errorCount: defineMessage<{ count: number }>({
        id: 'panneau.forms.errorCount',
        defaultMessage: '{count, plural, one {# error} other {# errors}}',
    }),
    summaryTitle: defineMessage<{ count: number }>({
        id: 'panneau.forms.summaryTitle',
        defaultMessage:
            '{count, plural, one {# error prevents saving} other {# errors prevent saving}}',
    }),
    goToField: defineMessage<{ field: string }>({
        id: 'panneau.forms.goToField',
        defaultMessage: 'Go to {field}',
    }),
    saveFailed: defineMessage({
        id: 'panneau.forms.saveFailed',
        defaultMessage: 'The changes could not be saved.',
    }),
    retry: defineMessage({ id: 'panneau.forms.retry', defaultMessage: 'Try again' }),
    fieldCrashed: defineMessage<{ field: string }>({
        id: 'panneau.forms.fieldCrashed',
        defaultMessage: 'The field “{field}” can’t be displayed.',
    }),
    fieldNotLoaded: defineMessage<{ field: string }>({
        id: 'panneau.forms.fieldNotLoaded',
        defaultMessage:
            'The field “{field}” couldn’t be loaded. Try again, or reload the page: unsaved changes will be lost.',
    }),
    reloadPage: defineMessage({
        id: 'panneau.forms.reloadPage',
        defaultMessage: 'Reload the page',
    }),
    conflictTitle: defineMessage({
        id: 'panneau.forms.conflictTitle',
        defaultMessage: 'Someone else saved this item',
    }),
    conflictMessage: defineMessage({
        id: 'panneau.forms.conflictMessage',
        defaultMessage:
            'It changed since you opened it. Load the current version, or save yours over it.',
    }),
    conflictChanges: defineMessage({
        id: 'panneau.forms.conflictChanges',
        defaultMessage: 'Values that differ',
    }),
    conflictUnknown: defineMessage({
        id: 'panneau.forms.conflictUnknown',
        defaultMessage: 'The current version wasn’t sent: load it to see what changed.',
    }),
    newerTitle: defineMessage({
        id: 'panneau.forms.newerTitle',
        defaultMessage: 'A newer version of this item was saved',
    }),
    newerMessage: defineMessage({
        id: 'panneau.forms.newerMessage',
        defaultMessage: 'Your changes are kept. Compare them with it before you save.',
    }),
    reviewNewer: defineMessage({
        id: 'panneau.forms.reviewNewer',
        defaultMessage: 'Compare',
    }),
    yours: defineMessage({ id: 'panneau.forms.yours', defaultMessage: 'Yours' }),
    current: defineMessage({ id: 'panneau.forms.current', defaultMessage: 'Current' }),
    empty: defineMessage({ id: 'panneau.forms.empty', defaultMessage: '(empty)' }),
    itemCount: defineMessage<{ count: number }>({
        id: 'panneau.forms.itemCount',
        defaultMessage: '{count, plural, one {# item} other {# items}}',
    }),
    yes: defineMessage({ id: 'panneau.forms.yes', defaultMessage: 'Yes' }),
    no: defineMessage({ id: 'panneau.forms.no', defaultMessage: 'No' }),
    loadCurrent: defineMessage({
        id: 'panneau.forms.loadCurrent',
        defaultMessage: 'Load the current version',
    }),
    overwrite: defineMessage({ id: 'panneau.forms.overwrite', defaultMessage: 'Save mine anyway' }),
    leaveTitle: defineMessage({
        id: 'panneau.forms.leaveTitle',
        defaultMessage: 'Leave without saving?',
    }),
    leaveMessage: defineMessage({
        id: 'panneau.forms.leaveMessage',
        defaultMessage: 'Your changes will be lost.',
    }),
    stay: defineMessage({ id: 'panneau.forms.stay', defaultMessage: 'Stay' }),
    leave: defineMessage({ id: 'panneau.forms.leave', defaultMessage: 'Leave' }),
    rule: {
        required: defineMessage({
            id: 'panneau.forms.rule.required',
            defaultMessage: 'This field is required.',
        }),
        min: defineMessage<{ value: number }>({
            id: 'panneau.forms.rule.min',
            defaultMessage: 'This value must be at least {value, number}.',
        }),
        max: defineMessage<{ value: number }>({
            id: 'panneau.forms.rule.max',
            defaultMessage: 'This value must be at most {value, number}.',
        }),
        minLength: defineMessage<{ value: number }>({
            id: 'panneau.forms.rule.minLength',
            defaultMessage:
                '{value, plural, one {At least # character.} other {At least # characters.}}',
        }),
        maxLength: defineMessage<{ value: number }>({
            id: 'panneau.forms.rule.maxLength',
            defaultMessage:
                '{value, plural, one {At most # character.} other {At most # characters.}}',
        }),
        minItems: defineMessage<{ value: number }>({
            id: 'panneau.forms.rule.minItems',
            defaultMessage: '{value, plural, one {At least # item.} other {At least # items.}}',
        }),
        maxItems: defineMessage<{ value: number }>({
            id: 'panneau.forms.rule.maxItems',
            defaultMessage: '{value, plural, one {At most # item.} other {At most # items.}}',
        }),
        pattern: defineMessage({
            id: 'panneau.forms.rule.pattern',
            defaultMessage: 'This value has an invalid format.',
        }),
        email: defineMessage({
            id: 'panneau.forms.rule.email',
            defaultMessage: 'This value must be an email address.',
        }),
        url: defineMessage({
            id: 'panneau.forms.rule.url',
            defaultMessage: 'This value must be a URL.',
        }),
        json: defineMessage({
            id: 'panneau.forms.rule.json',
            defaultMessage: 'This value must be valid JSON: an object or an array.',
        }),
        tel: defineMessage({
            id: 'panneau.forms.rule.tel',
            defaultMessage: 'This value must be a complete phone number.',
        }),
        postalCode: defineMessage({
            id: 'panneau.forms.rule.postalCode',
            defaultMessage: 'This value must be a postal code of its country.',
        }),
        daterangeStart: defineMessage({
            id: 'panneau.forms.rule.daterangeStart',
            defaultMessage: 'Give the start of this range.',
        }),
        daterangeEnd: defineMessage({
            id: 'panneau.forms.rule.daterangeEnd',
            defaultMessage: 'Give the end of this range.',
        }),
        daterangeOrder: defineMessage({
            id: 'panneau.forms.rule.daterangeOrder',
            defaultMessage: 'The end can’t be before the start.',
        }),
        money: defineMessage({
            id: 'panneau.forms.rule.money',
            defaultMessage: 'This value must be an amount in one of the allowed currencies.',
        }),
        minAmount: defineMessage<{ value: string }>({
            id: 'panneau.forms.rule.minAmount',
            defaultMessage: 'This amount must be at least {value}.',
        }),
        maxAmount: defineMessage<{ value: string }>({
            id: 'panneau.forms.rule.maxAmount',
            defaultMessage: 'This amount must be at most {value}.',
        }),
        in: defineMessage({
            id: 'panneau.forms.rule.in',
            defaultMessage: 'This value is not one of the choices.',
        }),
        accept: defineMessage({
            id: 'panneau.forms.rule.accept',
            defaultMessage: 'This file type is not accepted.',
        }),
        maxSize: defineMessage({
            id: 'panneau.forms.rule.maxSize',
            defaultMessage: 'This file is too large.',
        }),
        before: defineMessage({
            id: 'panneau.forms.rule.before',
            defaultMessage: 'This date is too late.',
        }),
        after: defineMessage({
            id: 'panneau.forms.rule.after',
            defaultMessage: 'This date is too early.',
        }),
        crop: defineMessage({
            id: 'panneau.forms.rule.crop',
            defaultMessage: 'Crop the image for this use.',
        }),
        cropRatios: defineMessage<{ ratios: string }>({
            id: 'panneau.forms.rule.cropRatios',
            defaultMessage: 'Crop the image to {ratios}.',
        }),
        providers: defineMessage<{ providers: string }>({
            id: 'panneau.forms.rule.providers',
            defaultMessage: 'This embed must come from {providers}.',
        }),
        invalid: defineMessage({
            id: 'panneau.forms.rule.invalid',
            defaultMessage: 'This value is invalid.',
        }),
    },
    publication: {
        title: defineMessage({
            id: 'panneau.forms.publication.title',
            defaultMessage: 'Publication',
        }),
        published: defineMessage({
            id: 'panneau.forms.publication.published',
            defaultMessage: 'Published',
        }),
        scheduled: defineMessage({
            id: 'panneau.forms.publication.scheduled',
            defaultMessage: 'Scheduled',
        }),
        unpublished: defineMessage({
            id: 'panneau.forms.publication.unpublished',
            defaultMessage: 'Not published',
        }),
        publishedOn: defineMessage<{ date: string }>({
            id: 'panneau.forms.publication.publishedOn',
            defaultMessage: 'Published on {date}',
        }),
        scheduledFor: defineMessage<{ date: string }>({
            id: 'panneau.forms.publication.scheduledFor',
            defaultMessage: 'Will be published on {date}',
        }),
        publish: defineMessage({
            id: 'panneau.forms.publication.publish',
            defaultMessage: 'Publish',
        }),
        unpublish: defineMessage({
            id: 'panneau.forms.publication.unpublish',
            defaultMessage: 'Unpublish',
        }),
        unsaved: defineMessage({
            id: 'panneau.forms.publication.unsaved',
            defaultMessage: 'Unsaved changes',
        }),
    },
};
