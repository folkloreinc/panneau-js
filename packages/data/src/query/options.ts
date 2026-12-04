import {
    type DataTag,
    type QueryKey,
    type UseQueryOptions,
    keepPreviousData,
    queryOptions,
} from '@tanstack/react-query';

import type {
    AggregateRequest,
    DashboardPageResponse,
    Definition,
    Item,
    ListQuery,
    ListResponse,
    PreviewResponse,
    SearchResponse,
    WidgetPeriod,
} from '@panneau/protocol';

import type { DataAdapter, Values } from '../adapter';
import { type SearchKeyOptions, type WidgetKeyOptions, queryKeys } from './keys';

/**
 * Query options made by the `*QueryOptions()` functions. Their key is tagged with the type of the
 * data, so `queryClient.getQueryData(options.queryKey)` is typed.
 */
export type DataQueryOptions<TData, TKey extends QueryKey> = UseQueryOptions<
    TData,
    Error,
    TData,
    TKey
> & { queryKey: DataTag<TKey, TData, Error> };

/**
 * Query options of the definition, for `useQuery()`, prefetching or route loaders. Pass the
 * current context when the adapter sends one (`DataAdapterProvider`'s `context`).
 */
export function definitionQueryOptions(
    adapter: DataAdapter,
    context?: string,
): DataQueryOptions<Definition, ReturnType<typeof queryKeys.definition>> {
    return queryOptions({
        queryKey: queryKeys.definition(context),
        queryFn: ({ signal }) => adapter.getDefinition({ signal }),
        // The definition only changes with the user or the deployment.
        staleTime: Infinity,
    });
}

/**
 * How long lists and items stay fresh: coming back to the tab or to a page within this time
 * doesn't fetch them again. The mutations of the hooks and the results of actions invalidate them
 * (`invalidateLists()`, `invalidateActionResult()`).
 */
const ITEMS_STALE_TIME = 30_000;

/**
 * Query options of a page of items. The previous page stays shown while the next one loads. Fresh
 * for 30 seconds.
 */
export function resourceListQueryOptions(
    adapter: DataAdapter,
    resource: string,
    query: ListQuery = {},
): DataQueryOptions<ListResponse, ReturnType<typeof queryKeys.list>> {
    return queryOptions({
        queryKey: queryKeys.list(resource, query),
        queryFn: ({ signal }) => adapter.list(resource, query, { signal }),
        placeholderData: keepPreviousData,
        staleTime: ITEMS_STALE_TIME,
    });
}

/** Query options of one item. Fresh for 30 seconds. */
export function resourceItemQueryOptions(
    adapter: DataAdapter,
    resource: string,
    id: string,
): DataQueryOptions<Item, ReturnType<typeof queryKeys.item>> {
    return queryOptions({
        queryKey: queryKeys.item(resource, id),
        queryFn: ({ signal }) => adapter.get(resource, id, { signal }),
        staleTime: ITEMS_STALE_TIME,
    });
}

/**
 * Query options of the header of an item (decision 0123): what the header of its page needs, for
 * the page of an item without its fields. Without `getItemHeader()` in the adapter, the whole item,
 * under its own key. Fresh for 30 seconds.
 */
export function itemHeaderQueryOptions(
    adapter: DataAdapter,
    resource: string,
    id: string,
): DataQueryOptions<Item, readonly unknown[]> {
    const getItemHeader = adapter.getItemHeader?.bind(adapter);
    return queryOptions<Item, Error, Item, readonly unknown[]>({
        queryKey:
            getItemHeader !== undefined
                ? queryKeys.itemHeader(resource, id)
                : queryKeys.item(resource, id),
        queryFn: ({ signal }) =>
            getItemHeader !== undefined
                ? getItemHeader(resource, id, { signal })
                : adapter.get(resource, id, { signal }),
        staleTime: ITEMS_STALE_TIME,
    });
}

/**
 * Query options of the iframe preview of an item: a short-lived URL of its page on the site,
 * rendered with `values` (`{}` for the saved item). The previous URL stays while the next one
 * loads, so the iframe doesn't blink. Fails when the adapter has no `previewItem()`.
 */
export function itemPreviewQueryOptions(
    adapter: DataAdapter,
    resource: string,
    id: string,
    values: Values = {},
): DataQueryOptions<PreviewResponse, ReturnType<typeof queryKeys.itemPreview>> {
    return queryOptions({
        queryKey: queryKeys.itemPreview(resource, id, values),
        queryFn: ({ signal }) => {
            if (adapter.previewItem === undefined) {
                throw new Error('The data adapter has no previewItem().');
            }
            return adapter.previewItem(resource, id, values, { signal });
        },
        placeholderData: keepPreviousData,
        // Preview URLs are signed for a short time: a new one when the panel opens again later.
        staleTime: 60_000,
    });
}

/**
 * Query options of the global search (decision 0029): every searchable resource, or those of
 * `resources`, `limit` items each. The previous results stay while the next ones load. Debounce
 * `q`, and only enable the query from 2 characters.
 */
export function searchQueryOptions(
    adapter: DataAdapter,
    q: string,
    { limit, resources }: SearchKeyOptions = {},
): DataQueryOptions<SearchResponse, ReturnType<typeof queryKeys.search>> {
    const options: SearchKeyOptions = {
        ...(limit !== undefined && { limit }),
        ...(resources !== undefined && { resources }),
    };
    return queryOptions({
        queryKey: queryKeys.search(q, options),
        queryFn: ({ signal }) => adapter.search(q, { ...options, signal }),
        placeholderData: keepPreviousData,
        staleTime: 30_000,
    });
}

/**
 * Query options of the data of a widget of a dashboard, with data of its own (decision 0064): the
 * shape of its type, unchecked. Widgets on a resource read its list instead. `page` is the
 * dashboard page of the widget (decision 0084), the home page without it; `resource` the resource
 * whose summary holds it, with `query`, the filters and the search of its list; `period` the
 * period of its overview.
 */
export function widgetDataQueryOptions(
    adapter: DataAdapter,
    widget: string,
    { page, resource, query, period, params }: WidgetKeyOptions = {},
): DataQueryOptions<unknown, ReturnType<typeof queryKeys.widget>> {
    const request = {
        ...(page !== undefined && { page }),
        ...(params !== undefined && Object.keys(params).length > 0 && { params }),
        ...(resource !== undefined && { resource }),
        ...(query !== undefined && { query }),
        ...(period !== undefined && { period }),
    };
    return queryOptions({
        queryKey: queryKeys.widget(widget, request),
        queryFn: ({ signal }) => adapter.getWidgetData(widget, { signal, ...request }),
        // The dashboard is a glance: a minute old is fresh enough when the user comes back to it.
        staleTime: 60_000,
    });
}

/**
 * Query options of the data of a widget of the page of an item, with data of its own (decision
 * 0123): the shape of its type, unchecked, keyed under the item. `period` is the period of the
 * page. Without `getItemWidgetData()` in the adapter, it fails: the page of an item leaves out
 * such widgets.
 */
export function itemWidgetDataQueryOptions(
    adapter: DataAdapter,
    resource: string,
    id: string,
    widget: string,
    { period }: { period?: WidgetPeriod | undefined } = {},
): DataQueryOptions<unknown, ReturnType<typeof queryKeys.itemWidget>> {
    return queryOptions({
        queryKey: queryKeys.itemWidget(resource, id, widget, { period }),
        queryFn: ({ signal }) =>
            adapter.getItemWidgetData !== undefined
                ? adapter.getItemWidgetData(resource, id, widget, {
                      signal,
                      ...(period !== undefined && { period }),
                  })
                : Promise.reject(new Error('The data adapter has no getItemWidgetData().')),
        // As the dashboard: a minute old is fresh enough when the user comes back to the item
        staleTime: 60_000,
    });
}

/**
 * Query options of a dashboard page with params, for their values (decision 0120): its title, or
 * a `NotFoundError` or a `ForbiddenError` when the backend can't find what they name or the user
 * can't view it. Without `getDashboardPage()` in the adapter, no title.
 */
export function dashboardPageQueryOptions(
    adapter: DataAdapter,
    page: string,
    params: Readonly<Record<string, string>> = {},
): DataQueryOptions<DashboardPageResponse, ReturnType<typeof queryKeys.dashboardPage>> {
    return queryOptions({
        queryKey: queryKeys.dashboardPage(page, params),
        // Without `getDashboardPage()`, the page has its label, and its widgets answer for it
        queryFn: ({ signal }) =>
            adapter.getDashboardPage !== undefined
                ? adapter.getDashboardPage(page, { params, signal })
                : Promise.resolve({ title: null }),
        staleTime: 60_000,
    });
}

/**
 * Query options of the aggregates of a resource (decision 0084): a count or a sum of its list, in
 * the shape of a `stat`, a `series` or a `breakdown`, unchecked. The previous answer stays while
 * the next one loads. Fails when the adapter has no `getResourceAggregate()`.
 */
export function resourceAggregateQueryOptions(
    adapter: DataAdapter,
    resource: string,
    request: AggregateRequest = {},
): DataQueryOptions<unknown, ReturnType<typeof queryKeys.aggregate>> {
    return queryOptions({
        queryKey: queryKeys.aggregate(resource, request),
        queryFn: ({ signal }) => {
            if (adapter.getResourceAggregate === undefined) {
                throw new Error('The data adapter has no getResourceAggregate().');
            }
            return adapter.getResourceAggregate(resource, request, { signal });
        },
        placeholderData: keepPreviousData,
    });
}
