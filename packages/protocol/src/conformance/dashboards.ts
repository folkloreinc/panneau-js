import { getAggregateWidgetType, parseAggregateGroup, toAggregateParams } from '../aggregates';
import {
    HOME_PAGE,
    getDashboardPages,
    getDashboardPeriod,
    getDashboardWidgets,
    getItemHeaderKeys,
    getSummaryResources,
    getSummaryWidgets,
    toWidgetDataParams,
} from '../dashboards';
import { type WidgetPeriod, getDefaultPeriod, getPeriodRange } from '../periods';
import { ITEM_TYPE_KEY } from '../resourceTypes';
import { type Definition, FlowWidgetDataSchema, type Widget, widgetDataSchemas } from '../schemas';
import { ItemResponseSchema, ListResponseSchema } from '../schemas/api';
import {
    FLOW_WIDGET_TYPE,
    WIDGET_LIST_MAX_ITEMS,
    followsPeriod,
    getTableMaxRows,
    getWidgetAggregates,
    getWidgetResource,
    isBuiltInWidgetType,
    isCombinedWidget,
    readsResources,
} from '../widgets';
import { type Check, UNKNOWN } from './check';
import { type ConformanceRun } from './run';

/**
 * The data of a built-in widget against the schema of its type, and the rows of a `table` against
 * its `settings.maxRows` (decision 0128), which a schema can't check.
 */
function expectWidgetData(check: Check, widget: Widget, body: unknown, label: string) {
    if (widget.type === FLOW_WIDGET_TYPE) {
        check.expectSchema(FlowWidgetDataSchema, body, label);
        return;
    }
    if (!isBuiltInWidgetType(widget.type)) {
        return;
    }
    const data = check.expectSchema(widgetDataSchemas[widget.type], body, label);
    const maxRows = getTableMaxRows(widget);
    if (widget.type === 'table' && data !== null && maxRows !== null) {
        const { rows } = data as { rows: unknown[] };
        check.expect(
            rows.length <= maxRows,
            `${label} has ${rows.length} rows, more than the ${maxRows} of its \`maxRows\`${widget.settings?.maxRows === undefined ? ' (the default)' : ''}.`,
        );
    }
}

/** How many items of a list the widgets of the page of an item are asked for. */
const ITEMS_TO_TRY = 5;

/**
 * The dashboards and the summaries, and the period of an overview (decisions 0064 and 0084).
 */
export async function checkDashboards(ctx: ConformanceRun): Promise<void> {
    const { request, run } = ctx;
    const { definition } = ctx.state;

    // The dashboards and the summaries (decisions 0064 and 0084): the data of the widgets with data
    // of their own on each dashboard page and in the summary of each resource, the lists that feed
    // the widgets on a resource, and a widget that isn't on a page or in a summary.
    // Not the pages with params (decision 0120): the kit doesn't know what their values name.
    const dashboardPages = () => {
        const current = definition as Definition | null;
        return current !== null
            ? getDashboardPages(current).filter(
                  (page) => (current.pages?.[page]?.params ?? []).length === 0,
              )
            : [];
    };
    const summaryResources = () => {
        const current = definition as Definition | null;
        return current !== null ? getSummaryResources(current) : [];
    };
    /** Where a widget is: a dashboard page, or the summary of a resource. */
    type WidgetPlace =
        { page: string; resource?: undefined } | { resource: string; page?: undefined };
    const widgets = (): { place: WidgetPlace; widget: Widget }[] => [
        ...dashboardPages().flatMap((page) =>
            getDashboardWidgets(definition as Definition, page).map((widget) => ({
                place: { page },
                widget,
            })),
        ),
        ...summaryResources().flatMap((resource) =>
            getSummaryWidgets(definition as Definition, resource).map((widget) => ({
                place: { resource },
                widget,
            })),
        ),
    ];
    // The home page's widgets without `page`, as clients ask for them
    const widgetPath = (id: string, place: WidgetPlace & { period?: WidgetPeriod }) => {
        const search = toWidgetDataParams(place).toString();
        return `/dashboard/widgets/${encodeURIComponent(id)}${search !== '' ? `?${search}` : ''}`;
    };
    const placeName = (place: WidgetPlace) =>
        place.resource !== undefined
            ? `the summary of "${place.resource}"`
            : place.page !== HOME_PAGE
              ? `the page "${place.page}"`
              : 'the home page';
    const widgetName = (id: string, place: WidgetPlace) =>
        place.resource !== undefined || place.page !== HOME_PAGE
            ? `"${id}" of ${placeName(place)}`
            : `"${id}"`;

    await run(
        'dashboard.widgets',
        'GET /dashboard/widgets/{widget} answers each widget in the shape of its type',
        async (check) => {
            const own = widgets().filter(({ widget }) => !readsResources(widget));
            if (own.length === 0) {
                check.skip('No dashboard or summary has a widget with data of its own.');
                return;
            }
            for (const { place, widget } of own) {
                const name = widgetName(widget.id, place);
                const reply = await request(widgetPath(widget.id, place));
                // A widget the user can't see right now: the client hides it
                if (reply.status === 403) {
                    check.expectProblem(reply, 403);
                    continue;
                }
                if (
                    !check.expect(
                        reply.status === 200,
                        `Widget ${name}: expected status 200, got ${reply.status}.`,
                    )
                ) {
                    continue;
                }
                if (isBuiltInWidgetType(widget.type)) {
                    expectWidgetData(
                        check,
                        widget,
                        reply.body,
                        `The data of the ${widget.type} ${name}`,
                    );
                } else {
                    check.expect(
                        reply.body !== null &&
                            typeof reply.body === 'object' &&
                            !Array.isArray(reply.body),
                        `The data of the widget ${name} must be an object.`,
                    );
                }
            }
        },
    );

    await run(
        'dashboard.widgets.resource',
        'The lists and the aggregates of the widgets on a resource answer their query, with a total for a stat',
        async (check) => {
            const onResource = widgets().flatMap(({ place, widget }) => {
                const read = getWidgetResource(widget);
                return read !== null && !isCombinedWidget(widget) ? [{ place, widget, read }] : [];
            });
            // The widgets that combine several aggregates (decision 0089): each of their reads
            const combined = widgets().flatMap(({ place, widget }) =>
                getWidgetAggregates(widget).map((read) => ({ place, widget, read })),
            );
            for (const { place, widget, read } of combined) {
                const name = widgetName(widget.id, place);
                const params = toAggregateParams({
                    ...(read.query.filter !== undefined && { filter: read.query.filter }),
                    ...(read.query.q !== undefined && { q: read.query.q }),
                    measure: read.measure,
                    group: read.group,
                });
                const reply = await request(
                    `/resources/${encodeURIComponent(read.resource)}/aggregate?${params.toString()}`,
                );
                if (reply.status === 403) {
                    check.expectProblem(reply, 403);
                    continue;
                }
                if (
                    !check.expect(
                        reply.status === 200,
                        `Widget ${name}: expected status 200 from the aggregate of "${read.resource}" (${read.role}), got ${reply.status}.`,
                    )
                ) {
                    continue;
                }
                const type = getAggregateWidgetType(
                    read.group !== null ? parseAggregateGroup(read.group) : null,
                );
                check.expectSchema(
                    widgetDataSchemas[type],
                    reply.body,
                    `The aggregate of the widget ${name} (${read.role} of "${read.resource}")`,
                );
            }
            if (onResource.length === 0 && combined.length === 0) {
                check.skip('No dashboard or summary has a widget on a resource.');
                return;
            }
            for (const { place, widget, read } of onResource) {
                const name = widgetName(widget.id, place);
                const reads = read.aggregate !== null ? 'aggregate' : 'list';
                const params =
                    read.aggregate !== null
                        ? toAggregateParams({ ...read.query, ...read.aggregate })
                        : new URLSearchParams(read.params);
                if (read.aggregate === null) {
                    params.set(
                        'perPage',
                        widget.type === 'stat' ? '1' : String(WIDGET_LIST_MAX_ITEMS),
                    );
                }
                const reply = await request(
                    `/resources/${encodeURIComponent(read.resource)}${read.aggregate !== null ? '/aggregate' : ''}?${params.toString()}`,
                );
                // A resource the user can't read: the client hides the widget
                if (reply.status === 403) {
                    check.expectProblem(reply, 403);
                    continue;
                }
                if (
                    !check.expect(
                        reply.status === 200,
                        `Widget ${name}: expected status 200 from its ${reads}, got ${reply.status}.`,
                    )
                ) {
                    continue;
                }
                if (read.aggregate !== null) {
                    const type = getAggregateWidgetType(
                        read.aggregate.group !== null
                            ? parseAggregateGroup(read.aggregate.group)
                            : null,
                    );
                    check.expect(
                        type === widget.type,
                        `The ${widget.type} ${name} reads aggregates in the shape of a ${type}.`,
                    );
                    check.expectSchema(
                        widgetDataSchemas[type],
                        reply.body,
                        `The aggregate of the widget ${name}`,
                    );
                    continue;
                }
                const list = check.expectSchema(
                    ListResponseSchema,
                    reply.body,
                    `The list of the widget ${name}`,
                );
                if (list !== null && widget.type === 'stat') {
                    check.expect(
                        typeof (list.meta as { total?: unknown }).total === 'number',
                        `The list of the stat ${name} has no meta.total to count.`,
                    );
                }
            }
        },
    );

    // The period of an overview (decision 0084): the widgets with data of their own that follow it
    // answer with its parameters, and a wrong period is a 422.
    const placePeriod = (place: WidgetPlace) => {
        const current = definition as Definition;
        return place.resource !== undefined
            ? current.resources.find(({ id }) => id === place.resource)?.summary?.period
            : getDashboardPeriod(current, place.page);
    };
    await run(
        'dashboard.widgets.period',
        'GET /dashboard/widgets/{widget} answers the widgets that follow the period of their overview with its parameters',
        async (check) => {
            const following = widgets().flatMap(({ place, widget }) => {
                const period = placePeriod(place);
                const option = period !== undefined ? getDefaultPeriod(period) : null;
                return !readsResources(widget) &&
                    option !== null &&
                    followsPeriod(widget, place.resource)
                    ? [{ place, widget, period: { option, ...getPeriodRange(option) } }]
                    : [];
            });
            const first = following[0];
            if (first === undefined) {
                check.skip(
                    'No dashboard or summary with a period has a widget with data of its own that follows it.',
                );
                return;
            }
            for (const { place, widget, period } of following) {
                const name = widgetName(widget.id, place);
                const reply = await request(widgetPath(widget.id, { ...place, period }));
                if (reply.status === 403) {
                    check.expectProblem(reply, 403);
                    continue;
                }
                if (
                    check.expect(
                        reply.status === 200,
                        `Widget ${name} for the period ${period.option}: expected status 200, got ${reply.status}.`,
                    ) &&
                    isBuiltInWidgetType(widget.type)
                ) {
                    expectWidgetData(
                        check,
                        widget,
                        reply.body,
                        `The data of the ${widget.type} ${name} for the period ${period.option}`,
                    );
                }
            }
            const wrong = await request(
                `${widgetPath(first.widget.id, first.place)}${first.place.resource !== undefined || first.place.page !== HOME_PAGE ? '&' : '?'}period%5Boption%5D=decade&period%5Bfrom%5D=2026-01-01&period%5Bto%5D=2026-12-31`,
            );
            if (
                check.expect(
                    wrong.status === 422,
                    `Widget ${widgetName(first.widget.id, first.place)} for the period "decade": expected status 422, got ${wrong.status}.`,
                )
            ) {
                check.expectProblem(wrong, 422);
            }
        },
    );

    await run(
        'dashboard.widgets.unknown',
        'A widget that is not on a dashboard page or in a summary of the user is a 404 problem',
        async (check) => {
            const pages = dashboardPages();
            const summaries = summaryResources();
            if (pages.length === 0 && summaries.length === 0) {
                check.skip('The definition has no dashboard and no summary.');
                return;
            }
            const expectStatus = async (path: string, what: string, status: 404 | 422) => {
                const reply = await request(path);
                if (
                    check.expect(
                        reply.status === status,
                        `${what}: expected status ${status}, got ${reply.status}.`,
                    )
                ) {
                    check.expectProblem(reply, status);
                }
            };
            const expectMissing = (path: string, what: string) => expectStatus(path, what, 404);
            const places: WidgetPlace[] = [
                ...pages.map((page) => ({ page })),
                ...summaries.map((resource) => ({ resource })),
            ];
            for (const place of places) {
                await expectMissing(
                    widgetPath(UNKNOWN, place),
                    `An unknown widget of ${placeName(place)}`,
                );
            }
            // Page by page and summary by summary (decision 0084): a widget asked for on a page that
            // doesn't exist, or on another dashboard page or summary than its own. Widgets with
            // data of their own first: the others are a 404 anywhere.
            const all = widgets().sort(
                (a, b) => Number(readsResources(a.widget)) - Number(readsResources(b.widget)),
            );
            const first = all[0];
            if (first === undefined) {
                return;
            }
            // A widget is on a page or in a summary: both are a 422
            const summarized = all.find(
                ({ place, widget }) => place.resource !== undefined && !readsResources(widget),
            );
            if (summarized?.place.resource !== undefined) {
                await expectStatus(
                    `${widgetPath(summarized.widget.id, summarized.place)}&page=${HOME_PAGE}`,
                    `Widget ${widgetName(summarized.widget.id, summarized.place)} with both a page and a resource`,
                    422,
                );
            }
            if (places.length === 1 && first.place.page === HOME_PAGE) {
                return;
            }
            await expectMissing(
                `/dashboard/widgets/${encodeURIComponent(first.widget.id)}?page=${UNKNOWN}`,
                `Widget ${widgetName(first.widget.id, first.place)} on an unknown page`,
            );
            for (const place of places) {
                const ids = new Set(
                    (place.resource !== undefined
                        ? getSummaryWidgets(definition as Definition, place.resource)
                        : getDashboardWidgets(definition as Definition, place.page)
                    ).map(({ id }) => id),
                );
                const elsewhere = all.find(({ widget }) => !ids.has(widget.id));
                if (elsewhere !== undefined) {
                    await expectMissing(
                        widgetPath(elsewhere.widget.id, place),
                        `Widget ${widgetName(elsewhere.widget.id, elsewhere.place)} on ${placeName(place)}`,
                    );
                }
            }
        },
    );

    await run(
        'dashboard.pages.params',
        'A dashboard page with params, or its widgets, asked for without them, and a page without params asked for with some, are a 404 problem (decision 0120)',
        async (check) => {
            const current = definition as Definition | null;
            const all = current !== null ? getDashboardPages(current) : [];
            const withParams = all.filter(
                (page) => (current?.pages?.[page]?.params ?? []).length > 0,
            );
            const without = all.filter(
                (page) => page !== HOME_PAGE && (current?.pages?.[page]?.params ?? []).length === 0,
            );
            if (withParams.length === 0 && without.length === 0) {
                check.skip('The definition has no dashboard page other than home.');
                return;
            }
            const expectMissing = async (path: string, what: string) => {
                const reply = await request(path);
                if (
                    check.expect(
                        reply.status === 404,
                        `${what}: expected status 404, got ${reply.status}.`,
                    )
                ) {
                    check.expectProblem(reply, 404);
                }
            };
            for (const page of withParams) {
                await expectMissing(
                    `/dashboard/pages/${encodeURIComponent(page)}`,
                    `The page ${page} without its params`,
                );
                const widget = getDashboardWidgets(current as Definition, page).find(
                    (candidate) => !readsResources(candidate),
                );
                if (widget !== undefined) {
                    await expectMissing(
                        `/dashboard/widgets/${encodeURIComponent(widget.id)}?page=${encodeURIComponent(page)}`,
                        `Widget ${widget.id} of ${page} without its params`,
                    );
                }
            }
            for (const page of without) {
                await expectMissing(
                    `/dashboard/pages/${encodeURIComponent(page)}?params%5Bid%5D=1`,
                    `The page ${page}, which has no params, with params`,
                );
                const widget = getDashboardWidgets(current as Definition, page).find(
                    (candidate) => !readsResources(candidate),
                );
                if (widget !== undefined) {
                    await expectMissing(
                        `/dashboard/widgets/${encodeURIComponent(widget.id)}?page=${encodeURIComponent(page)}&params%5Bid%5D=1`,
                        `Widget ${widget.id} of ${page}, which has no params, with params`,
                    );
                }
            }
        },
    );

    await run(
        'item.widgets',
        'GET /resources/{resource}/{id}/widgets/{widget} answers the widgets of the page of an item in the shape of their type, and a 404 problem for a missing item or widget (decision 0123)',
        async (check) => {
            const current = definition as Definition | null;
            const shown = (current?.resources ?? []).filter((resource) => resource.open === 'show');
            if (shown.length === 0) {
                check.skip('No resource opens its items in their page (`"open": "show"`).');
                return;
            }
            for (const resource of shown) {
                const base = `/resources/${encodeURIComponent(resource.id)}`;
                const own = (resource.show?.widgets ?? []).filter(
                    (widget) => !readsResources(widget),
                );
                const option =
                    resource.show?.period !== undefined
                        ? getDefaultPeriod(resource.show.period)
                        : null;
                // The period of the page, for the widgets that follow it, as clients send it
                const widgetPath = (id: string, widget?: Widget) => {
                    const search =
                        option !== null && (widget === undefined || followsPeriod(widget))
                            ? toWidgetDataParams({
                                  period: { option, ...getPeriodRange(option) },
                              }).toString()
                            : '';
                    return `${id}/widgets/${encodeURIComponent(widget?.id ?? UNKNOWN)}${search !== '' ? `?${search}` : ''}`;
                };
                // An item that doesn't exist: a 404, whatever the widget
                const missing = await request(`${base}/${widgetPath(UNKNOWN, own[0])}`);
                if (
                    check.expect(
                        missing.status === 404,
                        `A widget of a missing item of "${resource.id}": expected status 404, got ${missing.status}.`,
                    )
                ) {
                    check.expectProblem(missing, 404);
                }
                // Items of its list, when the user can list it
                if (resource.abilities?.viewAny === false) {
                    continue;
                }
                const list = await request(`${base}?perPage=${ITEMS_TO_TRY}`);
                const items =
                    list.status === 200
                        ? (ListResponseSchema.safeParse(list.body).data?.data ?? [])
                        : [];
                const first = items[0];
                if (first === undefined) {
                    continue;
                }
                const unknown = await request(
                    `${base}/${widgetPath(encodeURIComponent(first.id))}`,
                );
                if (
                    check.expect(
                        unknown.status === 404,
                        `A widget that "${resource.id}" doesn't declare: expected status 404, got ${unknown.status}.`,
                    )
                ) {
                    check.expectProblem(unknown, 404);
                }
                // Whether any widget answered something else than a 404: a backend without the
                // route answers 404 to every request, which each widget allows
                let answered = false;
                for (const item of items) {
                    const itemPath = `${base}/${encodeURIComponent(item.id)}`;
                    for (const widget of own) {
                        const name = `"${widget.id}" of the page of ${itemPath}`;
                        const reply = await request(
                            `${base}/${widgetPath(encodeURIComponent(item.id), widget)}`,
                        );
                        answered ||= reply.status !== 404;
                        // Refused for this item, or a source that fails right now: a problem
                        if ([403, 404, 503].includes(reply.status)) {
                            check.expectProblem(reply, reply.status);
                            continue;
                        }
                        if (
                            !check.expect(
                                reply.status === 200,
                                `Widget ${name}: expected status 200, got ${reply.status}.`,
                            )
                        ) {
                            continue;
                        }
                        if (isBuiltInWidgetType(widget.type)) {
                            expectWidgetData(
                                check,
                                widget,
                                reply.body,
                                `The data of the ${widget.type} ${name}`,
                            );
                        }
                    }
                }
                if (own.length > 0 && !answered) {
                    check.warn(
                        `No widget of the page of an item of "${resource.id}" answered anything else than a 404, for ${items.length} of its items: is GET /resources/{resource}/{id}/widgets/{widget} implemented?`,
                    );
                }
            }
        },
    );

    await run(
        'item.header',
        'GET /resources/{resource}/{id}/header answers the header of an item whose page has no fields, with the keys it needs, and a 404 problem for a missing item (decision 0123)',
        async (check) => {
            const current = definition as Definition | null;
            const light = (current?.resources ?? []).filter(
                (resource) => resource.open === 'show' && resource.show?.fields === false,
            );
            if (light.length === 0) {
                check.skip(
                    'No page of an item leaves its fields out (`"show": { "fields": false }`).',
                );
                return;
            }
            for (const resource of light) {
                const base = `/resources/${encodeURIComponent(resource.id)}`;
                const missing = await request(`${base}/${UNKNOWN}/header`);
                if (
                    check.expect(
                        missing.status === 404,
                        `The header of a missing item of "${resource.id}": expected status 404, got ${missing.status}.`,
                    )
                ) {
                    check.expectProblem(missing, 404);
                }
                if (resource.abilities?.viewAny === false) {
                    continue;
                }
                const list = await request(`${base}?perPage=1`);
                const item =
                    list.status === 200
                        ? ListResponseSchema.safeParse(list.body).data?.data[0]
                        : undefined;
                if (item === undefined) {
                    continue;
                }
                const path = `${base}/${encodeURIComponent(item.id)}/header`;
                const reply = await request(path);
                if (reply.status === 403) {
                    check.expectProblem(reply, 403);
                    continue;
                }
                if (!check.expectStatus(reply, 200)) {
                    continue;
                }
                const header = check.expectSchema(
                    ItemResponseSchema,
                    reply.body,
                    `The header ${path}`,
                );
                if (header === null) {
                    continue;
                }
                check.expect(
                    header.data.id === item.id,
                    `The header ${path} has the id "${header.data.id}".`,
                );
                for (const key of getItemHeaderKeys(resource)) {
                    if (key !== ITEM_TYPE_KEY && key in item && !(key in header.data)) {
                        check.issues.push(
                            `The header ${path} has no "${key}", which its page needs.`,
                        );
                    }
                }
            }
        },
    );
}
