// The data of the widgets of a mock backend (decisions 0064 and 0084).
import type { ContextValues } from '../context';
import {
    getDashboardWidgets,
    getSummaryWidgets,
    readPageParams,
    readWidgetDataQuery,
} from '../dashboards';
import type { DefinitionInput } from '../schemas';
import type { Item } from '../schemas/api';
import { checkWidgetData, readsResources } from '../widgets';
import { json, problem } from './http';
import type { MockState } from './state';

/** The widgets with data of their own of a mock backend. */
export function createMockWidgets(
    state: MockState,
    definitionFor: (values: ContextValues) => DefinitionInput,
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
        const data = options.widgets?.[id];
        if (widget === undefined || readsResources(widget) || data === undefined) {
            return problem(404, 'Widget not found.');
        }
        const answer =
            typeof data === 'function'
                ? await data({
                      context: values,
                      page: read.page ?? null,
                      resource: read.resource ?? null,
                      query: read.query ?? {},
                      period: read.period,
                      params: read.page !== undefined ? read.params : {},
                      items: (resource) => inScope(resource, store.get(resource) ?? []),
                  })
                : data;
        if (answer instanceof Response) {
            return answer;
        }
        const wrong = checkWidgetData(widget.type, answer);
        return wrong.length === 0
            ? json(200, answer)
            : problem(500, `The data of the widget doesn't have the shape of \`${widget.type}\`.`, {
                  detail: `Wrong keys: ${wrong.map((key) => (key === '' ? '(the data)' : key)).join(', ')}.`,
              });
    };

    return { answerWidget, answerPage };
}
