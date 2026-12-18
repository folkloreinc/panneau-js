import type { ComponentType, ReactNode } from 'react';

import type { ItemPublication } from '@panneau/core';
import type { FieldEntry, FileKind } from '@panneau/fields';
import type {
    Abilities,
    Action,
    ActionRelatedGroup,
    ActionScope,
    Field,
    Filter,
    FilterValue,
    Option,
    RelatedItems,
    Selection,
} from '@panneau/protocol';

/**
 * An item of a list: an id, and the values of its fields. Items of the protocol (`Item`) are list
 * items; so are a product's own records, without `version` or `abilities`.
 */
export interface ListItem {
    id: string;
    /**
     * What the user can do with the item. Without abilities, the built-in item actions (`show`,
     * `edit`, `duplicate`, `delete`) are hidden, and the other actions are shown.
     */
    abilities?: Abilities;
    [key: string]: unknown;
}

/**
 * A column. A resolved column of `@panneau/core` (`ResolvedColumn`) is a column, and so is a
 * column written by hand: `{ id: 'title', label: 'Title' }`.
 */
export interface ListColumn {
    /** The column id. Without `render`, the value is `item[id]`. Also the key to sort by. */
    id: string;
    label?: ReactNode;
    /** The field shown, for the display (options of a select, locales of a localized value). */
    field?: Field | null;
    /** How the value is displayed: a display of the registry (`date`, `select`). */
    display?: string | null;
    sortable?: boolean;
    width?: number | string;
    align?: 'start' | 'center' | 'end';
    /** Not shown until the user shows it, from the columns of the list (decision 0042). */
    hidden?: boolean;
    /** `false`: always shown. The user can move it, not hide it. */
    hideable?: boolean;
    /** Renders the cell, instead of a display. */
    render?: (item: ListItem) => ReactNode;
}

/**
 * Where a display renders: in a `cell` of a list, short (two lines, the first media, rich text as
 * text), or in the `details` of an item, in full (every media, linked relations, formatted text).
 */
export type DisplayVariant = 'cell' | 'details';

/** Props of a display: shows the value of a column for an item. */
export interface DisplayProps {
    value: unknown;
    item: ListItem;
    column: ListColumn;
    /** The column's field, or `null`. */
    field: Field | null;
    /** Where it renders. Without it, in a cell. */
    variant?: DisplayVariant;
}

/** A registry entry: renders a value with a display (`date`, `select`, a plugin's own). */
export type DisplayEntry = ComponentType<DisplayProps>;

/** What a selection action or a toolbar action applies to. */
export interface ListActionEvent {
    action: Action;
    /** `item` for a row action, `selection` or `resource` for a toolbar action. */
    scope: ActionScope;
    /** The item of a row action. */
    item?: ListItem;
    /** The selection to send with a `selection` action, as the protocol's action request has it. */
    selection?: Selection;
    /** How many items the action applies to: 1 for an item, the selected count for a selection. */
    count: number;
    /** Selected items of the current page that don't allow the action: the backend skips them. */
    skipped: readonly ListItem[];
    /**
     * The items that go with its items to run it on too, by group: those the user chose in the
     * confirmation of an action with `related` (decision 0137).
     */
    related?: RelatedItems;
}

/**
 * What the backend told about an action before the list confirms it: how many items of a query
 * selection it would skip, and the groups of items that go with its items, for an action with
 * `related` (decision 0137).
 */
export interface ListActionPreview {
    skipped: number;
    related?: readonly ActionRelatedGroup[];
}

/**
 * Asks the backend what an action would do, before the list confirms it (a dry run: for actions
 * with `dryRun` on a query selection, and for actions with `related`), or resolves with `null`
 * when it can't tell. `useActionPreview()` of `@panneau/actions` is one.
 */
export type ListActionPreviewer = (event: ListActionEvent) => Promise<ListActionPreview | null>;

/**
 * Runs an action. Lists ask for confirmation first when the action has `confirm`. A returned
 * promise shows the action as pending until it settles; after a selection action succeeds, the
 * selection is cleared, unless the handler gives `false` (the action didn't run, as when the user
 * cancels its parameters). `useActionRunner()` of `@panneau/actions` is such a handler.
 */
export type ListActionHandler = (event: ListActionEvent) => unknown;

/** A value changed in place, in a cell of the list (decision 0043). */
export interface ListInlineEditEvent {
    /** The item, with the version the value was edited from. */
    item: ListItem;
    /** The field the cell edits. */
    field: Field;
    value: unknown;
}

/**
 * Saves one field of an item, changed in place, and resolves with the updated item. It rejects
 * with a problem, or an error with a `problem` (as the errors of `@panneau/data`): a `422` shows
 * its messages on the cell, and a `412` with the `current` item offers to keep it or save over it.
 */
export type ListInlineEditHandler = (event: ListInlineEditEvent) => Promise<ListItem>;

/** Props of a filter control. */
export interface FilterControlProps {
    filter: Filter;
    /** The filter's label: its `label`, or its id. */
    label: string;
    /** Options, from the filter or from the field it filters. */
    options: readonly Option[];
    /** The current value: strings, as the URL keeps them, or what the control set. */
    value: unknown;
    /** Sets the value, or removes the filter with `undefined`. */
    onChange: (value: FilterValue | undefined) => void;
    /** Remembers the label of a value, for the chip of the active filter (relations). */
    onLabel: (value: string, label: string) => void;
    /** The label remembered for a value, if any. */
    getValueLabel: (value: string) => string | null;
    /**
     * Removes the filter, for a control that offers it in its own box, in place of its arrow (a
     * select). Other controls get the button beside them.
     */
    onClear?: () => void;
    /** The name of that button: "Clear the filter Role". */
    clearLabel?: string;
    /**
     * In the toolbar (#519): the control is one box with its label inside (`Status: Any`), not a
     * label above a field. A select puts its label in its button.
     */
    inline?: boolean;
}

/** A filter control, by filter type (`select`, `date`). */
export type FilterEntry = ComponentType<FilterControlProps>;

/** What the `calendar` layout shows: the month of its items, and how to change it (decision 0044). */
export interface ListCalendarProps {
    /**
     * The `date`, `datetime` or `daterange` field each item is shown on the day of, or on each day
     * of its range (decision 0053).
     */
    field: string;
    /**
     * The time zone of the field's date-times (`settings.timeZone`), whose days the calendar
     * shows. Without it, the browser's.
     */
    timeZone?: string | null | undefined;
    /**
     * Whether the item left the list, such as one just deleted: it shows for a moment while it fades
     * out. The layout gives its element the `leaving` class of `@panneau/lists`' highlight,
     * `data-leaving`, and makes it inert.
     */
    isLeaving?: ((item: ListItem) => boolean) | undefined;
    /** The month shown (`2026-11`). */
    month: string;
    onMonthChange: (month: string) => void;
    /**
     * When the month has more items than the list got: how many match (`null` when the backend
     * doesn't count them).
     */
    more: { total: number | null } | null;
    /**
     * Whether the items of the month load: an empty month says so once they are there, not while
     * the items of another month are still shown.
     */
    isLoading?: boolean | undefined;
}

/** The state of an item (`itemStatus` of its resource, decision 0103): its label and its tone. */
export interface ListItemStatus {
    label: string;
    /** A tone of the theme, as the options of a `select` have. Without it, `neutral`. */
    tone?: string | undefined;
}

/** Props of a list layout: renders the items of the current page. */
/** An active filter of a column: what it says ("Site: Québec"), and what clears it. */
export interface ListColumnFilter {
    id: string;
    name: string;
    onClear: () => void;
}

export interface ListLayoutProps {
    /** Placeholder rows for the first load. */
    isLoading?: boolean;
    /** Which columns describe publication, when known. */
    itemPublication?: ItemPublication | null | undefined;
    items: readonly ListItem[];
    columns: readonly ListColumn[];
    /** Renders the value of a column for an item, with its display. */
    renderValue: (item: ListItem, column: ListColumn) => ReactNode;
    /** The label of an item: its title, for checkboxes and actions. */
    getItemLabel: (item: ListItem) => string;
    /** A link to the item, when the list has one. */
    getItemHref?: ((item: ListItem) => string | null) | undefined;
    /**
     * The user is about to open an item: the pointer rested on its link for a moment (not from
     * touch), or the link got the focus. A caller with a data layer prefetches the item.
     */
    onItemIntent?: ((item: ListItem) => void) | undefined;
    /** Whether the item is the one shown next to the list, such as in a panel of its details. */
    isCurrent?: ((item: ListItem) => boolean) | undefined;
    /**
     * Whether the item just appeared, such as one just created (decision 0066): the layout gives
     * its element the `highlighted` class of `@panneau/lists`' highlight, and `data-highlighted`.
     */
    isHighlighted?: ((item: ListItem) => boolean) | undefined;
    /**
     * Whether the item left the list, such as one just deleted (decision 0081): it shows for a
     * moment while it fades out. The layout gives its element the `leaving` class of
     * `@panneau/lists`' highlight, `data-leaving`, and makes it inert. The element of every item
     * has `data-item-id`, its id: the focus that was in an item that leaves goes to the item
     * after it, or before it.
     */
    isLeaving?: ((item: ListItem) => boolean) | undefined;
    /** Whether items have checkboxes. */
    selectable: boolean;
    isSelected: (item: ListItem) => boolean;
    onToggle: (item: ListItem) => void;
    /** The row actions of an item, or `null` without any. */
    renderActions: (item: ListItem) => ReactNode;
    /** The current sort, as `sort` query values (`['-published_at']`). */
    sort: readonly string[];
    onSort: (column: ListColumn) => void;
    /**
     * The active filters of the list that filter a column (`column` of a filter, or its id), with
     * what clears each: the table says so in the header of the column (decision 0127).
     */
    getColumnFilters?: ((column: ListColumn) => readonly ListColumnFilter[]) | undefined;
    /** Accessible name of the list. */
    label: string;
    /** The checkbox that selects the page, for layouts that show it in a header. */
    pageSelection: ReactNode;
    /**
     * The URL of the image of an item (`itemImage` of the resource), or `null` for an item without
     * one: the gallery shows it, and the table its thumbnail. `undefined` when items have no image.
     */
    getItemImage?: ((item: ListItem) => string | null) | undefined;
    /**
     * The line under the title of an item (`itemSubtitle` of the resource, decision 0140), as
     * text, or `null` for an item without one: the table, the cards and the gallery show it under
     * the title, on one line. `undefined` when items have no subtitle.
     */
    getItemSubtitle?: ((item: ListItem) => ReactNode) | undefined;
    /**
     * The kind of the file of an item's image (`itemImage`), from its media `type` or `mime`: an
     * item without an image to show (a PDF) shows the icon of its kind, never a broken image.
     */
    getItemFileKind?: ((item: ListItem) => FileKind | null) | undefined;
    /**
     * The state of an item (`itemStatus` of the resource), or `null` for an item without one.
     * `undefined` when items have no state. The calendar shows it next to the title.
     */
    getItemStatus?: ((item: ListItem) => ListItemStatus | null) | undefined;
    /**
     * Whether an item isn't live (decision 0133): not published, or scheduled for later. The
     * table, the cards and the gallery show it dimmed, and say it to screen readers. `undefined`
     * when items have no notion of publication.
     */
    isItemUnpublished?: ((item: ListItem) => boolean) | undefined;
    /** The month of the calendar, in the `calendar` layout. */
    calendar?: ListCalendarProps | undefined;
    /**
     * Wraps the content of a cell (its value, or the title's link): a column that edits its
     * field in place does it there (decision 0043). Without it, the content is the cell.
     */
    renderCell?:
        ((item: ListItem, column: ListColumn, content: ReactNode) => ReactNode) | undefined;
}

/** A list layout, by id (`table`, `cards`). */
export type ListLayoutEntry = ComponentType<ListLayoutProps>;

declare module '@panneau/core' {
    interface PluginKinds {
        /** Components that display a value in lists, by display (`date`, `page-slug`). */
        displays: DisplayEntry;
        /** List layouts, by id (`table`, `cards`). */
        listLayouts: ListLayoutEntry;
        /** Filter controls, by filter type (`select`, `date-range`). */
        filters: FilterEntry;
        /**
         * Field components, by field type. Lists read the summaries of compound fields from them
         * (decision 0065). Also declared by `@panneau/forms`, which renders them.
         */
        fields: FieldEntry;
    }
}
