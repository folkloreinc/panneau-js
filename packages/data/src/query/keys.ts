import {
    type AggregateRequest,
    HOME_PAGE,
    type ListQuery,
    type WidgetDataRequest,
    type WidgetPeriod,
} from '@panneau/protocol';

/**
 * What the data of a widget is keyed by besides its id: its dashboard page, or the resource whose
 * summary holds it, with the filters and the search of the list (decision 0084).
 */
export type WidgetKeyOptions = WidgetDataRequest;

/** What a search is keyed by besides its query: its `limit` and `resources`. */
export interface SearchKeyOptions {
    limit?: number;
    resources?: readonly string[];
}

/**
 * Query keys of the hooks, to read, prefetch or invalidate their data with the query client.
 * Keys are nested: invalidating `queryKeys.resource('pages')` covers its lists and items.
 */
export const queryKeys = {
    all: ['panneau'] as const,
    /**
     * The definition, with the current context (the value of the `Panneau-Context` header) when
     * there is one: each context has its own definition.
     */
    definition: (context?: string) =>
        context === undefined
            ? (['panneau', 'definition'] as const)
            : (['panneau', 'definition', context] as const),
    resource: (resource: string) => ['panneau', 'resources', resource] as const,
    lists: (resource: string) => ['panneau', 'resources', resource, 'list'] as const,
    list: (resource: string, query: ListQuery = {}) =>
        ['panneau', 'resources', resource, 'list', query] as const,
    /** The aggregates of a resource: its lists invalidate them too, when its items change. */
    aggregates: (resource: string) => ['panneau', 'resources', resource, 'aggregate'] as const,
    aggregate: (resource: string, request: AggregateRequest = {}) =>
        ['panneau', 'resources', resource, 'aggregate', request] as const,
    items: (resource: string) => ['panneau', 'resources', resource, 'item'] as const,
    item: (resource: string, id: string) => ['panneau', 'resources', resource, 'item', id] as const,
    /**
     * The header of an item (decision 0123), under the item's key: invalidating the item refreshes
     * it.
     */
    itemHeader: (resource: string, id: string) =>
        ['panneau', 'resources', resource, 'item', id, 'header'] as const,
    /**
     * A widget of the page of an item (decision 0123), under the item's key: invalidating the item
     * (a save, an action) refreshes its widgets, and removing it removes them. With a period, by
     * it too.
     */
    itemWidget: (
        resource: string,
        id: string,
        widget: string,
        { period }: { period?: WidgetPeriod | undefined } = {},
    ) =>
        [
            'panneau',
            'resources',
            resource,
            'item',
            id,
            'widgets',
            widget,
            { ...(period !== undefined && { period }) },
        ] as const,
    /**
     * The item with only the fields that a reference to it shows (decision 0136), as relation
     * fields ask for it: under the item's key, so that invalidating or removing the item covers
     * it, and never in its place, which a form would read as the whole item.
     */
    itemReference: (resource: string, id: string) =>
        ['panneau', 'resources', resource, 'item', id, 'reference'] as const,
    /** Under the item's key: refetching or invalidating the item refreshes its preview. */
    itemPreview: (resource: string, id: string, values: Record<string, unknown> = {}) =>
        ['panneau', 'resources', resource, 'item', id, 'preview', values] as const,
    /** Under `['panneau', 'search']`: invalidating it refreshes every search. */
    search: (q: string, options: SearchKeyOptions = {}) =>
        ['panneau', 'search', q, options] as const,
    /** The current user's account, and under it their two-factor authentication. */
    account: () => ['panneau', 'account'] as const,
    twoFactor: () => ['panneau', 'account', 'two-factor'] as const,
    passkeys: () => ['panneau', 'account', 'passkeys'] as const,
    /** The connections of the user to the MCP server (decision 0113). */
    connections: () => ['panneau', 'account', 'connections'] as const,
    /**
     * Under `['panneau', 'dashboard']`: invalidating it refreshes every widget, of every page and
     * summary. Without a page, the widget of the home page. In a summary, keyed by its resource
     * and the filters and the search of the list, without the page. With a period, by it too.
     */
    widget: (
        widget: string,
        { page = HOME_PAGE, resource, query = {}, period, params }: WidgetKeyOptions = {},
    ) =>
        [
            'panneau',
            'dashboard',
            'widgets',
            widget,
            {
                ...(resource !== undefined
                    ? {
                          resource,
                          query: {
                              ...(query.filter !== undefined && { filter: query.filter }),
                              ...(query.q !== undefined && { q: query.q }),
                          },
                      }
                    : {
                          page,
                          ...(params !== undefined &&
                              Object.keys(params).length > 0 && { params: { ...params } }),
                      }),
                ...(period !== undefined && { period }),
            },
        ] as const,
    /** A dashboard page with params, for their values (decision 0120), under the dashboard. */
    dashboardPage: (page: string, params: Readonly<Record<string, string>> = {}) =>
        ['panneau', 'dashboard', 'pages', page, { ...params }] as const,
    actionRuns: () => ['panneau', 'actions', 'runs'] as const,
    /** Everything about guided flows (decision 0132): their runs. */
    flows: () => ['panneau', 'flows'] as const,
    /** The user's open runs, of every flow or of one. */
    openFlowRuns: (flow?: string) =>
        flow === undefined
            ? (['panneau', 'flows', 'open'] as const)
            : (['panneau', 'flows', 'open', flow] as const),
    flowRun: (flow: string, run: string) => ['panneau', 'flows', flow, 'runs', run] as const,
    actionRun: (id: string) => ['panneau', 'actions', 'runs', id] as const,
};
