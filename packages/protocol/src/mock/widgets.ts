// The data of the widgets of a mock backend (decisions 0064 and 0084).
import type { ContextValues } from '../context';
import {
    getDashboardWidgets,
    getSummaryWidgets,
    readItemWidgetDataQuery,
    readPageParams,
    readWidgetDataQuery,
} from '../dashboards';
import type { DefinitionInput } from '../schemas';
import type { Widget } from '../schemas';
import type { Item } from '../schemas/api';
import { FLOW_WIDGET_TYPE, checkWidgetData, getTableMaxRows, readsResources } from '../widgets';
import { json, problem } from './http';
import type { MockRoute } from './route';
import type { MockState } from './state';
import type { MockWidgetContext } from './types';

/** The widgets with data of their own of a mock backend. */
export function createMockWidgets(
    state: MockState,
    definitionFor: (values: ContextValues) => DefinitionInput,
    flowWidgetData: (flow: string) => Record<string, unknown> = () => ({ run: null }),
) {
    const { options, store } = state;
    /**
     * A dashboard page with params, for their values (decision 0120): its answer, or `null` when
     * it is not one, or the params aren't exactly its own.
     */
    const answerPageParams = (
        current: DefinitionInput,
        page: string,
        params: Readonly<Record<string, string>>,
        values: ContextValues,
    ): Response | null => {
        const declared = current.pages?.[page];
        const names = declared?.params ?? [];
        const given = Object.keys(params);
        if (
            declared?.component !== 'dashboard' ||
            // A page the user can't view at all: a 404, which tells nothing of its items
            declared.abilities?.view === false ||
            names.length === 0 ||
            given.length !== names.length ||
            names.some((name) => params[name] === undefined)
        ) {
            return null;
        }
        const entry = options.pages?.[page];
        const answer =
            typeof entry === 'function'
                ? entry({ params, context: values })
                : entry === undefined
                  ? { title: null }
                  : entry;
        if (answer === null) {
            return problem(404, 'Page not found.');
        }
        return answer instanceof Response ? answer : json(200, answer);
    };
    // `GET /dashboard/pages/{page}`
    const answerPage = (page: string, query: URLSearchParams, values: ContextValues): Response => {
        const params = readPageParams(query);
        if (params === null) {
            return problem(422, 'The given data was invalid.', {
                type: 'urn:panneau:problem:validation',
                errors: {
                    params: ['Each param of the page once, with a value: params[name]=value.'],
                },
            });
        }
        return (
            answerPageParams(definitionFor(values), page, params, values) ??
            problem(404, 'Page not found.')
        );
    };
    // A widget with data of its own, of a dashboard page (decisions 0064 and 0084) or of the
    // summary of a resource
    const answerWidget = async (
        id: string,
        params: URLSearchParams,
        values: ContextValues,
        inScope: (resource: string, list: Item[]) => Item[],
    ): Promise<Response> => {
        const read = readWidgetDataQuery(params);
        if (read.errors !== undefined) {
            return problem(422, 'The given data was invalid.', {
                type: 'urn:panneau:problem:validation',
                errors: read.errors,
            });
        }
        const current = definitionFor(values);
        if (read.resource !== undefined) {
            const summarized = current.resources.find(
                (candidate) => candidate.id === read.resource,
            );
            if (summarized?.summary !== undefined && summarized.abilities?.viewAny === false) {
                return problem(403, 'This resource can’t be listed.');
            }
        }
        if (read.page !== undefined) {
            const names = current.pages?.[read.page]?.params ?? [];
            if (names.length > 0 || Object.keys(read.params).length > 0) {
                const page = answerPageParams(current, read.page, read.params, values);
                if (page === null) {
                    return problem(404, 'Widget not found.');
                }
                if (!page.ok) {
                    return page;
                }
            }
        }
        const widget = (
            read.resource !== undefined
                ? getSummaryWidgets(current, read.resource)
                : getDashboardWidgets(current, read.page)
        ).find((candidate) => candidate.id === id);
        return respond(widget, {
            context: values,
            page: read.page ?? null,
            resource: read.resource ?? null,
            item: null,
            query: read.query ?? {},
            period: read.period,
            params: read.page !== undefined ? read.params : {},
            items: (resource) => inScope(resource, store.get(resource) ?? []),
        });
    };
    // `GET /resources/{resource}/{id}/widgets/{widget}` (decision 0123): a widget of the page of
    // an item, which is found and authorized as for `GET /resources/{resource}/{id}`. `null` for
    // another route.
    const answerItemWidget = async (route: MockRoute): Promise<Response | null> => {
        const { segments, method, url, context: values, resource, scoped, inScope } = route;
        if (segments.length !== 5 || segments[3] !== 'widgets' || method !== 'GET') {
            return null;
        }
        const read = readItemWidgetDataQuery(url.searchParams);
        if (read.errors !== undefined) {
            return problem(422, 'The given data was invalid.', {
                type: 'urn:panneau:problem:validation',
                errors: read.errors,
            });
        }
        const declared = definitionFor(values).resources.find(
            (candidate) => candidate.id === resource.id,
        );
        // A resource whose items have no page for the user: a 404 for any id, which tells
        // nothing of its items
        if (declared?.open !== 'show') {
            return problem(404, 'Widget not found.');
        }
        const item = scoped.find((candidate) => candidate.id === segments[2]);
        if (item === undefined) {
            return problem(404, 'Item not found.');
        }
        if (item.abilities.view !== true) {
            return problem(403, 'This item can’t be viewed.');
        }
        const widget = (declared.show?.widgets ?? []).find(
            (candidate) => candidate.id === segments[4],
        );
        return respond(widget, {
            context: values,
            page: null,
            resource: null,
            item: { resource: resource.id, data: item },
            query: {},
            period: read.period,
            params: {},
            items: (other) => inScope(other, store.get(other) ?? []),
        });
    };
    // The answer of a widget with data of its own: its data, checked against the shape of its type
    const respond = async (
        widget: Widget | undefined,
        context: MockWidgetContext,
    ): Promise<Response> => {
        // A `flow` widget without data of its own: the user's open run of its flow (decision 0132)
        const data =
            widget === undefined
                ? undefined
                : (options.widgets?.[widget.id] ??
                  (widget.type === FLOW_WIDGET_TYPE && typeof widget.settings?.flow === 'string'
                      ? flowWidgetData(widget.settings.flow)
                      : undefined));
        if (widget === undefined || readsResources(widget) || data === undefined) {
            return problem(404, 'Widget not found.');
        }
        const answer = typeof data === 'function' ? await data(context) : data;
        if (answer instanceof Response) {
            return answer;
        }
        const wrong = checkWidgetData(widget.type, answer, { maxRows: getTableMaxRows(widget) });
        return wrong.length === 0
            ? json(200, answer)
            : problem(500, `The data of the widget doesn't have the shape of \`${widget.type}\`.`, {
                  detail: `Wrong keys: ${wrong.map((key) => (key === '' ? '(the data)' : key)).join(', ')}.`,
              });
    };

    return { answerWidget, answerPage, answerItemWidget };
}
