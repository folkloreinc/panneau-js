import type { Action, ActionPlacement, Column, Field, Filter, Resource } from '@panneau/protocol';
import {
    BUILT_IN_ITEM_ACTIONS,
    type BuiltInItemAction,
    UNDO_LIMIT,
    VISIT_ACTION,
    getFieldLabel,
    getNestedShape,
    getOpenPage,
    humanizeKey,
    isBuiltInItemAction,
    isBuiltInLink,
} from '@panneau/protocol/runtime';

import { canRunAction, canUpdateField, canViewField, getActionPlacements } from './abilities';

/** A column ready to render. */
export interface ResolvedColumn {
    /** The column id: its `id`, or the name of its field. */
    id: string;
    /** The field shown, when the column shows one. */
    field: Field | null;
    label: string;
    /** How the value is displayed: the column's display, the field's, or the field type. */
    display: string | null;
    sortable: boolean;
    width?: number | string;
    align?: 'start' | 'center' | 'end';
    /** Not shown until the user shows it (decision 0042). */
    hidden: boolean;
    /** Whether the user can hide it. */
    hideable: boolean;
}

/** The calendar of a list (decision 0044). */
export interface ResolvedCalendar {
    /** The `date` or `datetime` field each item is shown on the day of. */
    field: string;
    /** The id of the `date-range` filter the calendar asks for a month through. */
    filter: string;
    /** How many items the calendar asks for a month. */
    perPage: number;
}

/** A list ready to render. */
export interface ResolvedList {
    columns: ResolvedColumn[];
    filters: Filter[];
    /** Fields the list can be sorted by. */
    sorts: string[];
    /** The default sort, as `sort` query values (`['-published_at', 'title']`). */
    defaultSort: string[];
    /** Whether the list can be searched (`q`). */
    search: boolean;
    /** List layouts, the first one being the default. */
    layouts: string[];
    perPage: number;
    /** The page sizes the user chooses from: those of the list, or 10, 20, 50 and 100. */
    perPageOptions: number[];
    /** `pages` (numbered, with a total), or `cursor`: the list follows the cursors of its pages. */
    pagination: 'pages' | 'cursor';
    /** Fields editable in the list. */
    inlineEdit: string[];
    /** Whether items can be selected: the list allows it and a selection action exists. */
    selectable: boolean;
    /** Actions the user can run, by placement. */
    actions: Record<ActionPlacement, Action[]>;
    /** The calendar of the list, for its `calendar` layout, or `null`. */
    calendar: ResolvedCalendar | null;
}

/** Fields shown when the list declares no columns. */
const DEFAULT_COLUMN_COUNT = 4;
const NON_COLUMN_TYPES = new Set(['richtext']);

export const DEFAULT_PER_PAGE = 20;

/** The page sizes of a list that doesn't set its own (`perPageOptions`). */
export const DEFAULT_PER_PAGE_OPTIONS: readonly number[] = Object.freeze([10, 20, 50, 100]);

/** How many items a calendar asks for a month, without its own `perPage`. */
export const DEFAULT_CALENDAR_PER_PAGE = 100;

function columnsFromFields(resource: Resource): Column[] {
    const title = resource.itemTitle;
    const fields = resource.fields.filter(
        (field) =>
            !NON_COLUMN_TYPES.has(field.type) &&
            getNestedShape(field) === null &&
            canViewField(field),
    );
    const ordered =
        title !== undefined
            ? [
                  ...fields.filter((field) => field.name === title),
                  ...fields.filter((field) => field.name !== title),
              ]
            : fields;
    return ordered.slice(0, DEFAULT_COLUMN_COUNT).map((field) => ({ field: field.name }));
}

/**
 * Whether running an action asks first (decisions 0017 and 0063): its `confirm`, when it sets one;
 * otherwise, for an `undoable` action, only above `UNDO_LIMIT` items or for a queued one, which
 * can't be undone. `count` is the number of items, from the selection or a dry run.
 *
 * A `server` action with parameters doesn't: its parameters come first, in a dialog whose submit
 * button confirms it, with the title and message of its `confirm` (#634). Nor does one with
 * `review`, which shows its review in that dialog before it runs (decision 0144).
 */
export function asksConfirmation(action: Action, count = 1): boolean {
    if (
        (action.kind ?? 'server') === 'server' &&
        ((action.fields ?? []).length > 0 || action.review === true)
    ) {
        return false;
    }
    if (action.confirm !== undefined) {
        return action.confirm !== false;
    }
    return action.undoable === true && (count > UNDO_LIMIT || action.queued === true);
}

/** Groups the actions the user can run by placement. */
export function groupActions(actions: readonly Action[]): Record<ActionPlacement, Action[]> {
    const groups: Record<ActionPlacement, Action[]> = { row: [], toolbar: [], form: [], menu: [] };
    actions.filter(canRunAction).forEach((action) => {
        getActionPlacements(action).forEach((placement) => groups[placement].push(action));
    });
    return groups;
}

/** The built-in item actions, as the client shows them when a resource doesn't replace them. */
const BUILT_IN_ITEM_ACTION_DEFINITIONS: Readonly<Record<BuiltInItemAction, Action>> = {
    show: { id: 'show', kind: 'link', scope: ['item'], placement: ['row', 'form'] },
    edit: { id: 'edit', kind: 'link', scope: ['item'], placement: ['row', 'form'] },
    duplicate: { id: 'duplicate', kind: 'server', scope: ['item'], placement: ['menu', 'form'] },
    delete: {
        id: 'delete',
        kind: 'server',
        scope: ['item', 'selection'],
        placement: ['menu', 'toolbar', 'form'],
        destructive: true,
        confirm: true,
        dryRun: true,
    },
};

/**
 * The built-in action that opens the page of an item on the site, its `siteUrl` (decision 0131):
 * shown in rows and in the item's header, in a new tab, on the items that have one.
 */
const VISIT_ACTION_DEFINITION: Action = {
    id: VISIT_ACTION,
    kind: 'link',
    scope: ['item'],
    placement: ['row', 'form'],
    newTab: true,
};

/**
 * The actions of a resource (decision 0040): its built-in item actions (`show`, `edit`,
 * `duplicate`, `delete`, or those of its `itemActions`, in their order), with `visit` after `show`
 * and `edit` (decision 0131), then the actions it declares. A declared action with the id of a
 * built-in one replaces it, at its place, with the built-in one's placement, confirmation,
 * `destructive` and `dryRun` when it doesn't set them, and is left out with it when `itemActions`
 * doesn't list it (but `visit`, which isn't one of `itemActions`). Unless items open in the panel
 * (`"open": "panel"`), `show` is left out: it would go to the edit form too. Abilities of the items then hide what they don't allow.
 */
export function getResourceActions(resource: Resource): Action[] {
    const declared = resource.actions ?? [];
    const ids = (resource.itemActions ?? BUILT_IN_ITEM_ACTIONS).filter(
        (id, index, all): id is BuiltInItemAction =>
            isBuiltInItemAction(id) &&
            all.indexOf(id) === index &&
            !(id === 'show' && getOpenMode(resource) === 'edit'),
    );
    const builtIns = ids.map((id): Action => {
        const replacement = declared.find((action) => action.id === id);
        // What the declared action doesn't set (placement, confirmation, dry runs) is the
        // built-in one's. An undoable one doesn't take the built-in confirmation (decision
        // 0063): "Undo" replaces it.
        if (replacement === undefined) {
            return BUILT_IN_ITEM_ACTION_DEFINITIONS[id];
        }
        const { confirm, ...builtIn } = BUILT_IN_ITEM_ACTION_DEFINITIONS[id];
        return replacement.undoable === true
            ? { ...builtIn, ...replacement }
            : { ...builtIn, ...(confirm !== undefined ? { confirm } : {}), ...replacement };
    });
    // `visit` shows on the items with a `siteUrl` only, whatever `itemActions` says. A declared
    // one replaces it, and stays a link to the item's page.
    const visit = declared.find((action) => action.id === VISIT_ACTION);
    const after = builtIns.findLastIndex((action) => isBuiltInLink(action.id)) + 1;
    return [
        ...builtIns.slice(0, after),
        visit !== undefined ? { ...VISIT_ACTION_DEFINITION, ...visit } : VISIT_ACTION_DEFINITION,
        ...builtIns.slice(after),
        ...declared.filter(
            (action) => !isBuiltInItemAction(action.id) && action.id !== VISIT_ACTION,
        ),
    ];
}

/**
 * Where the title of an item goes (`open` of the resource, decision 0082): `edit`, its form, the
 * default, or `panel`, the show route with the item's details next to the list, or `show`, the
 * show route as the page of the item, with the widgets of `show` (decision 0123), or `page`, a page
 * of the app about the item (decision 0120). A string it doesn't know is `edit`.
 */
export function getOpenMode(resource: Resource): 'panel' | 'edit' | 'show' | 'page' {
    if (getOpenPage(resource.open) !== null) {
        return 'page';
    }
    return resource.open === 'panel' || resource.open === 'show' ? resource.open : 'edit';
}

/**
 * Resolves the list of a resource. Without columns, it shows the item title and the next fields
 * (up to four, skipping groups, repeaters and rich text). Fields the current user can't see
 * (`abilities.view: false`) have no column, sort or inline editing, and those they can't edit
 * aren't edited inline (decision 0046).
 */
export function resolveList(resource: Resource): ResolvedList {
    const list = resource.list ?? {};
    const fields = new Map(resource.fields.map((field) => [field.name, field]));
    const hidden = new Set(
        resource.fields.filter((field) => !canViewField(field)).map((field) => field.name),
    );
    const sorts = (list.sorts ?? []).filter((sort) => !hidden.has(sort));
    const declaredColumns = (list.columns ?? columnsFromFields(resource)).filter(
        (column) => column.field === undefined || !hidden.has(column.field),
    );
    const columns = declaredColumns.map((column): ResolvedColumn => {
        const field = column.field !== undefined ? (fields.get(column.field) ?? null) : null;
        const id = column.id ?? column.field ?? '';
        const resolved: ResolvedColumn = {
            id,
            field,
            label: column.label ?? (field !== null ? getFieldLabel(field) : humanizeKey(id)),
            display: column.display ?? field?.display ?? field?.type ?? null,
            sortable:
                column.sortable ?? (column.field !== undefined && sorts.includes(column.field)),
            hidden: column.hidden === true && column.hideable !== false,
            hideable: column.hideable !== false,
        };
        if (column.width !== undefined) {
            resolved.width = column.width;
        }
        if (column.align !== undefined) {
            resolved.align = column.align;
        }
        return resolved;
    });
    const grouped = groupActions(getResourceActions(resource));
    // The title of a row opens the page of its item (decision 0123): no "View" next to it
    const actions =
        getOpenMode(resource) === 'show'
            ? { ...grouped, row: grouped.row.filter((action) => action.id !== 'show') }
            : grouped;
    const hasSelectionAction = getResourceActions(resource).some(
        (action) => action.scope.includes('selection') && canRunAction(action),
    );
    return {
        columns,
        filters: list.filters ?? [],
        sorts,
        defaultSort: (list.defaultSort ?? '').split(',').filter((part) => part !== ''),
        search: list.search ?? false,
        layouts: list.layouts ?? ['table'],
        perPage: list.perPage ?? DEFAULT_PER_PAGE,
        perPageOptions: [...(list.perPageOptions ?? DEFAULT_PER_PAGE_OPTIONS)],
        pagination: list.pagination ?? 'pages',
        inlineEdit: (list.inlineEdit ?? []).filter((name) => {
            const field = fields.get(name);
            return field === undefined || canUpdateField(field);
        }),
        selectable: (list.selectable ?? true) && hasSelectionAction,
        actions,
        calendar:
            list.calendar !== undefined
                ? {
                      field: list.calendar.field,
                      filter: list.calendar.filter ?? list.calendar.field,
                      perPage: list.calendar.perPage ?? DEFAULT_CALENDAR_PER_PAGE,
                  }
                : null,
    };
}
