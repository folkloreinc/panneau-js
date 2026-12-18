import { type ItemPublication, type List, type ResolvedCalendar, usePlugins } from '@panneau/core';
import type { Condition } from '@panneau/protocol';

import { getShownColumns } from './columns';
import { isInlineField } from './inline/editable';
import { builtInLayouts } from './layouts/builtIn';
import { getLayoutComponents, resolveListLayout } from './layouts/resolve';
import type { ListColumn, ListLayoutEntry } from './types';
import { useListState } from './useListState';

export interface ListFieldsOptions {
    /** The columns shown, in their order. */
    columns: readonly ListColumn[];
    /** The layout shown. */
    layout: string;
    /** Whether the layout is a built-in one: another layout can read any value of the items. */
    builtIn?: boolean;
    /** The field that titles items (`itemTitle` of the resource). */
    itemTitle?: string | undefined;
    /** The field shown under the title of items (`itemSubtitle` of the resource). */
    itemSubtitle?: string | undefined;
    /** The field shown as the image of items (`itemImage` of the resource). */
    itemImage?: string | undefined;
    /** The field of the state of items (`itemStatus` of the resource), which the calendar shows. */
    itemStatus?: string | undefined;
    /** The calendar of the list, for its `calendar` layout. */
    calendar?: Pick<ResolvedCalendar, 'field'> | null | undefined;
    /**
     * The fields that columns edit in place (`inlineEdit` of the list): the list reads the fields
     * of their `visibleWhen` to know whether an item can be edited.
     */
    inlineEdit?: readonly string[] | undefined;
    /**
     * How the items are published (decision 0133): the fields that say whether an item is live,
     * which the list reads to dim those that aren't, even without their columns.
     */
    itemPublication?: ItemPublication | null | undefined;
}

/**
 * The top-level fields that a condition reads, or `null` when it reads the whole item (an empty
 * path).
 */
function conditionFields(condition: Condition): string[] | null {
    const own =
        condition.field === undefined
            ? []
            : condition.field === ''
              ? null
              : [condition.field.split('.')[0] ?? condition.field];
    const children = [...(condition.all ?? []), ...(condition.any ?? [])].map(conditionFields);
    if (own === null || children.includes(null)) {
        return null;
    }
    return [...own, ...children.flatMap((fields) => fields ?? [])];
}

/**
 * The fields that a list shows of its items, for the `fields` of its query (decision 0136): those
 * of its columns (with the field that a `region` reads its country from), its items' title,
 * subtitle and image, in the calendar the field that places them on its days and their state, and the fields
 * that the `visibleWhen` of a column edited in place reads. Sorted, so that moving a column doesn't
 * ask for the items again. `undefined` when the list can show any value of the items: a column
 * that renders its cells itself (`render`), a layout that isn't built in, or a condition on the
 * whole item.
 */
export function getListFields({
    columns,
    layout,
    builtIn = true,
    itemTitle,
    itemSubtitle,
    itemImage,
    itemStatus,
    calendar,
    itemPublication,
    inlineEdit = [],
}: ListFieldsOptions): string[] | undefined {
    if (!builtIn || columns.some((column) => column.render !== undefined)) {
        return undefined;
    }
    const fields = new Set<string>();
    for (const column of columns) {
        fields.add(column.field?.name ?? column.id);
        const from = column.field?.from;
        if (typeof from === 'string' && from !== '') {
            fields.add(from);
        }
        const { field } = column;
        // Whether an item can be edited in place depends on the fields of its condition
        if (
            isInlineField(field) &&
            inlineEdit.includes(field.name) &&
            field.visibleWhen !== undefined
        ) {
            const read = conditionFields(field.visibleWhen);
            if (read === null) {
                return undefined;
            }
            read.forEach((name) => fields.add(name));
        }
    }
    if (itemTitle !== undefined) {
        fields.add(itemTitle);
    }
    // The calendar shows no subtitle
    if (itemSubtitle !== undefined && layout !== 'calendar') {
        fields.add(itemSubtitle);
    }
    if (itemImage !== undefined) {
        fields.add(itemImage);
    }
    if (layout === 'calendar' && calendar !== null && calendar !== undefined) {
        fields.add(calendar.field);
        // Its events show their state
        if (itemStatus !== undefined) {
            fields.add(itemStatus);
        }
    }
    if (itemPublication !== null && itemPublication !== undefined) {
        fields.add(itemPublication.publishedAt);
        if (itemPublication.by === 'flag') {
            fields.add(itemPublication.published);
        } else if (itemPublication.by === 'status') {
            fields.add(itemPublication.status);
        }
    }
    return [...fields].sort();
}

export interface UseListFieldsOptions {
    /** The list state of `@panneau/core`, for the columns and the layout that the user chose. */
    list: List;
    /** Every column of the list, as `ListView` has them. */
    columns: readonly ListColumn[];
    /** The layouts of the list, as `ListView` has them. Defaults to `['table']`. */
    layouts?: readonly string[];
    /** The layout, controlled, as `ListView` has it. */
    layout?: string | undefined;
    itemTitle?: string | undefined;
    itemSubtitle?: string | undefined;
    itemImage?: string | undefined;
    itemStatus?: string | undefined;
    calendar?: Pick<ResolvedCalendar, 'field'> | null | undefined;
    itemPublication?: ItemPublication | null | undefined;
    inlineEdit?: readonly string[] | undefined;
    /** Layouts by id, as `ListView` has them. */
    layoutComponents?: Readonly<Record<string, ListLayoutEntry>> | undefined;
}

/**
 * The fields that a `ListView` with the same props shows of its items (`getListFields()`), for the
 * `fields` of the query that fetches them: its columns shown and its layout, as the user chose
 * them. `undefined` when it can show any value of the items. A `getItemLabel` of the list that
 * reads other fields needs them added.
 */
export function useListFields({
    list,
    columns,
    layouts = ['table'],
    layout: controlled,
    itemTitle,
    itemSubtitle,
    itemImage,
    itemStatus,
    calendar = null,
    itemPublication,
    inlineEdit,
    layoutComponents,
}: UseListFieldsOptions): string[] | undefined {
    const { view } = useListState(list);
    const plugins = usePlugins();
    const components = getLayoutComponents(plugins, layoutComponents);
    const { layout } = resolveListLayout({
        components,
        layouts,
        chosen: view.layout,
        controlled,
        itemImage,
        calendar,
    });
    return getListFields({
        columns: getShownColumns(columns, view.columns),
        layout,
        builtIn: components[layout] === builtInLayouts[layout],
        itemTitle,
        itemSubtitle,
        itemImage,
        itemStatus,
        calendar,
        itemPublication,
        inlineEdit,
    });
}
