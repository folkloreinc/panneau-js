import { useQueryClient } from '@tanstack/react-query';

import { can } from '@panneau/core';
import { ForbiddenError, NotFoundError, isApiError } from '@panneau/data';
import {
    useDataAdapter,
    useItemWidgetData,
    useResourceAggregate,
    useResourceList,
    useWidgetData,
} from '@panneau/data/query';
import { toText } from '@panneau/lists/internal';
import type {
    BreakdownWidgetData,
    Definition,
    Field,
    Item,
    ListQuery,
    ListResponse,
    ListWidgetData,
    ListWidgetItem,
    Resource,
    SeriesWidgetData,
    StatWidgetData,
    Widget,
} from '@panneau/protocol';
import {
    WIDGET_LIST_MAX_ITEMS,
    type WidgetListQuery,
    type WidgetPeriod,
    type WidgetResource,
    checkWidgetData,
    followsList,
    fromMinorUnits,
    getTableMaxRows,
    getWidgetResource,
    isBuiltInWidgetType,
    isCombinedWidget,
    isWidgetDataEmpty,
    parseAggregateGroup,
    readsResources,
    toSearchParams,
} from '@panneau/protocol/runtime';

import { getItemPath } from '../pages/itemLinks';
import { getItemTitle } from '../pages/itemTitle';
import { type CombinedTexts, useCombinedContent } from './combinedContent';
import { currencyOf, widgetListHref } from './widgetHelpers';

export type { CombinedTexts } from './combinedContent';
export { widgetListHref } from './widgetHelpers';

/**
 * What a widget of the dashboard draws: its skeleton, nothing, its error, or its data. A widget
 * that sums `money` of one currency has its `currency`: its values are amounts in that currency.
 */
export type WidgetContent =
    | { status: 'loading' }
    | { status: 'hidden' }
    // A widget of the page of an item whose source fails (a `503`, decision 0123): the page says
    // the numbers are unavailable, rather than drawing the widget
    | { status: 'unavailable' }
    | { status: 'error'; retry: () => void }
    | { status: 'ready'; data: unknown; currency?: string };

/** The field of the badges of a `list` widget: the first `select` column of the list. */
function badgeFieldOf(resource: Resource): Field | undefined {
    for (const column of resource.list?.columns ?? []) {
        const field = resource.fields.find(
            (candidate) => candidate.name === column.field && candidate.type === 'select',
        );
        if (field !== undefined) {
            return field;
        }
    }
    return undefined;
}

/**
 * The fields that a built-in `list` or `stat` widget reads of the items of its list (decision
 * 0136): a `list` shows their title, their subtitle and their badge, a `stat` only counts them, so
 * its one item has its title only. `undefined` for every field: a widget whose query names its own `fields`,
 * another type, or nothing to ask for.
 */
function getWidgetListFields(
    type: string,
    resource: Resource,
    query: ListQuery | undefined,
): string[] | undefined {
    if (query?.fields !== undefined) {
        return undefined;
    }
    const title = resource.itemTitle;
    const subtitle = type === 'list' ? resource.itemSubtitle : undefined;
    const badge = type === 'list' ? badgeFieldOf(resource)?.name : undefined;
    const fields = new Set(
        [title, subtitle, badge].filter(
            (name): name is string => name !== undefined && name !== '',
        ),
    );
    return (type === 'stat' || type === 'list') && fields.size > 0 ? [...fields].sort() : undefined;
}

/** The badge of an item: the option of its value of the first `select` column of the list. */
function badgeOf(resource: Resource, item: Item): ListWidgetItem['badge'] {
    const field = badgeFieldOf(resource);
    if (field === undefined) {
        return null;
    }
    const raw = item[field.name];
    const value = Array.isArray(raw) ? (raw as unknown[])[0] : raw;
    const option = field.options?.find((candidate) => candidate.value === value);
    return option !== undefined
        ? { label: option.label, ...(option.tone !== undefined && { tone: option.tone }) }
        : null;
}

interface ResourceDataOptions {
    resource: Resource;
    read: WidgetResource;
    basePath: string;
    locale: string;
    untitled: (id: string) => string;
    /** `settings.target` of a `stat`. */
    target: number | undefined;
    /** The pages and the context of the definition, for the links of items that open a page. */
    definition: Definition;
}

/** The target of a stat on a resource, from its settings. */
function targetOf(widget: Widget): number | undefined {
    const target = widget.settings?.target;
    return widget.type === 'stat' && typeof target === 'number' && target > 0 ? target : undefined;
}

/** The data of a built-in `stat` or `list` on a resource, from a page of its list. */
function fromList(
    type: string,
    list: ListResponse,
    { resource, read, basePath, locale, untitled, target, definition }: ResourceDataOptions,
): StatWidgetData | ListWidgetData | null {
    const url = widgetListHref(read, basePath);
    if (type === 'stat') {
        const total = (list.meta as { total?: unknown }).total;
        // A list paged with cursors has no total to count
        return typeof total === 'number'
            ? { value: total, url, ...(target !== undefined && { target }) }
            : null;
    }
    return {
        items: list.data.slice(0, WIDGET_LIST_MAX_ITEMS).map((item) => ({
            title: getItemTitle(item, resource.itemTitle, locale) ?? untitled(item.id),
            // Its subtitle, as the description of the item (decision 0140)
            description:
                resource.itemSubtitle !== undefined
                    ? toText(item[resource.itemSubtitle], locale) || null
                    : null,
            url: getItemPath(resource, item, basePath, '', definition),
            badge: badgeOf(resource, item),
        })),
        url,
    };
}

/** The link of a bar of a breakdown: the list of the widget, filtered by the value of the bar. */
function partHref(
    read: WidgetResource,
    filter: string,
    key: string | number | boolean,
    basePath: string,
): string {
    const params = new URLSearchParams(read.params);
    [...params.keys()]
        .filter((name) => name === `filter[${filter}]` || name.startsWith(`filter[${filter}][`))
        .forEach((name) => params.delete(name));
    params.set(`filter[${filter}]`, String(key));
    return widgetListHref({ ...read, params }, basePath);
}

/**
 * The data of a widget on the aggregates of a resource (decision 0084), checked against the shape
 * of its type: a `stat` links to the list and gets its target, the bars of a `breakdown` of a
 * `select` take the labels and the tones of its options and link to the list filtered by their
 * value, when the list has a filter of that field. Sums of `money` are in major units.
 */
function fromAggregate(
    widget: Widget,
    raw: unknown,
    { resource, read, basePath, target }: ResourceDataOptions,
): { data: StatWidgetData | SeriesWidgetData | BreakdownWidgetData; currency?: string } | null {
    if (read.aggregate === null || checkWidgetData(widget.type, raw).length > 0) {
        return null;
    }
    const currency = currencyOf(resource, read.aggregate.measure);
    const amount = (value: number) =>
        currency !== undefined ? fromMinorUnits(value, currency) : value;
    const amountOrNull = (value: number | null | undefined) =>
        typeof value === 'number' ? amount(value) : value;
    const withCurrency = <T>(data: T) => ({
        data,
        ...(currency !== undefined && { currency }),
    });
    if (widget.type === 'stat') {
        const data = raw as StatWidgetData;
        return withCurrency({
            ...data,
            value: amount(data.value),
            url: widgetListHref(read, basePath),
            ...(target !== undefined && { target: amount(target) }),
        });
    }
    if (widget.type === 'series') {
        const data = raw as SeriesWidgetData;
        return withCurrency({
            ...data,
            points: data.points.map((point) => ({ ...point, value: amount(point.value) })),
            total: amountOrNull(data.total),
        });
    }
    const data = raw as BreakdownWidgetData;
    const group = read.aggregate.group !== null ? parseAggregateGroup(read.aggregate.group) : null;
    const name = group?.type === 'field' ? group.field : null;
    const field = resource.fields.find((candidate) => candidate.name === name);
    const filter = resource.list?.filters?.find(
        (candidate) => candidate.id === name && candidate.type !== 'date-range',
    );
    return withCurrency({
        ...data,
        items: data.items.map((item) => {
            const key = item.key;
            const option =
                field?.type === 'select' && key !== undefined && key !== null
                    ? field.options?.find((candidate) => String(candidate.value) === String(key))
                    : undefined;
            return {
                ...item,
                value: amount(item.value),
                ...(option !== undefined && {
                    label: option.label,
                    ...(option.tone !== undefined && { tone: option.tone }),
                }),
                ...(filter !== undefined &&
                    key !== undefined &&
                    key !== null && { url: partHref(read, filter.id, key, basePath) }),
            };
        }),
        total: amountOrNull(data.total),
        other: amountOrNull(data.other),
    });
}

/**
 * A widget on a resource that follows its list (decision 0084): the list's filters and search, under
 * those of the widget's own query, which keep their meaning (a stat of the failed items stays one).
 */
function withListQuery(read: WidgetResource, list: WidgetListQuery): WidgetResource {
    const filter = { ...list.filter, ...read.query.filter };
    const q = read.query.q ?? list.q;
    const query: ListQuery = {
        ...read.query,
        ...(Object.keys(filter).length > 0 && { filter }),
        ...(q !== undefined && q !== '' && { q }),
    };
    return { ...read, query, params: toSearchParams(query) };
}

/**
 * A widget on a resource that follows the period of its overview (decision 0084): the days of the
 * period in the list's `date-range` filter that `settings.period` names.
 */
function withPeriod(read: WidgetResource, filter: string, period: WidgetPeriod): WidgetResource {
    const query: ListQuery = {
        ...read.query,
        filter: { ...read.query.filter, [filter]: { from: period.from, to: period.to } },
    };
    return { ...read, query, params: toSearchParams(query) };
}

/** The first or the last day of the days of a period (`{ from, to }`), `undefined` without them. */
const dayOf = (days: unknown, end: 'from' | 'to'): unknown =>
    typeof days === 'object' && days !== null ? (days as Record<string, unknown>)[end] : undefined;

/**
 * `placeholderData` that keeps the data of the previous query while the next one loads, only when
 * both are for the same days (decision 0084): once the period changes, a widget draws its
 * skeleton, then its error if the next query fails, never the data of another period. `days` are
 * those of the next query, and `daysOf` reads them from the key of the previous one.
 */
function keepWithinPeriod<TData>(days: unknown, daysOf: (key: readonly unknown[]) => unknown) {
    return (
        previous: TData | undefined,
        previousQuery: { queryKey: readonly unknown[] } | undefined,
    ): TData | undefined => {
        const previousDays = previousQuery !== undefined ? daysOf(previousQuery.queryKey) : days;
        return dayOf(previousDays, 'from') === dayOf(days, 'from') &&
            dayOf(previousDays, 'to') === dayOf(days, 'to')
            ? previous
            : undefined;
    };
}

/** The item whose page holds a widget (decision 0123). */
export interface WidgetItem {
    resource: string;
    id: string;
}

/** The summary of a resource that holds a widget, with the current query of its list. */
export interface WidgetSummary {
    resource: string;
    /** The filters and the search of the list, which the widgets that follow it get. */
    query: WidgetListQuery;
}

interface UseWidgetContentOptions {
    widget: Widget;
    /** The dashboard page of the widget: the home page without it, or a summary. */
    page?: string | undefined;
    /** The values of the `params` of its dashboard page, from its path (decision 0120). */
    params?: Readonly<Record<string, string>> | undefined;
    /** The summary of a resource that holds the widget, instead of a page (decision 0084). */
    summary?: WidgetSummary | undefined;
    /** The item whose page holds the widget, instead of a page or a summary (decision 0123). */
    item?: WidgetItem | undefined;
    /** The period chosen in the overview of the widget (decision 0084). */
    period?: WidgetPeriod | null | undefined;
    definition: Definition;
    basePath: string;
    /** The title of an item without one. */
    untitled: (id: string) => string;
    /** The texts that combined widgets write in their data (decision 0089). */
    texts: CombinedTexts;
    /** `false` for a type that nothing draws: its data isn't fetched. */
    enabled?: boolean;
}

/**
 * The content of a widget of the dashboard (decisions 0064, 0084 and 0089): the data of a widget
 * with data of its own, checked against the shape of its type, a `stat` or a `list` from the list
 * of a resource, a `series`, a `breakdown` or a `stat` that sums from its aggregates, or a widget
 * that combines several aggregates. A widget the user can't see (a `403`, a resource they can't
 * list) is hidden, and so is a widget with `settings.hideEmpty` whose data has nothing to show.
 */
export function useWidgetContent(options: UseWidgetContentOptions): WidgetContent {
    const content = useContent(options);
    return content.status === 'ready' &&
        options.widget.settings?.hideEmpty === true &&
        isWidgetDataEmpty(options.widget.type, content.data)
        ? { status: 'hidden' }
        : content;
}

function useContent({
    widget,
    page,
    params,
    summary,
    item,
    period = null,
    definition,
    basePath,
    untitled,
    texts,
    enabled = true,
}: UseWidgetContentOptions): WidgetContent {
    const combined = isCombinedWidget(widget);
    const combinedContent = useCombinedContent({
        widget,
        summary,
        period,
        definition,
        basePath,
        texts,
        enabled,
    });
    const follows = summary !== undefined && followsList(widget, summary.resource);
    const own = getWidgetResource(widget);
    const listed = own !== null && follows ? withListQuery(own, summary.query) : own;
    const periodFilter = widget.settings?.period;
    const read =
        listed !== null && period !== null && typeof periodFilter === 'string'
            ? withPeriod(listed, periodFilter, period)
            : listed;
    const resource =
        read !== null
            ? definition.resources.find((candidate) => candidate.id === read.resource)
            : undefined;
    const canList = resource !== undefined && can(resource.abilities, 'viewAny');
    const aggregate = read?.aggregate ?? null;
    /** The days of the period in the query of a list, `undefined` without one. */
    const listDays = (query: ListQuery | undefined) =>
        typeof periodFilter === 'string' ? query?.filter?.[periodFilter] : undefined;
    // Only what the widget shows of the items (decision 0136)
    const fields =
        resource !== undefined
            ? getWidgetListFields(widget.type, resource, read?.query)
            : undefined;
    const list = useResourceList(
        read?.resource ?? '',
        {
            ...read?.query,
            perPage: widget.type === 'stat' ? 1 : WIDGET_LIST_MAX_ITEMS,
            ...(fields !== undefined && { fields }),
        },
        {
            enabled: enabled && !combined && read !== null && aggregate === null && canList,
            // A widget that follows its list keeps its data while the next query loads, but not
            // the data of another period
            placeholderData: keepWithinPeriod(listDays(read?.query), (key) =>
                listDays(key[4] as ListQuery | undefined),
            ),
        },
    );
    const totals = useResourceAggregate(
        read?.resource ?? '',
        {
            ...(read?.query.filter !== undefined && { filter: read.query.filter }),
            ...(read?.query.q !== undefined && { q: read.query.q }),
            ...(aggregate !== null && { measure: aggregate.measure, group: aggregate.group }),
        },
        { enabled: enabled && !combined && aggregate !== null && canList },
    );
    const ownPeriod = period !== null && periodFilter !== false ? period : undefined;
    const dashboardData = useWidgetData(widget.id, {
        ...(summary !== undefined
            ? { resource: summary.resource, ...(follows && { query: summary.query }) }
            : { page, ...(params !== undefined && { params }) }),
        ...(ownPeriod !== undefined && { period: ownPeriod }),
        enabled: enabled && item === undefined && !readsResources(widget),
        placeholderData: keepWithinPeriod(
            ownPeriod,
            (key) => (key[4] as { period?: unknown } | undefined)?.period,
        ),
    });
    // A widget of the page of an item asks for its data under the item (decision 0123), unless
    // the adapter can't: then it is left out
    const adapter = useDataAdapter();
    const hostRetry = useQueryClient().getDefaultOptions().queries?.retry;
    const ownItemData = item !== undefined && !readsResources(widget);
    const withoutItemData = ownItemData && adapter.getItemWidgetData === undefined;
    const itemData = useItemWidgetData(item?.resource ?? '', item?.id ?? '', widget.id, {
        period: ownPeriod,
        enabled: enabled && ownItemData && !withoutItemData,
        // A source that fails (a `503`) is unavailable for now: the page says so at once, rather
        // than after retries that would ask it again. Other errors retry as the host's client does.
        retry: (failures, error) => {
            if (isApiError(error) && error.status === 503) {
                return false;
            }
            const retry = hostRetry ?? 3;
            return typeof retry === 'function'
                ? retry(failures, error)
                : typeof retry === 'number'
                  ? failures < retry
                  : retry;
        },
        placeholderData: keepWithinPeriod(
            ownPeriod,
            (key) => (key[7] as { period?: unknown } | undefined)?.period,
        ),
    });
    const data = item !== undefined ? itemData : dashboardData;
    if (combinedContent !== null) {
        return combinedContent;
    }
    if (withoutItemData) {
        return { status: 'hidden' };
    }
    const query = read === null ? data : aggregate !== null ? totals : list;
    if (read !== null && !canList) {
        return { status: 'hidden' };
    }
    if (query.error instanceof ForbiddenError) {
        return { status: 'hidden' };
    }
    // About one item, a widget refused for that item (a `404`) is hidden: on the page of an item
    // (decision 0123), and on a dashboard page with params, whose params the backend resolved
    // before its widgets were asked for (decision 0120). Elsewhere, a `404` stays an error. On the
    // page of an item, a source that fails (a `503`) is unavailable.
    const aboutOneItem =
        item !== undefined || (params !== undefined && Object.keys(params).length > 0);
    if (aboutOneItem && read === null && query.data === undefined) {
        if (query.error instanceof NotFoundError) {
            return { status: 'hidden' };
        }
        if (item !== undefined && isApiError(query.error) && query.error.status === 503) {
            return { status: 'unavailable' };
        }
    }
    const retry = () => void query.refetch();
    if (query.data === undefined) {
        return query.isError ? { status: 'error', retry } : { status: 'loading' };
    }
    if (read !== null && resource !== undefined) {
        const options = {
            resource,
            read,
            basePath,
            locale: definition.locale,
            untitled,
            target: targetOf(widget),
            definition,
        };
        if (aggregate !== null) {
            const answer = fromAggregate(widget, totals.data, options);
            return answer !== null ? { status: 'ready', ...answer } : { status: 'error', retry };
        }
        const data = fromList(widget.type, list.data as ListResponse, options);
        return data !== null ? { status: 'ready', data } : { status: 'error', retry };
    }
    // Data in the wrong shape draws the error, not a broken widget
    if (
        isBuiltInWidgetType(widget.type) &&
        checkWidgetData(widget.type, data.data, { maxRows: getTableMaxRows(widget) }).length > 0
    ) {
        return { status: 'error', retry };
    }
    return { status: 'ready', data: data.data };
}
