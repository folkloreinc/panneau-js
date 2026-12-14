import { z } from 'zod';

import { AGGREGATE_MAX_POINTS } from './aggregates';
import {
    AUTH_PAGE_PATHS,
    CONTEXT_HEADER,
    CONTEXT_PROBLEM_TYPE,
    EMAIL_UNVERIFIED_PROBLEM_TYPE,
    MAX_PER_PAGE,
    PASSWORD_CONFIRMATION_PROBLEM_TYPE,
    TWO_FACTOR_REQUIRED_PROBLEM_TYPE,
} from './constants';
import { OVERVIEW_PERIODS } from './periods';
import { createSchemaRegistry } from './schemas';
import * as agents from './schemas/agents';
import { BootConfigSchema } from './schemas/boot';
import { DefinitionSchema } from './schemas/definition';
import { ThemeSchema } from './schemas/theme';
import {
    SEARCH_DEFAULT_LIMIT,
    SEARCH_MAX_LENGTH,
    SEARCH_MAX_LIMIT,
    SEARCH_MIN_LENGTH,
} from './search';
import { PROBLEM_CONTENT_TYPE, PROTOCOL_VERSION } from './version';
import { WIDGET_BREAKDOWN_MAX_ITEMS } from './widgets';

/** A JSON object, as the JSON Schemas and the OpenAPI document are built. */
export type JsonObject = Record<string, unknown>;

const ref = (id: string): JsonObject => ({ $ref: `#/components/schemas/${id}` });

const json = (schema: JsonObject): JsonObject => ({ 'application/json': { schema } });

const ok = (description: string, schema?: JsonObject, headers?: JsonObject): JsonObject => ({
    description,
    ...(schema !== undefined ? { content: json(schema) } : {}),
    ...(headers !== undefined ? { headers } : {}),
});

const PROBLEMS: Record<number, string> = {
    400: 'Bad request, such as a dry run of an action that does not declare `dryRun`.',
    401: 'Not authenticated.',
    403: `Not allowed. A value of \`${CONTEXT_HEADER}\` that the user can't use is a problem of type \`${CONTEXT_PROBLEM_TYPE}\`, with its \`param\`. With \`auth.emailVerification\`, a user whose email address isn't verified gets a problem of type \`${EMAIL_UNVERIFIED_PROBLEM_TYPE}\` on every operation but those of the auth. A user who must have two-factor authentication and hasn't set it up gets a problem of type \`${TWO_FACTOR_REQUIRED_PROBLEM_TYPE}\` on every operation but those of the auth and of \`/account/two-factor\`.`,
    404: 'Not found.',
    409: 'Conflict with a business rule.',
    412: 'Version conflict: `If-Match` does not match the current version, which is in `current`.',
    422: 'Invalid values: messages are in `errors`, keyed by dot path.',
    423: `The password must be confirmed first (\`POST /auth/password/confirm\`): a problem of type \`${PASSWORD_CONFIRMATION_PROBLEM_TYPE}\`.`,
    429: 'Too many requests: `Retry-After` gives the seconds to wait.',
    500: 'Server error, such as a widget whose data does not have the shape of its type.',
    503: 'A source of the data is unavailable for now, such as an analytics store that does not answer (decision 0123).',
};

function problems(...statuses: number[]): JsonObject {
    return Object.fromEntries(
        statuses.map((status) => [
            String(status),
            {
                description: PROBLEMS[status],
                content: { [PROBLEM_CONTENT_TYPE]: { schema: ref('Problem') } },
            },
        ]),
    );
}

const etag = { ETag: { description: 'The version of the item.', schema: { type: 'string' } } };

const pathParameter = (name: string, description: string): JsonObject => ({
    name,
    in: 'path',
    required: true,
    description,
    schema: { type: 'string' },
});

const queryParameter = (name: string, description: string, schema: JsonObject): JsonObject => ({
    name,
    in: 'query',
    required: false,
    description,
    schema,
});

/** The values of the `params` of a dashboard page (decision 0120): `params[content]=42`. */
const pageParamsParameter = {
    name: 'params',
    in: 'query',
    required: false,
    style: 'deepObject',
    explode: true,
    description:
        'The values of the `params` of the dashboard page, from its path (decision 0120): `params[content]=42`, each one once, none empty, and all of them. Wrong params are a `422` keyed by `params`; params that the page does not declare, or that name nothing, a `404`. Not with `resource`.',
    schema: { type: 'object', additionalProperties: { type: 'string', minLength: 1 } },
};

/** The period of the overview of a widget (decision 0084), unless it has `settings.period: false`. */
const periodParameter = {
    name: 'period',
    in: 'query',
    required: false,
    style: 'deepObject',
    explode: true,
    description:
        'The period chosen in the overview of the widget (decision 0084), unless the widget has `settings.period: false`: `period[option]=30d&period[from]=2026-10-19&period[to]=2026-11-17`. `from` and `to` are its first and last days, both inclusive, in the time zone of the browser. A wrong period is a `422` keyed by `period`.',
    schema: {
        type: 'object',
        properties: {
            option: { type: 'string', enum: [...OVERVIEW_PERIODS] },
            from: { type: 'string', format: 'date' },
            to: { type: 'string', format: 'date' },
        },
        required: ['option', 'from', 'to'],
    },
};

const listParameters = [
    queryParameter('page', 'Page number, from 1.', { type: 'integer', minimum: 1 }),
    queryParameter('perPage', 'Items per page, at most 100: a backend caps it there.', {
        type: 'integer',
        minimum: 1,
        maximum: MAX_PER_PAGE,
    }),
    queryParameter(
        'cursor',
        'Lists whose `pagination` is `cursor`: the `nextCursor` (or `previousCursor`) of a page, instead of `page`.',
        { type: 'string' },
    ),
    queryParameter('sort', 'Comma-separated fields; a `-` prefix sorts descending.', {
        type: 'string',
    }),
    {
        name: 'filter',
        in: 'query',
        required: false,
        style: 'deepObject',
        explode: true,
        description:
            '`filter[status]=published`; `filter[tags][]=a&filter[tags][]=b` for any of several values; `filter[published_at][from]=2026-01-01&filter[published_at][to]=2026-01-31` for the inclusive bounds of a range filter (`date-range`), without the open end.',
        schema: { type: 'object', additionalProperties: true },
    },
    queryParameter('q', 'Search.', { type: 'string' }),
    queryParameter(
        'fields',
        'Comma-separated fields to include in each item. Items still have their `id`, `version`, `abilities` and `type`, and a backend can also give the values of the `itemTitle` and `itemImage` fields of the resource.',
        { type: 'string' },
    ),
];

/** The parameters of `GET /resources/{resource}/aggregate`: the filters and search of the list. */
const aggregateParameters = [
    ...listParameters.filter((parameter) => ['filter', 'q'].includes(String(parameter.name))),
    queryParameter(
        'measure',
        'What is measured of the items: `count` (the default), or `sum:{field}` of a field of the `sum` of the aggregates of the list. A sum of `money` adds the amounts, in minor units.',
        { type: 'string', pattern: '^(count|sum:.+)$', default: 'count' },
    ),
    queryParameter(
        'group',
        'How the items are grouped: `{period}:{date field}`, where the period is `day`, `week` (from Monday) or `month` and the field is in the `dates` of the aggregates, or a field of their `groupBy`. Without it, the answer is a stat.',
        { type: 'string', pattern: '^((day|week|month):.+|[^:]+)$' },
    ),
];

const resource = pathParameter('resource', 'Resource id.');
const id = pathParameter('id', 'Item id.');
const values = { type: 'object', additionalProperties: true };

/** Component schemas, generated from the protocol's Zod schemas. */
export function createComponentSchemas(): Record<string, JsonObject> {
    const { schemas } = z.toJSONSchema(createSchemaRegistry(), {
        io: 'input',
        uri: (schemaId) => `#/components/schemas/${schemaId}`,
    });
    return Object.fromEntries(
        Object.entries(schemas).map(([schemaId, schema]) => {
            const { $schema: _schema, $id: _id, ...rest } = schema as JsonObject;
            return [schemaId, rest];
        }),
    );
}

/** The JSON Schema of the definition (`GET /definition`). */
export function createDefinitionJsonSchema(): JsonObject {
    return {
        $id: 'https://github.com/folkloreinc/panneau-js/blob/v5.x/packages/protocol/schema/definition.schema.json',
        ...(z.toJSONSchema(DefinitionSchema, {
            io: 'input',
            metadata: createSchemaRegistry(),
        }) as JsonObject),
    };
}

/** The JSON Schema of a theme, for themes written as JSON files. */
export function createThemeJsonSchema(): JsonObject {
    return {
        $id: 'https://github.com/folkloreinc/panneau-js/blob/v5.x/packages/protocol/schema/theme.schema.json',
        ...(z.toJSONSchema(ThemeSchema, {
            io: 'input',
            metadata: createSchemaRegistry(),
        }) as JsonObject),
    };
}

/** The JSON Schema of the boot config, which a server writes in the page of the app. */
export function createBootConfigJsonSchema(): JsonObject {
    return {
        $id: 'https://github.com/folkloreinc/panneau-js/blob/v5.x/packages/protocol/schema/boot.schema.json',
        ...(z.toJSONSchema(BootConfigSchema, {
            io: 'input',
            metadata: createSchemaRegistry(),
        }) as JsonObject),
    };
}

/** The JSON Schema of the arguments and the result of each tool of agents (decisions 0106 and 0115). */
export function createAgentsJsonSchema(): JsonObject {
    const registry = createSchemaRegistry();
    Object.entries(agents).forEach(([id, schema]) => {
        if (id.startsWith('Agent') && id.endsWith('Schema') && schema instanceof z.ZodType) {
            registry.add(schema, { id: id.slice(0, -'Schema'.length) });
        }
    });
    const tools = z
        .object(
            Object.fromEntries(
                Object.entries(agents.agentToolSchemas).map(([name, tool]) => [
                    name,
                    z.object(tool),
                ]),
            ),
        )
        .meta({
            description:
                'The tools of agents: the arguments and the result of each one. A tool that fails answers a `Problem`.',
        });
    return {
        $id: 'https://github.com/folkloreinc/panneau-js/blob/v5.x/packages/protocol/schema/agents.schema.json',
        ...(z.toJSONSchema(tools, { io: 'input', metadata: registry }) as JsonObject),
    };
}

/** The `Panneau-Context` header, which every operation takes (decision 0045). */
const contextHeader: JsonObject = {
    name: CONTEXT_HEADER,
    in: 'header',
    required: false,
    description:
        'The values of the current context, when the definition has `context`: the format of a query string, in the order of its params (`client=4&contest=12`). Responses vary with it.',
    schema: { type: 'string' },
};

const METHODS = ['get', 'post', 'put', 'patch', 'delete'];

/**
 * Adds the `Panneau-Context` header to the parameters of every path, and its `403` problem to
 * every operation that doesn't have one: a value the user can't use is refused everywhere.
 */
function withContextHeader(paths: Record<string, JsonObject>): Record<string, JsonObject> {
    const parameter = { $ref: '#/components/parameters/Context' };
    return Object.fromEntries(
        Object.entries(paths).map(([path, item]) => [
            path,
            {
                ...Object.fromEntries(
                    Object.entries(item).map(([key, operation]) => {
                        if (!METHODS.includes(key)) {
                            return [key, operation];
                        }
                        const { responses = {}, ...rest } = operation as JsonObject;
                        return [
                            key,
                            {
                                ...rest,
                                responses: { ...problems(403), ...(responses as JsonObject) },
                            },
                        ];
                    }),
                ),
                parameters: [...((item.parameters as JsonObject[] | undefined) ?? []), parameter],
            },
        ]),
    );
}

/** The OpenAPI 3.1 document of the Panneau HTTP API. */
export function createOpenApiDocument(): JsonObject {
    return {
        openapi: '3.1.0',
        info: {
            title: 'Panneau protocol',
            version: String(PROTOCOL_VERSION),
            description:
                'The HTTP API between a Panneau frontend and its backend. Paths are relative to `api.baseUrl` of the definition. Authentication is up to the backend (session cookie or bearer token). Errors use `application/problem+json`.',
        },
        paths: withContextHeader({
            '/definition': {
                get: {
                    operationId: 'getDefinition',
                    summary:
                        'The definition for the current user, in the current locale, and for the values of `Panneau-Context`.',
                    responses: {
                        200: ok('The definition.', ref('Definition')),
                        ...problems(401, 403),
                    },
                },
            },
            '/locale/{locale}': {
                parameters: [pathParameter('locale', 'A `locale` of `interfaceLocales`.')],
                get: {
                    operationId: 'switchLocale',
                    summary:
                        'Optional: switches the interface to a locale of `interfaceLocales`, when their `url` is here (decision 0083). The app comes with a full navigation, and the next page load gets the definition in that locale.',
                    parameters: [
                        queryParameter(
                            'next',
                            'Where to go next: a local path under the base path of the app. Another one is ignored.',
                            { type: 'string' },
                        ),
                    ],
                    responses: {
                        302: { description: 'To `next`, or to the base path of the app.' },
                        ...problems(401, 404),
                    },
                },
            },
            '/context/{param}/options': {
                parameters: [pathParameter('param', 'The name of a param of the context.')],
                get: {
                    operationId: 'getContextOptions',
                    summary:
                        'The choices of a param of the context without inline `options`, for the values of the params before it in `Panneau-Context`.',
                    parameters: [queryParameter('q', 'Search terms.', { type: 'string' })],
                    responses: {
                        200: ok(
                            'The first choices that match `q`, in the order to show them.',
                            ref('ContextOptionsResponse'),
                        ),
                        ...problems(401, 403, 404),
                    },
                },
            },
            '/resources/{resource}': {
                parameters: [resource],
                get: {
                    operationId: 'listItems',
                    parameters: listParameters,
                    responses: {
                        200: ok('A page of items.', ref('ListResponse')),
                        // A `cursor` the backend can't read (decision 0039)
                        ...problems(401, 403, 404, 422),
                    },
                },
                post: {
                    operationId: 'createItem',
                    requestBody: { required: true, content: json(values) },
                    responses: {
                        201: ok('The created item.', ref('ItemResponse'), etag),
                        ...problems(401, 403, 404, 409, 422),
                    },
                },
            },
            '/resources/{resource}/aggregate': {
                parameters: [resource],
                get: {
                    operationId: 'getResourceAggregate',
                    description: `The count or the sum of the items of the list that the user can list, with the filters and the search of the list, in the shape of a widget (decision 0084). Only what \`list.aggregates\` declares is aggregated: a resource without it is a \`404\`, and an undeclared field, or a measure or a group in the wrong format, a \`422\` with \`errors\` keyed by \`measure\` or \`group\`. Without a group, a \`StatWidgetData\`. By a period, a \`SeriesWidgetData\`: a point per period, at 0 without items, from the period of the \`from\` bound of the \`date-range\` filter whose id is the date field to the period of its \`to\` bound, or without a bound, of the first or the last item; at most ${AGGREGATE_MAX_POINTS} points, the latest, and their sum in \`total\`. By a field, a \`BreakdownWidgetData\`: a part per value, the largest first, at most ${WIDGET_BREAKDOWN_MAX_ITEMS}, the rest in \`other\`, each with its \`key\` (\`null\` for the items without a value), the label and the tone of its option for a \`select\`, and the measure of every item in \`total\`. A backend can refuse an aggregate over too many items with a \`422\`, its message keyed by \`measure\` or \`group\` (the user narrows the filters), and limit how often a user asks: a \`429\`.`,
                    parameters: aggregateParameters,
                    responses: {
                        200: ok('The aggregate, in the shape of a widget.', {
                            anyOf: [
                                ref('StatWidgetData'),
                                ref('SeriesWidgetData'),
                                ref('BreakdownWidgetData'),
                            ],
                        }),
                        ...problems(401, 403, 404, 422, 429),
                    },
                },
            },
            '/resources/{resource}/{id}': {
                parameters: [resource, id],
                get: {
                    operationId: 'getItem',
                    responses: {
                        200: ok('The item.', ref('ItemResponse'), etag),
                        ...problems(401, 403, 404),
                    },
                },
                patch: {
                    operationId: 'updateItem',
                    description: 'Partial update: only the values sent are changed.',
                    parameters: [
                        {
                            name: 'If-Match',
                            in: 'header',
                            required: false,
                            description: 'The version the client edited.',
                            schema: { type: 'string' },
                        },
                    ],
                    requestBody: { required: true, content: json(values) },
                    responses: {
                        200: ok('The updated item.', ref('ItemResponse'), etag),
                        ...problems(401, 403, 404, 409, 412, 422),
                    },
                },
                delete: {
                    operationId: 'deleteItem',
                    responses: { 204: ok('Deleted.'), ...problems(401, 403, 404, 409) },
                },
            },
            '/resources/{resource}/{id}/header': {
                parameters: [resource, id],
                get: {
                    operationId: 'getItemHeader',
                    description:
                        'The header of an item (decision 0123): the light read of the page of an item for a resource with `"open": "show"` and `"show": { "fields": false }`, for an item that is costly to read whole. The item with only `id`, `version`, `abilities`, its type, its `siteUrl` (decision 0131), the field of `itemTitle`, and the fields that the `url` of the resource\'s `link` actions name (`getItemHeaderKeys()`). Found and authorized as for `GET /resources/{resource}/{id}`, with the same `404` and `403`.',
                    responses: {
                        200: ok('The header of the item.', ref('ItemResponse')),
                        ...problems(401, 403, 404),
                    },
                },
            },
            '/resources/{resource}/{id}/widgets/{widget}': {
                parameters: [
                    resource,
                    id,
                    pathParameter('widget', 'Widget id, in `show.widgets` of the resource.'),
                ],
                get: {
                    operationId: 'getItemWidgetData',
                    description:
                        'The data of a widget of the page of an item, for a resource with `"open": "show"` (decision 0123), read as the user. The backend finds and authorizes the item as for `GET /resources/{resource}/{id}`, then the widget. A `404` for an item that does not exist, a widget that is not in `show.widgets` for the user, or a widget refused for this item (the app hides it); a `403` for an item of the resource the user can not view. A user who can not view the resource at all gets a `404` for any id, never a `403`, so that the answer does not tell whether an item exists. A source that fails is a `503`: the app says the numbers are unavailable for now.',
                    parameters: [periodParameter],
                    responses: {
                        200: ok(
                            "The widget's data, in the shape of its type, as from `GET /dashboard/widgets/{widget}`.",
                            {
                                anyOf: [
                                    ref('StatWidgetData'),
                                    ref('SeriesWidgetData'),
                                    ref('ListWidgetData'),
                                    ref('BreakdownWidgetData'),
                                    ref('MetricWidgetData'),
                                    ref('TableWidgetData'),
                                    { type: 'object', additionalProperties: true },
                                ],
                            },
                        ),
                        ...problems(401, 403, 404, 422, 500, 503),
                    },
                },
            },
            '/resources/{resource}/{id}/duplicate': {
                parameters: [resource, id],
                post: {
                    operationId: 'duplicateItem',
                    description:
                        'Copies an item, for the built-in `duplicate` (decision 0040). Allowed on the items whose `abilities.duplicate` is `true`.',
                    responses: {
                        201: ok('The copy, a new item.', ref('ItemResponse'), etag),
                        ...problems(401, 403, 404),
                        409: {
                            description:
                                'The copy conflicts with another item, such as a unique value.',
                            content: { [PROBLEM_CONTENT_TYPE]: { schema: ref('Problem') } },
                        },
                    },
                },
            },
            '/resources/{resource}/{id}/preview': {
                parameters: [resource, id],
                post: {
                    operationId: 'previewItem',
                    requestBody: { required: true, content: json(values) },
                    responses: {
                        200: ok('A short-lived preview URL.', ref('PreviewResponse')),
                        ...problems(401, 403, 404, 422),
                    },
                },
            },
            '/resources/{resource}/actions/{action}': {
                parameters: [resource, pathParameter('action', 'Action id.')],
                post: {
                    operationId: 'runAction',
                    requestBody: {
                        required: true,
                        content: {
                            ...json(ref('ActionRequest')),
                            'multipart/form-data': { schema: ref('ActionRequest') },
                        },
                    },
                    responses: {
                        200: ok('The result.', ref('ActionResult')),
                        202: ok('The action runs in the background.', ref('ActionRunResponse')),
                        ...problems(400, 401, 403, 404, 409, 422),
                    },
                },
            },
            '/resources/{resource}/fields/{field}/check': {
                parameters: [resource, pathParameter('field', 'Name of a field with `check`.')],
                post: {
                    operationId: 'checkField',
                    summary:
                        'Checks a value as it is typed: whether a slug is available, and its URL. With the permission to create, or to update the item `id`.',
                    requestBody: { required: true, content: json(ref('FieldCheckRequest')) },
                    responses: {
                        200: ok(
                            'What the backend says about the value.',
                            ref('FieldCheckResponse'),
                        ),
                        ...problems(401, 403, 404, 422),
                    },
                },
            },
            '/actions/runs': {
                get: {
                    operationId: 'listActionRuns',
                    summary: "The current user's recent runs.",
                    responses: {
                        200: ok('Runs, newest first.', {
                            type: 'object',
                            required: ['data'],
                            properties: { data: { type: 'array', items: ref('ActionRun') } },
                        }),
                        ...problems(401),
                    },
                },
            },
            '/actions/runs/{run}': {
                parameters: [pathParameter('run', 'Run id.')],
                get: {
                    operationId: 'getActionRun',
                    responses: {
                        200: ok('The run.', ref('ActionRunResponse')),
                        ...problems(401, 403, 404),
                    },
                },
                delete: {
                    operationId: 'cancelActionRun',
                    responses: { 204: ok('Cancelled.'), ...problems(401, 403, 404, 409) },
                },
            },
            '/flows/runs': {
                get: {
                    operationId: 'listFlowRuns',
                    summary:
                        'The current user\'s runs of flows (decision 0132), for the places that start a flow to offer "Continue": one request for every flow.',
                    parameters: [
                        queryParameter('status', 'The runs in this state: `open` by default.', {
                            type: 'string',
                            enum: ['open', 'finished', 'cancelled'],
                            default: 'open',
                        }),
                        queryParameter('flow', 'Only the runs of this flow.', {
                            type: 'string',
                            minLength: 1,
                        }),
                    ],
                    responses: {
                        200: ok('Runs, newest first.', ref('FlowRunsResponse')),
                        ...problems(401),
                    },
                },
            },
            '/flows/{flow}/runs': {
                parameters: [pathParameter('flow', 'Flow id, in `flows`.')],
                post: {
                    operationId: 'startFlow',
                    summary:
                        'Starts a run of the flow for the current user, with the values of its first step. A user has at most one open run of a flow: when they have one, it answers that run with a `200`, rather than a new one.',
                    responses: {
                        200: ok('The open run of the user, unchanged.', ref('FlowRunResponse')),
                        201: ok('The new run.', ref('FlowRunResponse')),
                        ...problems(401, 403, 404),
                    },
                },
            },
            '/flows/{flow}/runs/{run}': {
                parameters: [
                    pathParameter('flow', 'Flow id, in `flows`.'),
                    pathParameter('run', 'Run id.'),
                ],
                get: {
                    operationId: 'getFlowRun',
                    summary:
                        'A run of the current user, to draw it again after a reload or to resume it. A run of another user is a `404`.',
                    responses: {
                        200: ok('The run.', ref('FlowRunResponse')),
                        ...problems(401, 404),
                    },
                },
                delete: {
                    operationId: 'cancelFlowRun',
                    summary:
                        'Cancels an open run, keeping what its steps saved. With `discard`, deletes it first, through the resources it was saved into: only when the run is `discardable`, a `409` otherwise.',
                    parameters: [
                        queryParameter(
                            'discard',
                            'Deletes what the steps of the run saved, then cancels it.',
                            { type: 'boolean', default: false },
                        ),
                    ],
                    responses: {
                        200: ok('The cancelled run.', ref('FlowRunResponse')),
                        ...problems(401, 403, 404, 409),
                    },
                },
            },
            '/flows/{flow}/runs/{run}/steps/{step}': {
                parameters: [
                    pathParameter('flow', 'Flow id, in `flows`.'),
                    pathParameter('run', 'Run id.'),
                    pathParameter('step', 'Step id, in the `steps` of the flow.'),
                ],
                post: {
                    operationId: 'submitFlowStep',
                    summary:
                        'Submits a step with its values, or skips an `optional` one (`skip`). The step saves what it saves in one transaction, and the answer is the run, which names its next step and carries its values, or is `finished` with its `result`. The current step, and a step the run already went through (Back), can be submitted; a step after the current one, a run that is not open, or a required step that is skipped, are a `409`. Invalid values are a `422` keyed by the fields of the step.',
                    requestBody: { required: true, content: json(ref('FlowStepRequest')) },
                    responses: {
                        200: ok('The run.', ref('FlowRunResponse')),
                        ...problems(401, 403, 404, 409, 422),
                    },
                },
            },
            '/uploads/sign': {
                post: {
                    operationId: 'signUpload',
                    summary:
                        "Signs a request of the browser's S3 client. The first request of a file creates its upload.",
                    requestBody: { required: true, content: json(ref('UploadSignRequest')) },
                    responses: {
                        200: ok('The presigned request.', ref('UploadSignResponse')),
                        ...problems(401, 403, 404, 422),
                    },
                },
            },
            '/uploads/{upload}/complete': {
                parameters: [pathParameter('upload', 'Upload id: `upl_…`.')],
                post: {
                    operationId: 'completeUpload',
                    summary:
                        'Once the browser completed the upload in storage, checks the object and gives the upload, which values reference.',
                    requestBody: {
                        required: false,
                        content: json({
                            type: 'object',
                            properties: {
                                name: {
                                    type: 'string',
                                    description:
                                        "The file's name, which the key doesn't keep, since the backend chose it.",
                                },
                            },
                        }),
                    },
                    responses: {
                        200: ok('The upload.', ref('UploadResponse')),
                        ...problems(401, 403, 404, 422),
                    },
                },
            },
            '/auth/session': {
                get: {
                    operationId: 'getSession',
                    responses: { 200: ok('The current user.', ref('Session')), ...problems(401) },
                },
            },
            '/auth/login': {
                post: {
                    operationId: 'login',
                    requestBody: {
                        required: true,
                        content: json({
                            description:
                                'An email and a password, or the single secret of `auth.token`.',
                            oneOf: [
                                {
                                    type: 'object',
                                    required: ['email', 'password'],
                                    properties: {
                                        email: { type: 'string' },
                                        password: { type: 'string' },
                                        remember: { type: 'boolean' },
                                    },
                                },
                                {
                                    type: 'object',
                                    required: ['token'],
                                    properties: {
                                        token: { type: 'string' },
                                        remember: { type: 'boolean' },
                                    },
                                },
                            ],
                        }),
                    },
                    responses: {
                        200: ok('Logged in.', ref('Session')),
                        202: ok(
                            'A second factor is required: answer `/auth/two-factor/challenge`.',
                            ref('TwoFactorChallenge'),
                        ),
                        ...problems(422, 429),
                    },
                },
            },
            '/auth/logout': {
                post: {
                    operationId: 'logout',
                    description:
                        '`panneau` auth mode. In `external` mode, the browser goes to `auth.logoutUrl` instead.',
                    responses: { 204: ok('Logged out.') },
                },
            },
            '/auth/providers/{provider}/redirect': {
                parameters: [pathParameter('provider', 'Provider id.')],
                get: {
                    operationId: 'redirectToProvider',
                    summary:
                        "Starts the login with an OAuth provider of `auth.providers`. The callback is the backend's: it goes to `next`, or to the base path of the app with `authError` when it fails.",
                    parameters: [
                        queryParameter(
                            'next',
                            'Where to go after the login: a local path under the base path of the app. Another one is ignored.',
                            {
                                type: 'string',
                            },
                        ),
                    ],
                    responses: {
                        302: { description: 'Redirect to the provider.' },
                        ...problems(404),
                    },
                },
            },
            '/auth/providers/{provider}/callback': {
                parameters: [pathParameter('provider', 'Provider id.')],
                get: {
                    operationId: 'providerCallback',
                    summary:
                        "Optional: the callback of the provider, when the backend has it here. Its URL is the backend's, registered with the provider; the app never calls it.",
                    responses: {
                        302: {
                            description:
                                'To `next`, or to the base path of the app with `authError` when the login failed.',
                        },
                        ...problems(404),
                    },
                },
            },
            '/auth/password/forgot': {
                post: {
                    operationId: 'forgotPassword',
                    summary: `With \`auth.passwordReset\`: emails a link to the page of the app at \`{basePath}/${AUTH_PAGE_PATHS.resetPassword}?token=…&email=…\`.`,
                    requestBody: {
                        required: true,
                        content: json({
                            type: 'object',
                            required: ['email'],
                            properties: { email: { type: 'string' } },
                        }),
                    },
                    responses: {
                        204: ok(
                            "A reset link was sent, if the address has an account. The answer is the same when it hasn't, or when a link was sent recently.",
                        ),
                        ...problems(422, 429),
                    },
                },
            },
            '/auth/password/reset': {
                post: {
                    operationId: 'resetPassword',
                    summary:
                        'With `auth.passwordReset`: sets a new password, with the token and the email of the link. It does not log in.',
                    requestBody: {
                        required: true,
                        content: json({
                            type: 'object',
                            required: ['token', 'email', 'password'],
                            properties: {
                                token: { type: 'string' },
                                email: { type: 'string' },
                                password: { type: 'string' },
                            },
                        }),
                    },
                    responses: {
                        204: ok('The password was reset.'),
                        ...problems(422, 429),
                    },
                },
            },
            '/auth/invitation': {
                post: {
                    operationId: 'acceptInvitation',
                    summary: `With \`auth.invitations\`: sets the password of an invited user, with the token and the email of the link to the page of the app at \`{basePath}/${AUTH_PAGE_PATHS.invitation}?token=…&email=…\`, and logs them in. A link that is invalid, expired or already used is a \`422\` with a message in \`errors.token\` or \`errors.email\`, as the password reset; a password that the rules refuse, a \`422\` with \`errors.password\`.`,
                    requestBody: {
                        required: true,
                        content: json({
                            type: 'object',
                            required: ['token', 'email', 'password'],
                            properties: {
                                token: { type: 'string' },
                                email: { type: 'string' },
                                password: { type: 'string' },
                            },
                        }),
                    },
                    responses: {
                        204: ok('The password was set, and the user is logged in on the session.'),
                        ...problems(422, 429),
                    },
                },
            },
            '/auth/email/verification': {
                post: {
                    operationId: 'sendEmailVerification',
                    summary: `With \`auth.emailVerification\`: emails the current user a link to the page of the app at \`{basePath}/${AUTH_PAGE_PATHS.verifyEmail}?token=…\`.`,
                    responses: {
                        204: ok('A link was sent, or the address is already verified.'),
                        ...problems(401, 429),
                    },
                },
            },
            '/auth/email/verify': {
                post: {
                    operationId: 'verifyEmail',
                    summary:
                        'With `auth.emailVerification`: verifies the address of the token of a link. The user does not need to be logged in.',
                    requestBody: {
                        required: true,
                        content: json({
                            type: 'object',
                            required: ['token'],
                            properties: { token: { type: 'string' } },
                        }),
                    },
                    responses: {
                        204: ok('The address is verified.'),
                        ...problems(422, 429),
                    },
                },
            },
            '/auth/two-factor/challenge': {
                post: {
                    operationId: 'twoFactorChallenge',
                    summary:
                        'Ends a login that answered `202`, with a code of the authenticator app or a recovery code. A login that is no longer pending is a `422`.',
                    requestBody: {
                        required: true,
                        content: json({
                            oneOf: [
                                {
                                    type: 'object',
                                    required: ['code'],
                                    properties: { code: { type: 'string' } },
                                },
                                {
                                    type: 'object',
                                    required: ['recoveryCode'],
                                    properties: { recoveryCode: { type: 'string' } },
                                },
                            ],
                        }),
                    },
                    responses: {
                        200: ok('Logged in.', ref('Session')),
                        ...problems(422, 429),
                    },
                },
            },
            '/auth/password/confirm': {
                post: {
                    operationId: 'confirmPassword',
                    summary:
                        'Confirms the password of the current user, for the operations that answer `423`.',
                    requestBody: {
                        required: true,
                        content: json({
                            type: 'object',
                            required: ['password'],
                            properties: { password: { type: 'string' } },
                        }),
                    },
                    responses: {
                        204: ok('The password is confirmed.'),
                        ...problems(401, 422, 429),
                    },
                },
            },
            '/account/two-factor': {
                get: {
                    operationId: 'getTwoFactor',
                    summary: 'With `auth.twoFactor`: the two-factor authentication of the user.',
                    responses: {
                        200: ok('Its status.', ref('TwoFactorStatus')),
                        ...problems(401, 403),
                    },
                },
                post: {
                    operationId: 'enableTwoFactor',
                    summary:
                        'Starts setting it up: a new secret, `pending` until `POST /account/two-factor/confirm`.',
                    responses: {
                        200: ok(
                            'The secret to add to an authenticator app.',
                            ref('TwoFactorSetup'),
                        ),
                        ...problems(401, 403, 409, 423),
                    },
                },
                delete: {
                    operationId: 'disableTwoFactor',
                    summary: 'Turns it off. A `409` when the backend requires it for the user.',
                    responses: {
                        204: ok('Turned off.'),
                        ...problems(401, 403, 409, 423),
                    },
                },
            },
            '/account/two-factor/confirm': {
                post: {
                    operationId: 'confirmTwoFactor',
                    requestBody: {
                        required: true,
                        content: json({
                            type: 'object',
                            required: ['code'],
                            properties: { code: { type: 'string' } },
                        }),
                    },
                    responses: {
                        200: ok('Turned on, with its recovery codes.', ref('RecoveryCodes')),
                        ...problems(401, 403, 409, 422, 423),
                    },
                },
            },
            '/account/two-factor/recovery-codes': {
                post: {
                    operationId: 'regenerateRecoveryCodes',
                    summary: 'New recovery codes, in place of the old ones.',
                    responses: {
                        200: ok('The new codes.', ref('RecoveryCodes')),
                        ...problems(401, 403, 409, 423),
                    },
                },
            },
            '/auth/passkeys/options': {
                post: {
                    operationId: 'passkeyLoginOptions',
                    summary:
                        'With `auth.passkeys`: the options of `navigator.credentials.get()`, for any passkey of the site.',
                    responses: {
                        200: ok('The options.', ref('WebAuthnOptions')),
                        ...problems(429),
                    },
                },
            },
            '/auth/passkeys/login': {
                post: {
                    operationId: 'passkeyLogin',
                    summary:
                        'Logs in with the credential of a passkey, in the JSON form of the WebAuthn spec. It does not ask for a second factor.',
                    requestBody: {
                        required: true,
                        content: json({
                            type: 'object',
                            required: ['credential'],
                            properties: {
                                credential: { type: 'object', additionalProperties: true },
                                remember: { type: 'boolean' },
                            },
                        }),
                    },
                    responses: {
                        200: ok('Logged in.', ref('Session')),
                        ...problems(422, 429),
                    },
                },
            },
            '/account/passkeys': {
                get: {
                    operationId: 'listPasskeys',
                    responses: {
                        200: ok('The passkeys of the current user.', {
                            type: 'object',
                            required: ['data'],
                            properties: { data: { type: 'array', items: ref('Passkey') } },
                        }),
                        ...problems(401, 403),
                    },
                },
                post: {
                    operationId: 'addPasskey',
                    summary:
                        'Adds a passkey, with the credential of `navigator.credentials.create()` for the options of `POST /account/passkeys/options`.',
                    requestBody: {
                        required: true,
                        content: json({
                            type: 'object',
                            required: ['name', 'credential'],
                            properties: {
                                name: { type: 'string' },
                                credential: { type: 'object', additionalProperties: true },
                            },
                        }),
                    },
                    responses: {
                        201: ok('The passkey.', {
                            type: 'object',
                            required: ['data'],
                            properties: { data: ref('Passkey') },
                        }),
                        ...problems(401, 403, 409, 422, 423),
                    },
                },
            },
            '/account/passkeys/options': {
                post: {
                    operationId: 'passkeyRegistrationOptions',
                    summary:
                        "The options of `navigator.credentials.create()`, for the current user. A `409` for a user who can't have passkeys.",
                    responses: {
                        200: ok('The options.', ref('WebAuthnOptions')),
                        ...problems(401, 403, 409, 423),
                    },
                },
            },
            '/account/passkeys/{passkey}': {
                parameters: [pathParameter('passkey', 'The id of the passkey.')],
                delete: {
                    operationId: 'deletePasskey',
                    responses: {
                        204: ok('Removed.'),
                        ...problems(401, 403, 404, 423),
                    },
                },
            },
            '/account': {
                get: {
                    operationId: 'getAccount',
                    summary: 'With `auth.account`: the current user.',
                    responses: {
                        200: ok('The current user.', {
                            type: 'object',
                            required: ['data'],
                            properties: { data: ref('User') },
                        }),
                        ...problems(401, 403),
                    },
                },
                patch: {
                    operationId: 'updateAccount',
                    summary:
                        'Saves the name and the email of the current user. With `auth.emailVerification`, a new email is unverified, and gets a link.',
                    requestBody: {
                        required: true,
                        content: json({
                            type: 'object',
                            properties: { name: { type: 'string' }, email: { type: 'string' } },
                        }),
                    },
                    responses: {
                        200: ok('The updated user.', {
                            type: 'object',
                            required: ['data'],
                            properties: { data: ref('User') },
                        }),
                        ...problems(401, 403, 422),
                    },
                },
            },
            '/account/password': {
                put: {
                    operationId: 'updatePassword',
                    summary: 'Changes the password of the current user, with the current one.',
                    requestBody: {
                        required: true,
                        content: json({
                            type: 'object',
                            required: ['currentPassword', 'password'],
                            properties: {
                                currentPassword: { type: 'string' },
                                password: { type: 'string' },
                            },
                        }),
                    },
                    responses: {
                        204: ok('The password was changed.'),
                        ...problems(401, 403, 422, 429),
                    },
                },
            },
            '/account/connections': {
                get: {
                    operationId: 'listConnections',
                    summary:
                        'With `agents.mcp`: the connections of the current user to the MCP server, the newest first (decision 0113).',
                    responses: {
                        200: ok('The connections of the current user.', ref('ConnectionsResponse')),
                        ...problems(401, 403),
                    },
                },
            },
            '/account/connections/tokens': {
                post: {
                    operationId: 'createConnectionToken',
                    summary:
                        "With `agents.mcp`: makes a personal token of the current user, whose plain text is answered once. A `409` when the account can't make one: `agents.mcp.tokens` isn't true.",
                    requestBody: { required: true, content: json(ref('ConnectionTokenRequest')) },
                    responses: {
                        201: ok('The token, and its connection.', ref('ConnectionTokenResponse')),
                        ...problems(401, 403, 409, 422, 423),
                    },
                },
            },
            '/account/connections/{connection}': {
                parameters: [pathParameter('connection', 'The opaque `id` of the connection.')],
                delete: {
                    operationId: 'revokeConnection',
                    summary:
                        'With `agents.mcp`: revokes a connection, which stops working at once. Revoking a client revokes all its tokens for the user. A `404` for an id that is not a connection of the user.',
                    responses: {
                        204: ok('Revoked.'),
                        ...problems(401, 403, 404, 423),
                    },
                },
            },
            '/search': {
                get: {
                    operationId: 'search',
                    parameters: [
                        {
                            ...queryParameter('q', 'Search terms, trimmed.', {
                                type: 'string',
                                minLength: SEARCH_MIN_LENGTH,
                                maxLength: SEARCH_MAX_LENGTH,
                            }),
                            required: true,
                        },
                        queryParameter('limit', 'Items per resource.', {
                            type: 'integer',
                            minimum: 1,
                            maximum: SEARCH_MAX_LIMIT,
                            default: SEARCH_DEFAULT_LIMIT,
                        }),
                        queryParameter(
                            'resources',
                            'Comma-separated ids of the searchable resources to search. Defaults to every one.',
                            { type: 'string' },
                        ),
                    ],
                    responses: {
                        200: ok(
                            `Results grouped by resource, in the order of the definition: at most \`limit\` items per resource, and ${SEARCH_MAX_LIMIT} in all.`,
                            ref('SearchResponse'),
                        ),
                        ...problems(401, 422, 429),
                    },
                },
            },
            '/embeds': {
                get: {
                    operationId: 'resolveEmbed',
                    parameters: [
                        {
                            ...queryParameter('url', 'The URL to embed.', { type: 'string' }),
                            required: true,
                        },
                    ],
                    responses: {
                        200: ok(
                            "The value of an `embed` field for the URL, from its provider's oEmbed.",
                            ref('EmbedResponse'),
                        ),
                        ...problems(401, 422, 429),
                    },
                },
            },
            '/dashboard/pages/{page}': {
                parameters: [pathParameter('page', 'The id of a dashboard page with `params`.')],
                get: {
                    operationId: 'getDashboardPage',
                    description:
                        'A dashboard page with `params`, for their values (decision 0120): the backend resolves what they name, checks that the user can view it, and gives the title of the page. The app asks for it before it draws the page: a `404` is the not-found page (an unknown page, a page without `params` or that is not a dashboard, params that are missing, unknown or name nothing), a `403` the forbidden page. The widgets of the page get the same params, and the same answers.',
                    parameters: [pageParamsParameter],
                    responses: {
                        200: ok('The page for these params.', ref('DashboardPageResponse')),
                        ...problems(401, 403, 404, 422),
                    },
                },
            },
            '/dashboard/widgets/{widget}': {
                parameters: [pathParameter('widget', 'Widget id.')],
                get: {
                    operationId: 'getWidgetData',
                    description:
                        'The data of a widget of a dashboard of the user, read as the user (decision 0064): the home page, the dashboard page of `page`, or the summary above the list of `resource`, with the filters and the search of the list (decision 0084). The built-in widgets on a resource (`settings.resource`) have none: clients read the list or the aggregates of the resource. A widget that is not on that page or in that summary of the user is a `404`; a `403` hides the widget. `page` and `resource` together are a `422`.',
                    parameters: [
                        queryParameter(
                            'page',
                            'The id of the dashboard page of the widget, in `pages`. Defaults to `home`, the home page, whose widgets are `pages.home.widgets` or `dashboard.widgets`. Not with `resource`.',
                            { type: 'string', minLength: 1 },
                        ),
                        queryParameter(
                            'resource',
                            "The id of the resource whose summary (`summary.widgets`) holds the widget, instead of a page. The request then has the list's current filters and search (`filter`, `q`), unless the widget has `settings.followsList: false`; never its sort or paging.",
                            { type: 'string', minLength: 1 },
                        ),
                        ...listParameters.filter((parameter) =>
                            ['filter', 'q'].includes(String(parameter.name)),
                        ),
                        pageParamsParameter,
                        periodParameter,
                    ],
                    responses: {
                        200: ok(
                            "The widget's data, in the shape of its type: `StatWidgetData`, `SeriesWidgetData`, `ListWidgetData`, `BreakdownWidgetData`, `MetricWidgetData` and `TableWidgetData` for the built-in types, `FlowWidgetData` for a `flow` widget (decision 0132), the plugin's own object for others. A `metric` that follows the period has `previous`, its value over the days of `getPreviousRange()`: the same number of days just before (`7d`, `30d`, `90d`), the same days of the month before (`month`), or of the year before (`year`).",
                            {
                                anyOf: [
                                    ref('StatWidgetData'),
                                    ref('SeriesWidgetData'),
                                    ref('ListWidgetData'),
                                    ref('BreakdownWidgetData'),
                                    ref('MetricWidgetData'),
                                    ref('TableWidgetData'),
                                    ref('FlowWidgetData'),
                                    { type: 'object', additionalProperties: true },
                                ],
                            },
                        ),
                        ...problems(401, 403, 404, 422, 500),
                    },
                },
            },
        }),
        components: {
            schemas: createComponentSchemas(),
            parameters: { Context: contextHeader },
        },
    };
}
