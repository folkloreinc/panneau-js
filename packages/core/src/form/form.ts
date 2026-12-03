import type { Condition, Field, Item, RuleFailure } from '@panneau/protocol';
import { checkValues, getNestedShape, getValue } from '@panneau/protocol/runtime';

import type { FormMode } from '../definition/form';
import { type Values, isEqual, isPathWithin, setValue } from '../values';
import { getItemValues, getProblem, isItem } from './problem';
import { selectErrorCount, selectErrors, selectValue, selectVisible } from './selectors';
import { type FormStore, createLocalStore } from './store';

/**
 * - `idle`: nothing submitted yet, or after a reset;
 * - `submitting`: waiting for the work that holds the form (`hold()`), then for `onSubmit`;
 * - `submitted`: the last submit succeeded;
 * - `invalid`: client validation or the server (`422`) found errors;
 * - `conflict`: the item changed since the form's version (`412`), see `resolveConflict()`;
 * - `error`: the last submit failed for another reason (network, `403`, `500`…), see `error`.
 */
export type FormStatus = 'idle' | 'submitting' | 'submitted' | 'invalid' | 'conflict' | 'error';

export interface FormConflict {
    /** The current version of the item, when the backend sent it. */
    current: Item | null;
}

/** A snapshot of a form. A new object is created on every change. */
export interface FormState {
    values: Values;
    /** The values the form started from, or was last saved with. `dirty` compares to them. */
    initialValues: Values;
    /** The version of the item the values were edited from, sent with the submit. */
    version: string | null;
    /** Whether the values differ from the initial values. */
    dirty: boolean;
    /**
     * Errors shown, by dot path (`title.fr`): client errors of touched fields (all of them after a
     * submit), then server errors. A server error goes away when its value changes.
     */
    errors: Record<string, string[]>;
    /** Paths of the fields that lost focus at least once. */
    touched: ReadonlySet<string>;
    status: FormStatus;
    /** With the `conflict` status: what the backend says is current. */
    conflict: FormConflict | null;
    /**
     * A newer version of the item than the form's, received by `refresh()` while the form had
     * unsaved changes: the form kept them. `reviewNewer()` opens the conflict flow on it.
     */
    newer: Item | null;
    /** With the `error` status: what `onSubmit` threw. */
    error: unknown;
    submitCount: number;
    /**
     * The keys of the work that holds the form (`hold()`), such as a file being sent by a field,
     * once per hold. Empty when nothing holds it.
     */
    held: readonly string[];
}

export interface SubmitContext {
    mode: FormMode;
    /** The version to send as `If-Match`. */
    version: string | null;
    /** The top-level values that differ from the initial values, for partial updates. */
    changes: Values;
}

export type SubmitResult =
    | { status: 'submitted'; result: unknown }
    | { status: 'invalid'; errors: Record<string, string[]> }
    | { status: 'conflict'; current: Item | null }
    | { status: 'error'; error: unknown }
    /** A `reset()` came while the submit waited for the work that holds the form. */
    | { status: 'cancelled' };

export interface FormOptions {
    /** The fields of the form, as resolved by `resolveForm()`. */
    fields: Field[];
    /** Initial values. In `create` mode, fields without a value get their `default`. */
    values?: Values;
    /** The version of the item the values come from. */
    version?: string | null;
    /** Defaults to `update` when a version is given, `create` otherwise. */
    mode?: FormMode;
    /** Locales a `required` localized field must be filled in (all of them, usually). */
    locales?: string[];
    /** Where the values live. Defaults to a local store. */
    store?: FormStore;
    /**
     * Message of a failed rule. Defaults to the rule's own `message`, or else its name
     * (`required`): `@panneau/core` has no UI text. `useFormatRuleFailure()` of `@panneau/fields`
     * translates them, and `Form` of `@panneau/forms` uses it.
     * It gets the values of the form: a block has the fields of its own type.
     */
    formatError?: (failure: RuleFailure, path: string, values: Values) => string;
    /**
     * Saves the values. When it returns an item, the form continues from that item. When it
     * throws an error that carries problem details (`getProblem()`), `422` errors are shown by
     * path and `412` puts the form in the `conflict` status.
     */
    onSubmit?: (values: Values, context: SubmitContext) => unknown;
}

/** Form options that can change after the form is created. */
export type UpdatableFormOptions = Pick<
    FormOptions,
    'fields' | 'locales' | 'formatError' | 'onSubmit'
>;

export interface GetErrorsOptions {
    /** Also return the errors of nested paths (`title.fr` for `title`). */
    nested?: boolean;
}

/**
 * A headless form: values, errors, visibility and submit. React components use `useForm()`.
 *
 * The methods that read the state (`getValue()`, `getErrors()`, `countErrors()`, `isVisible()`)
 * are not React APIs: the React Compiler memoizes their calls by their arguments, so they return
 * stale results in components. Components read the state they subscribed to with the selectors
 * (`selectValue()`, `selectErrors()`, `selectErrorCount()`, `selectVisible()`).
 */
export interface Form {
    /**
     * Whether the form creates or updates an item: its `mode` option, or `update` with a version
     * and `create` without. Rules limited to a mode apply in this one.
     */
    readonly mode: FormMode;
    getState(): FormState;
    subscribe(listener: () => void): () => void;
    /** Updates the options that can change between renders. */
    setOptions(options: Partial<UpdatableFormOptions>): void;
    /**
     * The value at a dot path. Not a React API: components use `selectValue(state, path)` (see
     * {@link Form}).
     */
    getValue(path: string): unknown;
    setValue(path: string, value: unknown): void;
    /** Marks a field as touched, which shows its client errors. */
    blur(path: string): void;
    /**
     * Errors at a path. Not a React API: components use `selectErrors(state, path, options)` (see
     * {@link Form}).
     */
    getErrors(path: string, options?: GetErrorsOptions): readonly string[];
    /**
     * The number of paths with errors within the given paths, for counts on tabs and sections. Not
     * a React API: components use `selectErrorCount(state, paths)` (see {@link Form}).
     */
    countErrors(paths: readonly string[]): number;
    /**
     * Whether a field or a layout node is visible, from its `visibleWhen`. For nested fields, pass
     * the path of the object they belong to (`blocks.2`): conditions are relative to it. Not a
     * React API: components use `selectVisible(state, target, parentPath)` (see {@link Form}).
     */
    isVisible(target: { visibleWhen?: Condition | undefined }, parentPath?: string): boolean;
    /** Checks every value with the portable rules and shows every error. Returns whether valid. */
    validate(): boolean;
    /** Shows server errors, by dot path. */
    setServerErrors(errors: Record<string, string[]>): void;
    /**
     * Moves the server errors and the touched paths of the items of a list, when its items are
     * added, removed or moved: `mapping` gives the new index of each old index, or `null` for an
     * item removed, whose errors go away. Paths under `<base>.<index>` follow their item. Call it
     * just before setting the new list: a moved error then stays until its own value changes.
     */
    moveErrors(base: string, mapping: readonly (number | null)[]): void;
    /** Validates, then calls `onSubmit`. */
    submit(): Promise<SubmitResult>;
    /**
     * Starts over from new values (or the initial ones), and a new version. A submit still waiting
     * for the work that holds the form is cancelled: it gives `{ status: 'cancelled' }`.
     */
    reset(values?: Values, version?: string | null): void;
    /**
     * Takes the item as the backend has it now, such as after a refetch. When its version differs
     * from the form's, a form without unsaved changes starts over from it, and a form with unsaved
     * changes keeps them and holds the item in `newer`. Ignored while submitting: the submit
     * decides the next version.
     *
     * An item without a version (`null`) is new when it is another object than the last one given:
     * a form without unsaved changes starts over from it, and a form with unsaved changes keeps
     * them, without `newer`.
     */
    refresh(item: Item): void;
    /**
     * Opens the conflict flow on the `newer` item, as a `412` would: the `conflict` status, which
     * `resolveConflict()` leaves.
     */
    reviewNewer(): void;
    /**
     * Leaves the `conflict` status:
     *
     * - `reload` drops the local changes and continues from the current item;
     * - `overwrite` keeps the local changes and submits them again over the current version.
     */
    resolveConflict(choice: 'reload' | 'overwrite'): Promise<SubmitResult | null>;
    /**
     * Tells the form that work it depends on is pending, such as a file a field is sending before
     * it sets its value: a submit waits until every hold is released, then submits the values as
     * they are then. The key (the path of the field, usually) shows in `held`. Returns the
     * function that releases this hold, which does nothing after the first call.
     */
    hold(key: string): () => void;
}

/**
 * Initial values of fields that have a `default` and no value, also inside groups and compound
 * fields. Returns `values` itself when no default is missing. A localized group is left as it is:
 * its value is an object of locales (`{ fr: {…}, en: null }`), and filling every locale would make
 * each one look started.
 */
export function getDefaultValues(fields: readonly Field[], values: Values = {}): Values {
    return fields.reduce<Values>((result, field) => {
        const value = result[field.name];
        if (value === undefined && field.default !== undefined) {
            return { ...result, [field.name]: field.default };
        }
        const isObject = value !== null && typeof value === 'object' && !Array.isArray(value);
        if (
            getNestedShape(field) === 'group' &&
            field.localized !== true &&
            (value === undefined || isObject)
        ) {
            const group = (value ?? {}) as Values;
            const filled = getDefaultValues(field.fields ?? [], group);
            return filled !== group ? { ...result, [field.name]: filled } : result;
        }
        return result;
    }, values);
}

/**
 * The next errors, with the arrays of the previous ones where their messages didn't change, and
 * the previous object itself when nothing changed: the selectors then return the same slices, and
 * fields subscribed to them don't render again.
 */
function shareErrors(
    previous: Record<string, string[]>,
    next: Record<string, string[]>,
): Record<string, string[]> {
    const shared = Object.fromEntries(
        Object.entries(next).map(([path, messages]) => {
            const before = Object.hasOwn(previous, path) ? previous[path] : undefined;
            return [path, before !== undefined && isEqual(before, messages) ? before : messages];
        }),
    );
    const paths = Object.keys(shared);
    return paths.length === Object.keys(previous).length &&
        paths.every((path) => Object.hasOwn(previous, path) && previous[path] === shared[path])
        ? previous
        : shared;
}

/**
 * A path under `<base>.<index>` at the new index of its item, `null` when the item was removed,
 * and other paths as they are.
 */
function movePath(path: string, base: string, mapping: readonly (number | null)[]): string | null {
    const prefix = base === '' ? '' : `${base}.`;
    if (!path.startsWith(prefix)) {
        return path;
    }
    const rest = path.slice(prefix.length);
    const dot = rest.indexOf('.');
    const segment = dot === -1 ? rest : rest.slice(0, dot);
    const to = /^\d+$/.test(segment) ? mapping[Number(segment)] : undefined;
    if (to === undefined) {
        return path;
    }
    return to === null ? null : `${prefix}${to}${dot === -1 ? '' : rest.slice(dot)}`;
}

function mergeErrors(...sources: Record<string, string[]>[]): Record<string, string[]> {
    const merged: Record<string, string[]> = {};
    sources.forEach((source) =>
        Object.entries(source).forEach(([path, messages]) => {
            merged[path] = [...(merged[path] ?? []), ...messages];
        }),
    );
    return merged;
}

/** The message of a failure without a translation: its own, or the name of its rule. */
const untranslated = (failure: RuleFailure): string => failure.message ?? failure.rule;

/** Creates a headless form. */
export function createForm(options: FormOptions): Form {
    const current: Required<UpdatableFormOptions> = {
        fields: options.fields,
        locales: options.locales ?? [],
        formatError: options.formatError ?? untranslated,
        onSubmit: options.onSubmit ?? (() => undefined),
    };
    const mode: FormMode =
        options.mode ??
        (options.version !== undefined && options.version !== null ? 'update' : 'create');
    const startValues =
        mode === 'create'
            ? getDefaultValues(options.fields, options.values)
            : (options.values ?? {});
    const store = options.store ?? createLocalStore(startValues);
    if (options.store !== undefined && options.values !== undefined) {
        store.setValues(startValues);
    }

    let initialValues = store.getValues();
    let version = options.version ?? null;
    let touched: ReadonlySet<string> = new Set();
    let serverErrors: Record<string, string[]> = {};
    let status: FormStatus = 'idle';
    let conflict: FormConflict | null = null;
    let newer: Item | null = null;
    // The last item given to `refresh()`, for items without a version
    let refreshed: Item | null = null;
    let error: unknown = null;
    let submitCount = 0;
    let pending: Promise<SubmitResult> | null = null;
    // The work that holds the form, and the submits that wait for it to end: each one is told
    // whether to go on (released) or not (reset)
    const holds = new Map<symbol, string>();
    let held: readonly string[] = [];
    const waiting = new Set<(proceed: boolean) => void>();
    // The values with a list in the order `moveErrors()` gave: the next change compares to them
    let moved: Values | null = null;

    const listeners = new Set<() => void>();
    let unsubscribeStore: (() => void) | null = null;

    const clientErrors = (values: Values, all: boolean): Record<string, string[]> => {
        const failures = checkValues(current.fields, values, { mode, locales: current.locales });
        return Object.fromEntries(
            Object.entries(failures)
                .filter(
                    ([path]) => all || [...touched].some((parent) => isPathWithin(path, parent)),
                )
                .map(([path, list]) => [
                    path,
                    list.map((failure) => current.formatError(failure, path, values)),
                ]),
        );
    };

    // The errors of the last state, which the next one keeps where they didn't change
    let shownErrors: Record<string, string[]> = {};
    const compute = (values: Values): FormState => {
        shownErrors = shareErrors(
            shownErrors,
            mergeErrors(clientErrors(values, submitCount > 0), serverErrors),
        );
        return {
            values,
            initialValues,
            version,
            dirty: !isEqual(values, initialValues),
            errors: shownErrors,
            touched,
            status,
            conflict,
            newer,
            error,
            submitCount,
            held,
        };
    };

    let state = compute(store.getValues());

    const update = () => {
        state = compute(store.getValues());
        listeners.forEach((listener) => listener());
    };

    /** Server errors go away when their value changes. */
    const onStoreChange = () => {
        const values = store.getValues();
        if (values === state.values) {
            return;
        }
        const previous = moved ?? state.values;
        moved = null;
        serverErrors = Object.fromEntries(
            Object.entries(serverErrors).filter(([path]) =>
                isEqual(getValue(previous, path), getValue(values, path)),
            ),
        );
        update();
    };

    const changes = (values: Values): Values =>
        Object.fromEntries(
            Object.entries({ ...initialValues, ...values }).flatMap(([key]) =>
                isEqual(values[key], initialValues[key]) ? [] : [[key, values[key]]],
            ),
        );

    const fieldNames = () => current.fields.map((field) => field.name);

    const reset = (values?: Values, nextVersion?: string | null) => {
        // A submit waiting for the holds was about the values that this reset replaces
        const cancelled = [...waiting];
        if (cancelled.length > 0) {
            waiting.clear();
            pending = null;
            cancelled.forEach((resume) => resume(false));
        }
        if (nextVersion !== undefined) {
            version = nextVersion;
        }
        touched = new Set();
        serverErrors = {};
        moved = null;
        status = 'idle';
        conflict = null;
        newer = null;
        error = null;
        submitCount = 0;
        if (values !== undefined) {
            initialValues = values;
            store.setValues(values);
        } else {
            store.setValues(initialValues);
        }
        update();
    };

    /**
     * Waits until nothing holds the form, in the `submitting` status. Gives `false` when a reset
     * came first.
     */
    const whenReleased = async (): Promise<boolean> => {
        if (holds.size === 0) {
            return true;
        }
        status = 'submitting';
        conflict = null;
        error = null;
        update();
        return new Promise<boolean>((done) => waiting.add(done));
    };

    const runSubmit = async (): Promise<SubmitResult> => {
        submitCount += 1;
        serverErrors = {};
        const values = store.getValues();
        const errors = clientErrors(values, true);
        if (Object.keys(errors).length > 0) {
            status = 'invalid';
            update();
            return { status: 'invalid', errors };
        }
        status = 'submitting';
        conflict = null;
        error = null;
        update();
        try {
            const result = await current.onSubmit(values, {
                mode,
                version,
                changes: changes(values),
            });
            if (isItem(result)) {
                const saved = getItemValues(result, fieldNames());
                version = result.version;
                initialValues = saved;
                // Keep what was typed while saving; otherwise take the saved values.
                if (store.getValues() === values) {
                    store.setValues(saved);
                }
            } else {
                initialValues = values;
            }
            touched = new Set();
            submitCount = 0;
            status = 'submitted';
            // This save is the newest version
            newer = null;
            update();
            return { status: 'submitted', result };
        } catch (caught) {
            const problem = getProblem(caught);
            if (problem?.status === 412) {
                status = 'conflict';
                // The newer item received while editing, when the backend didn't send it
                conflict = { current: problem.current ?? newer };
                newer = null;
                update();
                return { status: 'conflict', current: conflict.current };
            }
            if (problem?.status === 422 && problem.errors !== undefined) {
                status = 'invalid';
                serverErrors = problem.errors;
                // The errors are about the values sent, not a move that no change followed
                moved = null;
                update();
                return { status: 'invalid', errors: problem.errors };
            }
            status = 'error';
            error = caught;
            update();
            return { status: 'error', error: caught };
        }
    };

    const form: Form = {
        mode,
        getState() {
            if (unsubscribeStore === null) {
                onStoreChange();
            }
            return state;
        },
        subscribe(listener) {
            listeners.add(listener);
            unsubscribeStore ??= store.subscribe(onStoreChange);
            onStoreChange();
            return () => {
                listeners.delete(listener);
                if (listeners.size === 0 && unsubscribeStore !== null) {
                    unsubscribeStore();
                    unsubscribeStore = null;
                }
            };
        },
        setOptions(next) {
            const { fields, locales, formatError, onSubmit } = next;
            if (onSubmit !== undefined) {
                current.onSubmit = onSubmit;
            }
            if (formatError !== undefined) {
                current.formatError = formatError;
            }
            // Fields and locales change what is valid: compare them by value, since a render can
            // create new arrays with the same content.
            const changed =
                (fields !== undefined && !isEqual(fields, current.fields)) ||
                (locales !== undefined && !isEqual(locales, current.locales));
            if (fields !== undefined) {
                current.fields = fields;
            }
            if (locales !== undefined) {
                current.locales = locales;
            }
            if (changed) {
                update();
            }
        },
        getValue: (path) => selectValue(form.getState(), path),
        setValue(path, value) {
            store.setValue(path, value);
            if (unsubscribeStore === null) {
                onStoreChange();
            }
        },
        blur(path) {
            if (touched.has(path)) {
                return;
            }
            touched = new Set([...touched, path]);
            update();
        },
        getErrors: (path, getErrorsOptions) =>
            selectErrors(form.getState(), path, getErrorsOptions),
        countErrors: (paths) => selectErrorCount(form.getState(), paths),
        isVisible: (target, parentPath) => selectVisible(form.getState(), target, parentPath),
        validate() {
            submitCount = Math.max(submitCount, 1);
            update();
            return Object.keys(clientErrors(store.getValues(), true)).length === 0;
        },
        setServerErrors(errors) {
            serverErrors = errors;
            // New errors are about the current values, not a move that no change followed
            moved = null;
            update();
        },
        hold(key) {
            const token = Symbol(key);
            holds.set(token, key);
            held = [...holds.values()];
            update();
            return () => {
                if (!holds.delete(token)) {
                    return;
                }
                held = [...holds.values()];
                update();
                if (holds.size === 0) {
                    const resumed = [...waiting];
                    waiting.clear();
                    resumed.forEach((resume) => resume(true));
                }
            };
        },
        moveErrors(base, mapping) {
            const { values } = form.getState();
            const movePaths = (paths: readonly string[]) =>
                paths.flatMap((path) => {
                    const next = movePath(path, base, mapping);
                    return next === null ? [] : [[path, next] as const];
                });
            serverErrors = mergeErrors(
                ...movePaths(Object.keys(serverErrors)).map(([path, next]) => ({
                    [next]: serverErrors[path] ?? [],
                })),
            );
            touched = new Set(movePaths([...touched]).map(([, next]) => next));
            // Each item where it goes, so that an error stays while its own value doesn't change
            const list = getValue(moved ?? values, base);
            if (Array.isArray(list)) {
                const items: unknown[] = Array.from({
                    length: Math.max(-1, ...mapping.map((to) => to ?? -1)) + 1,
                });
                mapping.forEach((to, from) => {
                    if (to !== null) {
                        items[to] = list[from];
                    }
                });
                moved = setValue(moved ?? values, base, items);
            }
            update();
        },
        submit() {
            if (pending !== null) {
                return pending;
            }
            // Without holds, the submit starts now: its status shows at once.
            const started: Promise<SubmitResult> =
                holds.size > 0
                    ? whenReleased().then((proceed) =>
                          proceed ? runSubmit() : { status: 'cancelled' as const },
                      )
                    : runSubmit();
            const tracked = started.finally(() => {
                // A reset may have let a new submit start meanwhile
                if (pending === tracked) {
                    pending = null;
                }
            });
            pending = tracked;
            return tracked;
        },
        reset,
        refresh(item) {
            if (status === 'submitting') {
                return;
            }
            // Without a version, nothing tells which item is newer: a new item object is one. A
            // form without unsaved changes takes it, a form with unsaved changes keeps them,
            // without a notice, since there is nothing to compare.
            if (item.version === null || item.version === undefined) {
                if (item === refreshed) {
                    return;
                }
                refreshed = item;
                if (!form.getState().dirty) {
                    reset(getItemValues(item, fieldNames()), item.version ?? null);
                }
                return;
            }
            if (status === 'conflict' && conflict !== null) {
                // The dialog compares with the latest version
                if (item.version !== version && conflict.current?.version !== item.version) {
                    conflict = { current: item };
                    update();
                }
                return;
            }
            if (item.version === version || item.version === newer?.version) {
                return;
            }
            if (!form.getState().dirty) {
                reset(getItemValues(item, fieldNames()), item.version);
                return;
            }
            newer = item;
            update();
        },
        reviewNewer() {
            if (newer === null || status === 'submitting') {
                return;
            }
            status = 'conflict';
            conflict = { current: newer };
            newer = null;
            update();
        },
        async resolveConflict(choice) {
            if (status !== 'conflict' || conflict === null) {
                return null;
            }
            const latest = conflict.current;
            if (choice === 'reload') {
                if (latest !== null) {
                    reset(getItemValues(latest, fieldNames()), latest.version);
                } else {
                    status = 'idle';
                    conflict = null;
                    update();
                }
                return null;
            }
            if (latest !== null) {
                version = latest.version;
            }
            conflict = null;
            return form.submit();
        },
    };
    return form;
}
