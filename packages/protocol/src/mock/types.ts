// The options of the mock backend, and what it gives.
import type { ContextValues } from '../context';
import type { WidgetListQuery } from '../dashboards';
import type { WidgetPeriod } from '../periods';
import type { ContextOption, DefinitionInput } from '../schemas';
import type { DashboardPageResponse, EmbedValue, Item } from '../schemas/api';
import type { MockAuthOptions } from './auth';

/** The values of an item, as requests send them. */
export type Values = Record<string, unknown>;

export interface MockBackendOptions {
    /** The definition served by `GET /definition`. Its `api.baseUrl` is the prefix of every route. */
    definition: DefinitionInput;
    /** Initial values of the items, per resource id. Items without an `id` get one. */
    items?: Record<string, Values[]>;
    /**
     * The URL that `POST /resources/{resource}/{id}/preview` returns, for the item with the posted
     * values. Defaults to a `data:` URL of a plain page with the item's values.
     */
    previewUrl?: (context: { resource: string; item: Item }) => string;
    /**
     * The value of `GET /embeds?url=` for a URL, or `null` to refuse it with a `422`. Defaults to
     * a video for YouTube and Vimeo URLs, and a link for other web pages.
     */
    embed?: (url: string) => EmbedValue | null;
    /**
     * The current context, when the definition has `context` (decision 0045). The values of the
     * `Panneau-Context` header are checked against the choices of each param: a value that isn't
     * one is a `403` problem.
     */
    context?: MockContextOptions;
    /**
     * Users and a session, for the `panneau` auth mode: the auth routes answer, guests get a `401`
     * on the other routes, and with `auth.emailVerification`, users whose address isn't verified
     * get its `403` problem (decision 0048). Without it, every request is the user's.
     */
    auth?: MockAuthOptions;
    /**
     * The data of `GET /dashboard/widgets/{widget}?page={page}`, per widget id (decision 0064): the
     * data, a function that returns it for the current context and page, or a `Response` to answer
     * as is (a `403`, a slow or failing widget). It answers the widgets of every dashboard page
     * (decision 0084), and those of the home page without `page`, and with `?resource={resource}`,
     * those of the summary of a resource, whose functions get the filters and the search of the
     * list. Data that doesn't have the shape of a built-in type is a `500` problem that names the
     * wrong keys, as a backend answers it. Widgets without data, built-in widgets on a resource, and
     * widgets that aren't on the page or in the summary are a `404`; `page` and `resource` together,
     * or a wrong period, are a `422`, and the summary of a resource that can't be listed a `403`.
     * Functions get the period of the overview (decision 0084). They also answer
     * `GET /resources/{resource}/{id}/widgets/{widget}`, for the widgets of the page of an item
     * (`show.widgets` of a resource with `"open": "show"`, decision 0123), whose functions get the
     * item: an item that doesn't exist is a `404`, one that can't be viewed a `403`, and every id of
     * a resource whose items don't open their page a `404`.
     */
    widgets?: Record<string, MockWidget>;
    /**
     * The dashboard pages with `params`, per page id (decision 0120): what
     * `GET /dashboard/pages/{page}?params[…]` answers for the values of their params, a function
     * that returns it, `null` for params that name nothing (a `404`), or a `Response` (a `403`).
     * The widgets of the page get the same answer when it isn't a `200`. Without an entry, a page
     * with params answers `{ "title": null }` for any values.
     */
    pages?: Record<string, MockPage>;
    /**
     * Whether something else uses an item, so that it can't be deleted: `delete` skips it with
     * the reason `in_use`, and its `undo` leaves it out. Without it, no item is in use.
     */
    inUse?: (context: { resource: string; item: Item }) => boolean;
    /**
     * The groups of items that go with the items of a resource, by resource id, which its `delete`
     * offers to delete with them (decision 0137): its dry run lists them in `related`, its run
     * deletes those the request names, into their resource's trash, and its `undo` puts them back.
     * The definition declares the resource's `delete` with `"related": true`.
     */
    deletesWith?: Record<string, MockRelatedGroup[]>;
    /**
     * What the steps of the flows of the definition do (decision 0132), by flow id, then step id.
     * Each step's values are checked with the rules of its fields. A step without an entry, or
     * without `resource`, only keeps its values in the run. Runs are kept per user, in memory; a
     * `flow` widget without data of its own in `widgets` answers the user's open run of its flow.
     */
    flows?: Record<string, Record<string, MockFlowStep>>;
}

/** A group of items that go with the items of a resource in the mock backend (decision 0137). */
export interface MockRelatedGroup {
    /** The id of the group: the key of `related` in requests. */
    id: string;
    /** The resource of its items. */
    resource: string;
    /** What its items are. Defaults to the plural label of their resource. */
    label?: string;
    /** Offered checked: its items exist only for the item. */
    checked?: boolean;
    /** Whether an item of `resource` goes with an item of the resource. */
    goesWith: (related: Item, item: Item) => boolean;
    /**
     * Leaves out the items that also go with an item of the resource outside the selection: an
     * event of two orders isn't offered with one of them.
     */
    exclusive?: boolean;
}

/**
 * What a step of a flow does in the mock backend (decision 0132), as `ResourceStep` does in
 * `laravel-panneau`: it creates an item of `resource`, or updates the one the run already holds
 * under the same `item` key.
 */
export interface MockFlowStep {
    /**
     * The resource the step saves into: its values, with those of `with`, are checked with the
     * rules of the resource and saved as an item.
     */
    resource?: string;
    /**
     * The key of the item in the run: the id of the step by default. Steps with the same key save
     * the same item: the first one creates it, the others update it.
     */
    item?: string;
    /**
     * Keeps the values for the item instead of saving them: the next step that saves the same item
     * creates it with them (a flow that collects, then saves).
     */
    collect?: boolean;
    /** Values that the user doesn't see, set from the run: the id of the item of an earlier step. */
    with?: (run: MockFlowRunView) => Values;
    /** The starting values of the step when the run reaches it: a title made from an earlier step. */
    values?: (run: MockFlowRunView) => Values;
}

/** What the functions of a step of a flow of the mock backend read of its run. */
export interface MockFlowRunView {
    /** The item that a step saved under a key, as it is now. */
    item: (key: string) => Item | undefined;
    /** The values a step was submitted with: `{}` before. */
    values: (step: string) => Values;
}

/** The data of a widget in the mock backend: its data, or what answers it. */
export type MockWidget =
    | Response
    | Record<string, unknown>
    | ((
          context: MockWidgetContext,
      ) => Response | Record<string, unknown> | Promise<Response | Record<string, unknown>>);

/** A dashboard page with params in the mock backend: what it answers for their values. */
export type MockPage =
    | Response
    | DashboardPageResponse
    | null
    | ((context: {
          params: Readonly<Record<string, string>>;
          context: ContextValues;
      }) => Response | DashboardPageResponse | null);

/** What the function of a widget of the mock backend gets. */
export interface MockWidgetContext {
    /** The values of the context of the request. */
    context: ContextValues;
    /**
     * The page of the dashboard of the widget: `home` without `page` in the request, `null` for a
     * widget of a summary.
     */
    page: string | null;
    /**
     * The resource whose summary holds the widget, or `null` for a widget of a dashboard page or
     * of the page of an item.
     */
    resource: string | null;
    /**
     * The item whose page holds the widget (decision 0123), found and authorized as for
     * `GET /resources/{resource}/{id}`, or `null` for a widget of a dashboard page or a summary.
     */
    item: { resource: string; data: Item } | null;
    /** In a summary: the filters and the search of the list (`filter[…]`, `q`). Empty otherwise. */
    query: WidgetListQuery;
    /** The period of the overview (`period[option]`, `period[from]`, `period[to]`), or `null`. */
    period: WidgetPeriod | null;
    /** The values of the params of the dashboard page (decision 0120): `{}` without any. */
    params: Readonly<Record<string, string>>;
    /** The current items of a resource, in the context. */
    items: (resource: string) => Item[];
}

/** How the mock backend answers the context of its definition (decision 0045). */
export interface MockContextOptions {
    /**
     * Every choice of a param without inline `options`, for the values of the params before it.
     * `GET /context/{name}/options?q=` gives the first 20 whose label matches `q`.
     */
    options?: (name: string, before: ContextValues) => ContextOption[];
    /** Whether an item of a resource is in the context, for lists, items, actions and search. */
    scope?: (resource: string, item: Item, values: ContextValues) => boolean;
}

export interface MockBackend {
    /** A `fetch`-compatible function that answers protocol requests. */
    fetch: (input: string | URL | Request, init?: RequestInit) => Promise<Response>;
    /** The current items of a resource. */
    items: (resource: string) => Item[];
}
