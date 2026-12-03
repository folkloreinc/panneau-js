import {
    type ReactNode,
    type RefObject,
    Suspense,
    lazy,
    useEffect,
    useEffectEvent,
    useRef,
    useState,
} from 'react';

import {
    type Form,
    type FormStatus,
    type SubmitResult,
    getEntries,
    resolveFields,
    selectVisible,
    useFormSelector,
    usePanneau,
    usePlugins,
} from '@panneau/core';
import { getLayoutFieldNames, getProblem, useLeaveGuard } from '@panneau/core/internal';
import {
    type ContentLocale,
    type FieldCheckSource,
    type FieldEntry,
    FieldsProvider,
    type RelationSource,
    type UploadSource,
    useFieldsContext,
} from '@panneau/fields';
import { ContentLocaleContext, type RevealRegistry } from '@panneau/fields/internal';
import type { Field, LayoutNode } from '@panneau/protocol';
import { getPathSteps } from '@panneau/protocol/runtime';
import {
    Alert,
    Aside,
    AsideLayout,
    Button,
    usePanneauIntl,
    useShortcut,
    useToast,
    useToastOffset,
} from '@panneau/ui';
import { prefersReducedMotion, usePreference } from '@panneau/ui/internal';

import { ConflictDialog, type ConflictDialogProps } from './ConflictDialog';
import { FormErrorSummary } from './ErrorSummary';
import styles from './Form.module.css';
import { FormBinding } from './FormBinding';
import { FormSkeleton } from './FormSkeleton';
import { hasLocalizedFields } from './contentLocale';
import { FormContext } from './context';
import { cx } from './cx';
import {
    ErrorBadge,
    FieldFlow,
    LayoutNodes,
    PublicationSidebarSummary,
    SidebarNode,
    sidebarSummary,
} from './layout/Layout';
import { messages } from './messages';
import { SaveContext, SaveControls, type SaveState, SummaryContext } from './panels/SaveControls';
import { type FormPanelComponent, PanelsContext, builtInPanels } from './panels/panels';
import { ErrorSectionsContext, RevealContext, createRevealRegistry } from './reveal';
import { SAVE_KEYS } from './saveKeys';
import { useBeforeUnloadGuard, useLeaveConfirmation } from './unsaved';

// The language switch loads with the first form that has localized fields in several locales: the
// first page of an app doesn't need it
const ContentLocaleSwitch = lazy(async () => ({
    default: (await import('./ContentLocaleSwitch')).ContentLocaleSwitch,
}));

// Defaults shared by every render: the React Compiler doesn't memoize what is computed from an
// array made before a hook, and every render of the form would render all of its fields.
const NO_LAYOUT: readonly LayoutNode[] = [];
const NO_LOCALES: readonly string[] = [];
const NO_VALUES: Record<string, unknown> = Object.freeze({});

/** The conflict dialog, which follows the form's values while it is open only. */
function FormConflictDialog({
    form,
    isOpen,
    ...props
}: Omit<ConflictDialogProps, 'values'> & { form: Form }) {
    const values = useFormSelector(form, (state) => (isOpen ? state.values : NO_VALUES));
    return <ConflictDialog isOpen={isOpen} values={values} {...props} />;
}

declare module '@panneau/core' {
    interface PluginKinds {
        /**
         * Field components, by field type (`text`, `page-slug`). They replace the built-in field of
         * the same type. Declared by `@panneau/forms` and `@panneau/lists`, which render them:
         * `@panneau/fields` doesn't depend on `@panneau/core`.
         */
        fields: FieldEntry;
    }
}

export interface FormViewProps {
    /** The form state, from `useForm()` or `createForm()` of `@panneau/core`. */
    form: Form;
    /** The fields of the form. */
    fields: readonly Field[];
    /** The layout tree. Fields that no node references are added at the end. */
    layout?: readonly LayoutNode[];
    /** Locales of localized fields. Defaults to the definition's, from `PanneauProvider`. */
    locales?: readonly string[];
    /**
     * One language switch above the fields, which sets the language of every localized field at
     * once (`form.languageSwitch` of a resource, decision 0108). It shows when the form has
     * localized fields and more than one locale. Defaults to false: each localized field has its
     * own switch only.
     */
    languageSwitch?: boolean;
    /** Where relation fields search. Defaults to the one of a parent `FieldsProvider`. */
    relationSource?: RelationSource | null;
    /**
     * Where fields that take files upload them directly to storage. Defaults to the one of a
     * parent `FieldsProvider`. Without one, values hold the files themselves.
     */
    uploadSource?: UploadSource | null;
    /**
     * Where fields with `check` check their value, such as a slug's availability:
     * `createFieldCheckSource(adapter, resource, id)`. Defaults to the one of a parent
     * `FieldsProvider`.
     */
    checkSource?: FieldCheckSource | null;
    /**
     * Field entries by type, over those of a parent `FieldsProvider`, of the plugins and the
     * built-in ones, in this order (decision 0097).
     */
    components?: Readonly<Record<string, FieldEntry>>;
    /**
     * Panels of the sidebar, by name, over the built-in ones and those of plugins: the app gives
     * its own (decision 0075).
     */
    panels?: Readonly<Record<string, FormPanelComponent>>;
    /** Label of the submit button. Defaults to "Save". `null` hides the button. */
    submitLabel?: ReactNode;
    /** Other buttons, next to the submit button. */
    actions?: ReactNode;
    /** Called after a successful submit, with what `onSubmit` returned. */
    onSubmitted?: (result: unknown) => void;
    /**
     * Called when the form gets unsaved changes, and when it no longer has any (saved, discarded,
     * or the form is gone), such as to mark the title of the page.
     */
    onDirtyChange?: (dirty: boolean) => void;
    /**
     * Called by "Load the current version" in the conflict dialog when the backend didn't send the
     * current item: fetch it, and `form.reset()` with it.
     */
    onReload?: () => void;
    /**
     * Asks for confirmation before the page is left with unsaved changes: closed or reloaded, or,
     * under a `LeaveGuardsProvider`, left through the app's router. Defaults to true.
     */
    guardUnsavedChanges?: boolean;
    /**
     * Shows "Saved" in a toast after a successful submit, when the form has no footer to say it
     * (no submit button and no `actions`). Defaults to true. A form with a footer says "Saved" in
     * it, next to its button, where "Unsaved changes" was: the page already shows it (decision
     * 0062).
     */
    showSavedToast?: boolean;
    /**
     * The item was saved just before the form started over from it (a new `key` after a save):
     * the footer says "Saved" until the values change.
     */
    saved?: boolean;
    /**
     * The values load, such as the item to edit: the form draws a skeleton of its layout and
     * fields instead (decision 0034).
     */
    isLoading?: boolean;
    id?: string;
    'aria-label'?: string;
    className?: string;
    layoutClassName?: string;
    sidebarClassName?: string;
    /**
     * The key under which the browser remembers the collapsed panels of the sidebar
     * (`panneau:<key>-panel-<label>`), such as `form-articles`. Without one, they last as long as
     * the form.
     */
    sidebarStorageKey?: string;
    footerClassName?: string;
    summaryClassName?: string;
}

const FOCUSABLE =
    'input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** The element of the field at a path, or of the closest field that holds it. */
function findFieldElement(root: HTMLElement, path: string): HTMLElement | null {
    let current = path;
    while (current !== '') {
        const element = root.querySelector<HTMLElement>(
            `[data-panneau-path="${CSS.escape(current)}"]`,
        );
        if (element !== null) {
            return element;
        }
        current = current.includes('.') ? current.slice(0, current.lastIndexOf('.')) : '';
    }
    return null;
}

/**
 * Error paths in the order of their fields: the order of the layout for top-level fields, then
 * the order of the paths inside them: locales in their order, at any depth (`title.fr` before
 * `title.en`, `blocks.0.caption.fr` before `blocks.0.caption.en`), and items by number
 * (`blocks.2.body` before `blocks.10.body`).
 */
function orderErrors(
    names: readonly string[],
    errors: Record<string, string[]>,
    locales: readonly string[] = [],
    fields: readonly Field[] = [],
): Record<string, string[]> {
    const rank = (path: string) => {
        const index = names.indexOf(path.split('.')[0] ?? '');
        return index === -1 ? names.length : index;
    };
    const localeRank = (locale: string) => {
        const index = locales.indexOf(locale);
        return index === -1 ? locales.length : index;
    };
    // One step per segment. A path that names no field keeps the locale as its second segment
    const steps = new Map(
        Object.keys(errors).map((path) => [path, getPathSteps(fields, path, { locales })]),
    );
    const isLocale = (path: string, index: number) => {
        const found = steps.get(path);
        return found === null ? index === 1 : found?.[index]?.kind === 'locale';
    };
    const compare = (a: string, b: string) => {
        const [left, right] = [a.split('.'), b.split('.')];
        const index = left.findIndex((segment, at) => segment !== right[at]);
        const [one, other] = [left[index], right[index]];
        if (one === undefined || other === undefined) {
            return left.length - right.length;
        }
        return (
            (isLocale(a, index) && isLocale(b, index) ? localeRank(one) - localeRank(other) : 0) ||
            one.localeCompare(other, undefined, { numeric: true })
        );
    };
    return Object.fromEntries(
        Object.entries(errors).sort(([a], [b]) => rank(a) - rank(b) || compare(a, b)),
    );
}

/** Whether a node is a field that the layout as given doesn't place. */
function isUnplacedField(node: LayoutNode | undefined, placed: ReadonlySet<string>): boolean {
    return node?.type === 'field' && node.name !== undefined && !placed.has(node.name);
}

/**
 * Scrolls to the field of a path in a form, and focuses it. It waits for the tab, section or
 * locale of the field to open: a few frames at most.
 */
function showField(root: RefObject<HTMLElement | null>, path: string, frames: number): void {
    const element = root.current !== null ? findFieldElement(root.current, path) : null;
    if (element === null) {
        return;
    }
    if (element.closest('[hidden]') !== null && frames > 0) {
        requestAnimationFrame(() => showField(root, path, frames - 1));
        return;
    }
    element.scrollIntoView?.({
        block: 'center',
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
    const target =
        element.querySelector<HTMLElement>('[aria-invalid="true"]') ??
        element.querySelector<HTMLElement>(FOCUSABLE);
    target?.focus({ preventScroll: true });
}

/**
 * The fields and the layout of a form, resolved in its mode (the required mark of a password
 * required on create shows on create only), the nodes of its main column, its visible sidebars,
 * and the names of its fields in order.
 *
 * A hook of its own for the React Compiler: it takes what a hook returns as frozen. Computed in
 * `FormView`, the handlers that read it (submit, conflict) made the compiler compute it again on
 * every render of the form, which then rendered all of its fields again.
 */
/**
 * The fields that a `publication` panel of the layout sets with its button, which it doesn't need
 * to show: `published`, or the status (its `published` and `status` props). They count as placed,
 * and aren't appended to the form, so that a panel without them has no checkbox next to its
 * button. Their values are still submitted. A panel that lists them shows them.
 */
function publicationNames(layout: readonly LayoutNode[]): Set<string> {
    const names = new Set<string>();
    for (const node of layout) {
        if (node.type === 'sidebar' && node.panel === 'publication') {
            const { published, status } = node.props ?? {};
            names.add(typeof published === 'string' ? published : 'published');
            names.add(typeof status === 'string' ? status : 'status');
        }
    }
    return names;
}

function useFormLayout(form: Form, fields: readonly Field[], layout: readonly LayoutNode[]) {
    // Which sidebars are visible, in order, as a string (`10`): it only changes when one shows or
    // hides
    const sidebarsShown = useFormSelector(form, (state) =>
        layout
            .filter((node) => node.type === 'sidebar')
            .map((node) => (selectVisible(state, node) ? '1' : '0'))
            .join(''),
    );
    const resolved = resolveFields(fields, layout, { mode: form.mode });
    // The fields that the layout doesn't place come last: they flow in columns. Those that a
    // publication panel sets need no place.
    const placed = new Set(getLayoutFieldNames(layout));
    const published = publicationNames(layout);
    const main = resolved.layout.filter(
        (node) =>
            node.type !== 'sidebar' &&
            !(isUnplacedField(node, placed) && published.has(node.name ?? '')),
    );
    let split = main.length;
    while (split > 0 && isUnplacedField(main[split - 1], placed)) {
        split -= 1;
    }
    // Sidebars are never pruned: those of the resolved layout are those of the layout, in order
    const sidebar = resolved.layout
        .filter((node) => node.type === 'sidebar')
        .filter((_, index) => sidebarsShown[index] === '1');
    return {
        resolved,
        laidOut: main.slice(0, split),
        flow: main.slice(split),
        sidebar,
        order: [
            ...getLayoutFieldNames(main),
            ...getLayoutFieldNames(sidebar.flatMap((node) => node.children ?? [])),
        ],
    };
}

/**
 * The height of the footer, on the form as `--_panneau-form-footer-height`: a page that fixes the
 * footer to the bottom of the screen (the app, on a phone) keeps that room under the form.
 */
function useFooterHeight(
    root: RefObject<HTMLFormElement | null>,
    footer: RefObject<HTMLDivElement | null>,
    isShown: boolean,
): void {
    useEffect(() => {
        const form = root.current;
        const element = footer.current;
        if (!isShown || form === null || element === null) {
            return undefined;
        }
        const measure = () =>
            form.style.setProperty('--_panneau-form-footer-height', `${element.offsetHeight}px`);
        measure();
        const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
        observer?.observe(element);
        return () => {
            observer?.disconnect();
            form.style.removeProperty('--_panneau-form-footer-height');
        };
    }, [root, footer, isShown]);
}

/**
 * The ref of a form's element, and `goTo()`, which opens the tab, section or locale of a path,
 * then scrolls to its field and focuses it.
 *
 * A hook of its own for the React Compiler: in `FormView`, the ref, which `goTo()` reads, made one
 * scope of everything from the ref to the markup, hooks included, and the compiler memoized
 * nothing. Every render of the form then rendered all of its fields.
 */
function useGoToField(registry: RevealRegistry) {
    const root = useRef<HTMLFormElement>(null);
    const goTo = (path: string) => {
        registry.reveal(path);
        requestAnimationFrame(() => showField(root, path, 3));
    };
    return { root, goTo };
}

/**
 * Lets the form of `root` take ⌘ S and ⌘ Enter (Ctrl elsewhere) while it is shown, through the
 * registry of shortcuts (decision 0112), with the form as its scope: the form that holds the
 * focus, otherwise the last form shown in the dialog of the focus, or of the page outside of every
 * dialog. The parameters of an action take the keys while their dialog is open, not the page under
 * it, and the dialog a field opens (a media picker) saves nothing. ⌘ S never opens the browser's
 * "Save page" while a form is shown.
 */
function useSaveShortcut(root: RefObject<HTMLFormElement | null>, isShown: boolean): void {
    const intl = usePanneauIntl();
    useShortcut({
        id: 'panneau.forms.save',
        keys: SAVE_KEYS,
        label: intl.formatMessage(messages.save),
        group: intl.formatMessage(messages.shortcutsGroup),
        scope: root,
        enabled: isShown,
        // Rich text editors prevent the default of every Enter: ⌘ Enter still saves from them
        whenHandled: true,
        perform: () => root.current?.requestSubmit(),
    });
}

/**
 * The language of the content of a form with a language switch, which every localized field in it
 * shows: the user's last choice, remembered by the browser for every form with the switch
 * (`panneau:content-locale`), or the first locale. `null` without a switch: not asked for
 * (`languageSwitch`), a single locale, or no localized field. Each field then keeps its own
 * language, and nothing is read from the browser.
 */
function useContentLocaleState(
    locales: readonly string[],
    isAsked: boolean,
    hasSwitch: boolean,
): ContentLocale | null {
    const [stored, store] = usePreference(isAsked ? 'content-locale' : null, locales);
    const [changes, setChanges] = useState(0);
    const locale = stored !== null && locales.includes(stored) ? stored : locales[0];
    if (!isAsked || !hasSwitch || locale === undefined) {
        return null;
    }
    return {
        locale,
        changes,
        setLocale: (next) => {
            store(next);
            // A field switched on its own follows the form again, even to the same locale
            setChanges((count) => count + 1);
        },
    };
}

/** Whether a form has something to save. */
function canSaveState(mode: Form['mode'], dirty: boolean, status: FormStatus): boolean {
    return mode === 'create' || dirty || status === 'error';
}

/** Calls `onDirtyChange` when `dirty` changes, and with `false` when the form is gone. */
function useDirtyChange(dirty: boolean, onDirtyChange: ((dirty: boolean) => void) | undefined) {
    const report = useEffectEvent((value: boolean) => onDirtyChange?.(value));
    useEffect(() => {
        if (!dirty) {
            return undefined;
        }
        report(true);
        return () => report(false);
    }, [dirty]);
}

/**
 * Renders a form: its fields in their layout, bound to the form state of `@panneau/core`, with
 * an error summary, a scroll to the first error, error counts on tabs and sections, a guard for
 * unsaved changes and the dialog of version conflicts. Saving is the job of the form's
 * `onSubmit`.
 *
 * ⌘ S and ⌘ Enter (Ctrl elsewhere) save it from anywhere on the page, or from the dialog it is in.
 * An update without changes has nothing to save: its Save button is disabled, and submitting it
 * sends nothing. After a failed save, every collapsed section that holds an error opens, and the
 * first error is focused.
 */
export function FormView({
    form,
    fields,
    layout = NO_LAYOUT,
    locales,
    languageSwitch = false,
    relationSource,
    uploadSource,
    checkSource,
    components,
    panels,
    submitLabel,
    actions,
    onSubmitted,
    onDirtyChange,
    onReload,
    guardUnsavedChanges = true,
    showSavedToast = true,
    saved = false,
    isLoading = false,
    id,
    'aria-label': ariaLabel,
    className,
    layoutClassName,
    sidebarClassName,
    sidebarStorageKey,
    footerClassName,
    summaryClassName,
}: FormViewProps) {
    const intl = usePanneauIntl();
    const toasts = useToast();
    const { definition } = usePanneau();
    const plugins = usePlugins();
    const { components: providedComponents } = useFieldsContext();
    // Slices of the form state, so that a keystroke doesn't render the whole form again: fields
    // subscribe to their own (`FormBinding`)
    const dirty = useFormSelector(form, (state) => state.dirty);
    const status = useFormSelector(form, (state) => state.status);
    // A field is sending a file before it sets its value (`form.hold()`)
    const held = useFormSelector(form, (state) => state.held.length > 0);
    // The errors after a failed submit, for the summary: the form doesn't follow them otherwise
    const summaryErrors = useFormSelector(form, (state) =>
        state.status === 'invalid' && state.submitCount > 0 ? state.errors : null,
    );
    const submitError = useFormSelector(form, (state) => state.error);
    const conflict = useFormSelector(form, (state) => state.conflict);
    // A newer version arrived while the form had unsaved changes
    const hasNewer = useFormSelector(form, (state) => state.newer !== null);
    const [registry] = useState(createRevealRegistry);
    const { root, goTo } = useGoToField(registry);
    const [errorSections] = useState(createRevealRegistry);
    const [resolving, setResolving] = useState(false);
    const footer = useRef<HTMLDivElement>(null);
    const hasFooter = submitLabel !== null || actions !== undefined;
    // Toasts rise above the footer, which sticks to the bottom of the page.
    useToastOffset(footer, hasFooter && !isLoading);
    useFooterHeight(root, footer, hasFooter && !isLoading);
    // "Saved" in the footer, from the last submit or from before the form started over, until the
    // values change.
    const [savedShown, setSavedShown] = useState(saved);
    if (savedShown && dirty) {
        setSavedShown(false);
    }
    useDirtyChange(dirty, onDirtyChange);
    useSaveShortcut(root, !isLoading);
    // An update without changes has nothing to save, unless its last save failed: it can be tried
    // again. A form with a newer version has changes.
    const canSave = canSaveState(form.mode, dirty, status);
    // A file being sent would be lost too: the page is guarded until the field has its value.
    const guarded = guardUnsavedChanges && (dirty || held);
    useBeforeUnloadGuard(guarded);
    // Leaving through the app's router asks first, in a dialog
    const leave = useLeaveConfirmation(guarded);
    useLeaveGuard(guarded, leave.confirmLeave);

    const formLocales = locales ?? definition?.locales ?? NO_LOCALES;
    const {
        resolved,
        laidOut,
        flow,
        sidebar,
        order: mainFirst,
    } = useFormLayout(form, fields, layout);
    // Before the form on a narrow screen, the sidebar is a disclosure, collapsed until the user
    // opens it, or until it must show a field (an error, a link of the summary). Its fields then
    // come first in the order of errors, as on the screen (#501).
    const sidebarNames = getLayoutFieldNames(sidebar.flatMap((node) => node.children ?? []));
    const [sidebarBefore, setSidebarBefore] = useState(false);
    const [sidebarExpanded, setSidebarExpanded] = useState(false);
    useEffect(() => {
        const open = (path: string) => {
            const name = path.split('.')[0];
            if (name !== undefined && sidebarNames.includes(name)) {
                setSidebarExpanded(true);
            }
        };
        const removeRevealer = registry.add(open);
        const removeOpener = errorSections.add(open);
        return () => {
            removeRevealer();
            removeOpener();
        };
    }, [registry, errorSections, sidebarNames]);
    const order = sidebarBefore
        ? [...sidebarNames, ...mainFirst.filter((name) => !sidebarNames.includes(name))]
        : mainFirst;
    const contentLocale = useContentLocaleState(
        formLocales,
        languageSwitch,
        languageSwitch && formLocales.length > 1 && hasLocalizedFields(resolved.fields),
    );
    const panelEntries = getEntries(plugins, 'panels', {
        builtIn: builtInPanels,
        overrides: panels,
    });
    // Beside the form, the `save` and `errors` panels take the place of the footer and of the
    // summary at the top (decision 0075)
    const hasPanel = (name: string) => sidebar.some((node) => node.panel === name);
    // The bar of the closed sidebar shows the state of the item, when a panel shows it (#543)
    const publicationNode = panelEntries.has('publication')
        ? sidebar.find((node) => node.panel === 'publication')
        : undefined;
    // The plugins' entries, under those of a parent `FieldsProvider` and of the form: one order
    // inside and outside forms (#556). `DefinitionField` falls back to the built-in ones.
    const entries: Record<string, FieldEntry> = Object.fromEntries(
        getEntries(plugins, 'fields', {
            overrides: { ...providedComponents, ...components },
        }),
    );

    const handle = (result: SubmitResult | null) => {
        if (result === null) {
            return;
        }
        if (result.status === 'invalid') {
            // Every collapsed section with an error opens: what is left to fix shows while
            // scrolling down
            Object.keys(result.errors).forEach((path) => errorSections.reveal(path));
            const first = Object.keys(
                orderErrors(order, result.errors, formLocales, resolved.fields),
            )[0];
            if (first !== undefined) {
                goTo(first);
            }
        } else if (result.status === 'submitted') {
            setSavedShown(true);
            if (showSavedToast && !hasFooter) {
                toasts.show(
                    { title: intl.formatMessage(messages.saved), tone: 'success' },
                    { key: 'panneau-form-saved' },
                );
            }
            onSubmitted?.(result.result);
        }
        // An error shows in the page: its alert, and the footer next to the button.
    };

    const resolve = async (choice: 'reload' | 'overwrite') => {
        if (choice === 'reload' && conflict?.current === null && onReload !== undefined) {
            onReload();
            return;
        }
        setResolving(true);
        await form
            .resolveConflict(choice)
            .then(handle)
            .finally(() => setResolving(false));
    };

    const problem = status === 'error' ? getProblem(submitError) : null;
    const errorDetail =
        problem?.detail ??
        (problem === null && submitError instanceof Error ? submitError.message : undefined);
    const showSummary = summaryErrors !== null;
    const orderedErrors =
        summaryErrors !== null
            ? orderErrors(order, summaryErrors, formLocales, resolved.fields)
            : {};
    const save: SaveState = {
        status:
            status === 'error'
                ? 'error'
                : held
                  ? 'sending'
                  : dirty
                    ? 'unsaved'
                    : savedShown && status !== 'submitting'
                      ? 'saved'
                      : null,
        isSubmitting: status === 'submitting',
        canSave,
        actions,
        submitLabel: submitLabel === undefined ? intl.formatMessage(messages.save) : submitLabel,
    };

    if (isLoading) {
        return (
            <FormSkeleton
                main={laidOut}
                flow={flow}
                sidebar={resolved.layout.filter((node) => node.type === 'sidebar')}
                fields={resolved.fieldsByName}
                footer={hasFooter}
                className={className}
                layoutClassName={layoutClassName}
                sidebarClassName={sidebarClassName}
                footerClassName={footerClassName}
            />
        );
    }

    return (
        <FormContext value={form}>
            <PanelsContext value={panelEntries}>
                <SaveContext value={save}>
                    <SummaryContext
                        value={{ errors: orderedErrors, fields: resolved.fields, onSelect: goTo }}
                    >
                        <RevealContext value={registry}>
                            <ErrorSectionsContext value={errorSections}>
                                <ContentLocaleContext value={contentLocale}>
                                    <FieldsProvider
                                        components={entries}
                                        locales={formLocales}
                                        {...(relationSource !== undefined
                                            ? { relationSource }
                                            : {})}
                                        {...(uploadSource !== undefined ? { uploadSource } : {})}
                                        {...(checkSource !== undefined ? { checkSource } : {})}
                                        binding={FormBinding}
                                    >
                                        <form
                                            ref={root}
                                            id={id}
                                            aria-label={ariaLabel}
                                            noValidate
                                            className={cx(styles.form, className)}
                                            onSubmit={(event) => {
                                                event.preventDefault();
                                                // Enter in a field, or a shortcut, with nothing to
                                                // save: no request. Read from the form now: a submit
                                                // button can set values first (Publish), before this
                                                // render knows them.
                                                const latest = form.getState();
                                                if (
                                                    canSaveState(
                                                        form.mode,
                                                        latest.dirty,
                                                        latest.status,
                                                    )
                                                ) {
                                                    void form.submit().then(handle);
                                                }
                                            }}
                                        >
                                            {showSummary ? (
                                                <FormErrorSummary
                                                    errors={orderedErrors}
                                                    fields={resolved.fields}
                                                    onSelect={goTo}
                                                    className={cx(
                                                        summaryClassName ?? styles.summary,
                                                        hasPanel('errors') &&
                                                            styles.besideAsideHidden,
                                                    )}
                                                />
                                            ) : null}
                                            {status === 'error' ? (
                                                <Alert
                                                    tone="danger"
                                                    role="alert"
                                                    title={intl.formatMessage(messages.saveFailed)}
                                                    actions={
                                                        <Button size="sm" type="submit">
                                                            {intl.formatMessage(messages.retry)}
                                                        </Button>
                                                    }
                                                >
                                                    {errorDetail}
                                                </Alert>
                                            ) : null}
                                            {hasNewer ? (
                                                <Alert
                                                    tone="warning"
                                                    role="status"
                                                    title={intl.formatMessage(messages.newerTitle)}
                                                    actions={
                                                        <Button
                                                            size="sm"
                                                            onPress={() => form.reviewNewer()}
                                                        >
                                                            {intl.formatMessage(
                                                                messages.reviewNewer,
                                                            )}
                                                        </Button>
                                                    }
                                                >
                                                    {intl.formatMessage(messages.newerMessage)}
                                                </Alert>
                                            ) : null}
                                            {contentLocale !== null ? (
                                                <Suspense fallback={null}>
                                                    <ContentLocaleSwitch
                                                        form={form}
                                                        fields={resolved.fields}
                                                        locales={formLocales}
                                                        locale={contentLocale.locale}
                                                        onChange={contentLocale.setLocale}
                                                    />
                                                </Suspense>
                                            ) : null}
                                            <AsideLayout
                                                className={layoutClassName}
                                                mainClassName={styles.stack}
                                                narrow="before"
                                                onBeforeChange={setSidebarBefore}
                                                aside={
                                                    sidebar.length > 0 ? (
                                                        <Aside
                                                            label={intl.formatMessage(
                                                                messages.sidebar,
                                                            )}
                                                            className={sidebarClassName}
                                                            summary={
                                                                publicationNode !== undefined ? (
                                                                    <PublicationSidebarSummary
                                                                        node={publicationNode}
                                                                        nodes={sidebar}
                                                                        form={form}
                                                                        fields={
                                                                            resolved.fieldsByName
                                                                        }
                                                                    />
                                                                ) : (
                                                                    sidebarSummary(
                                                                        sidebar,
                                                                        resolved.fieldsByName,
                                                                    )
                                                                )
                                                            }
                                                            summaryEnd={
                                                                <ErrorBadge
                                                                    form={form}
                                                                    names={sidebarNames}
                                                                />
                                                            }
                                                            isExpanded={sidebarExpanded}
                                                            onExpandedChange={setSidebarExpanded}
                                                        >
                                                            {sidebar.map((node, index) => (
                                                                <SidebarNode
                                                                    key={index}
                                                                    node={node}
                                                                    fields={resolved.fieldsByName}
                                                                    storageKey={sidebarStorageKey}
                                                                />
                                                            ))}
                                                        </Aside>
                                                    ) : null
                                                }
                                            >
                                                <LayoutNodes
                                                    nodes={laidOut}
                                                    fields={resolved.fieldsByName}
                                                />
                                                {flow.length > 0 ? (
                                                    <FieldFlow
                                                        nodes={flow}
                                                        fields={resolved.fieldsByName}
                                                    />
                                                ) : null}
                                            </AsideLayout>
                                            {hasFooter ? (
                                                <div
                                                    ref={footer}
                                                    className={cx(
                                                        styles.footer,
                                                        hasPanel('save') &&
                                                            styles.besideAsideHidden,
                                                        footerClassName,
                                                    )}
                                                >
                                                    <SaveControls {...save} />
                                                </div>
                                            ) : null}
                                        </form>
                                        <FormConflictDialog
                                            form={form}
                                            isOpen={status === 'conflict' || resolving}
                                            fields={resolved.fields}
                                            current={conflict?.current ?? null}
                                            isPending={resolving}
                                            onReload={() => void resolve('reload')}
                                            onOverwrite={() => void resolve('overwrite')}
                                        />
                                        {leave.dialog}
                                    </FieldsProvider>
                                </ContentLocaleContext>
                            </ErrorSectionsContext>
                        </RevealContext>
                    </SummaryContext>
                </SaveContext>
            </PanelsContext>
        </FormContext>
    );
}
