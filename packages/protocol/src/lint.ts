import { parseAggregateGroup, parseAggregateMeasure } from './aggregates';
import { SITE_URL_KEY } from './constants';
import { DASHBOARD_COMPONENT, HOME_PAGE, getOpenPage, getSummaryPeriodFilter } from './dashboards';
import { ITEM_TYPE_KEY } from './resourceTypes';
import type {
    DefinitionInput,
    Field,
    LayoutNode,
    MenuItem,
    OverviewPeriod,
    ResourceInput,
    Widget,
} from './schemas';
import type { ValidationIssue } from './validate';
import {
    FLOW_WIDGET_TYPE,
    GROUPED_WIDGET_TYPES,
    RESOURCE_WIDGET_TYPES,
    WIDGET_RESERVED_QUERY_PARAMS,
    getWidgetResource,
    getWidgetSources,
    isBuiltInWidgetType,
} from './widgets';

function fieldNames(fields: Field[]): Set<string> {
    return new Set(fields.map((field) => field.name));
}

function checkLayout(
    nodes: LayoutNode[],
    names: Set<string>,
    path: string,
    issues: ValidationIssue[],
) {
    nodes.forEach((node, index) => {
        const nodePath = `${path}.${index}`;
        if (node.type === 'field') {
            if (node.name === undefined) {
                issues.push({ path: nodePath, message: 'A `field` node needs a `name`.' });
            } else if (!names.has(node.name)) {
                issues.push({
                    path: `${nodePath}.name`,
                    message: `No field named \`${node.name}\`.`,
                });
            }
        }
        if (node.type === 'component' && node.component === undefined) {
            issues.push({ path: nodePath, message: 'A `component` node needs a `component`.' });
        }
        if (node.type === 'tabs' && node.children?.some((child) => child.type !== 'tab')) {
            issues.push({
                path: `${nodePath}.children`,
                message: 'The children of `tabs` must be `tab` nodes.',
            });
        }
        if (node.children !== undefined) {
            checkLayout(node.children, names, `${nodePath}.children`, issues);
        }
    });
}

/**
 * The types of a resource (decision 0077): unique ids, fields named apart from those of the
 * resource, and no field `type` in the form, which holds the item's type.
 */
function checkTypes(
    resource: ResourceInput,
    names: Set<string>,
    path: string,
    issues: ValidationIssue[],
) {
    const ids = new Set<string>();
    (resource.types ?? []).forEach((type, index) => {
        const typePath = `${path}.types.${index}`;
        if (ids.has(type.id)) {
            issues.push({ path: `${typePath}.id`, message: `Duplicate type id \`${type.id}\`.` });
        }
        ids.add(type.id);
        const own = fieldNames(type.fields);
        if (own.size !== type.fields.length) {
            issues.push({ path: `${typePath}.fields`, message: 'Field names must be unique.' });
        }
        type.fields.forEach((field, fieldIndex) => {
            if (names.has(field.name)) {
                issues.push({
                    path: `${typePath}.fields.${fieldIndex}.name`,
                    message: `The resource already has a field named \`${field.name}\`.`,
                });
            } else if (field.name === ITEM_TYPE_KEY) {
                issues.push({
                    path: `${typePath}.fields.${fieldIndex}.name`,
                    message: `\`${ITEM_TYPE_KEY}\` holds the type of the item.`,
                });
            }
        });
    });
    const typeField = resource.fields.findIndex((field) => field.name === ITEM_TYPE_KEY);
    if (ids.size > 0 && typeField !== -1 && resource.fields[typeField]?.notInForm !== true) {
        issues.push({
            path: `${path}.fields.${typeField}`,
            message: `\`${ITEM_TYPE_KEY}\` holds the type of the item, set when it is created: its field must be \`notInForm\`.`,
        });
    }
}

/** The fields of a resource and of its types, with their paths. */
function allFields(resource: ResourceInput, path: string): { field: Field; path: string }[] {
    return [
        ...resource.fields.map((field, index) => ({ field, path: `${path}.fields.${index}` })),
        ...(resource.types ?? []).flatMap((type, typeIndex) =>
            type.fields.map((field, index) => ({
                field,
                path: `${path}.types.${typeIndex}.fields.${index}`,
            })),
        ),
    ];
}

/** Field types whose values can be summed: numbers, and amounts of `money` of one currency. */
const SUMMABLE_TYPES = ['number', 'range', 'duration', 'money'];
/** Field types whose days can be grouped by. */
const DATE_TYPES = ['date', 'datetime'];
/** Field types whose values are structures that can't be grouped by. */
const UNGROUPABLE_TYPES = [
    'richtext',
    'media',
    'image',
    'file',
    'group',
    'repeater',
    'json',
    'embed',
    'location',
    'address',
    'link',
    'daterange',
    'money',
];

/**
 * The aggregates of a list (decision 0084): each one names a field of the resource that the user
 * can view, `sum` a number or `money` of one currency, `dates` a date, `groupBy` a value.
 */
function checkAggregates(resource: ResourceInput, path: string, issues: ValidationIssue[]) {
    const aggregates = resource.list?.aggregates;
    if (aggregates === undefined) {
        return;
    }
    const fields = allFields(resource, path).map(({ field }) => field);
    const check = (key: 'sum' | 'groupBy' | 'dates', accepts: (field: Field) => string | null) => {
        (aggregates[key] ?? []).forEach((name, index) => {
            const issuePath = `${path}.list.aggregates.${key}.${index}`;
            const field = fields.find((candidate) => candidate.name === name);
            const message =
                field === undefined
                    ? `No field named \`${name}\`.`
                    : field.abilities?.view === false
                      ? `The user can't view \`${name}\`: it can't be aggregated.`
                      : accepts(field);
            if (message !== null) {
                issues.push({ path: issuePath, message });
            }
        });
    };
    check('sum', (field) => {
        if (!SUMMABLE_TYPES.includes(field.type)) {
            return `\`${field.name}\` can't be summed: only \`number\`, \`range\`, \`duration\` and \`money\` fields can.`;
        }
        const currency = (field.settings as { currency?: unknown } | undefined)?.currency;
        return field.type === 'money' && typeof currency !== 'string'
            ? `\`${field.name}\` can't be summed: amounts add up only in one \`currency\`.`
            : null;
    });
    check('dates', (field) =>
        DATE_TYPES.includes(field.type)
            ? null
            : `\`${field.name}\` must be a \`date\` or a \`datetime\` to be grouped by period.`,
    );
    check('groupBy', (field) =>
        UNGROUPABLE_TYPES.includes(field.type)
            ? `The items can't be grouped by a \`${field.type}\` field.`
            : null,
    );
}

function checkResource(resource: ResourceInput, path: string, issues: ValidationIssue[]) {
    const names = fieldNames(resource.fields);
    if (names.size !== resource.fields.length) {
        issues.push({ path: `${path}.fields`, message: 'Field names must be unique.' });
    }
    checkTypes(resource, names, path, issues);
    if (resource.form?.layout !== undefined) {
        // The layout can name the fields of the types: the forms of the other types leave them out.
        const typeNames = (resource.types ?? []).flatMap((type) => [...fieldNames(type.fields)]);
        checkLayout(
            resource.form.layout,
            new Set([...names, ...typeNames]),
            `${path}.form.layout`,
            issues,
        );
    }
    (resource.list?.columns ?? []).forEach((column, index) => {
        if (column.field !== undefined && !names.has(column.field)) {
            issues.push({
                path: `${path}.list.columns.${index}.field`,
                message: `No field named \`${column.field}\`.`,
            });
        }
    });
    const calendar = resource.list?.calendar;
    if (calendar !== undefined) {
        const field = resource.fields.find((candidate) => candidate.name === calendar.field);
        const filter = calendar.filter ?? calendar.field;
        if (field === undefined) {
            issues.push({
                path: `${path}.list.calendar.field`,
                message: `No field named \`${calendar.field}\`.`,
            });
        } else if (!['date', 'datetime', 'daterange'].includes(field.type)) {
            issues.push({
                path: `${path}.list.calendar.field`,
                message: 'The field of a calendar must be a `date`, a `datetime` or a `daterange`.',
            });
        }
        if (
            !(resource.list?.filters ?? []).some(
                (candidate) => candidate.id === filter && candidate.type === 'date-range',
            )
        ) {
            issues.push({
                path: `${path}.list.calendar`,
                message: `The calendar needs a \`date-range\` filter \`${filter}\` in the list.`,
            });
        }
    }
    checkAggregates(resource, path, issues);
    (resource.actions ?? []).forEach((action, index) => {
        if (action.layout !== undefined) {
            checkLayout(
                action.layout,
                fieldNames(action.fields ?? []),
                `${path}.actions.${index}.layout`,
                issues,
            );
        }
    });
    if (resource.kind === 'media') {
        const file = resource.fields.findIndex((field) => field.name === 'file');
        const field = resource.fields[file];
        if (field === undefined) {
            issues.push({
                path: `${path}.fields`,
                message: 'A resource of kind `media` needs a `file` field.',
            });
        } else if (field.type !== 'file' || field.multiple === true) {
            issues.push({
                path: `${path}.fields.${file}`,
                message: 'The `file` field of a `media` resource must be a single `file`.',
            });
        }
    }
    allFields(resource, path).forEach(({ field, path: fieldPath }) => {
        // The URL of the page of an item on the site is a key of every item (decision 0131)
        if (field.name === SITE_URL_KEY) {
            issues.push({
                path: `${fieldPath}.name`,
                message: `\`${SITE_URL_KEY}\` is reserved for the URL of the page of an item on the site.`,
            });
        }
        if (field.type === 'relation' && field.resource === undefined) {
            issues.push({
                path: `${fieldPath}.resource`,
                message: 'A `relation` field needs a `resource`.',
            });
        } else if (field.type === 'relation' && Array.isArray(field.resource)) {
            issues.push({
                path: `${fieldPath}.resource`,
                message: 'A `relation` field names one resource.',
            });
        }
    });
}

/**
 * Checks what the schema can't: references between parts of a definition (layout nodes and
 * columns that name existing fields, relations, `media` and `image` fields that name a resource,
 * unique names, no field `siteUrl`), the types of resources, the `file` field of `media`
 * resources, and the places that name a flow (decision 0132).
 */
export function lintDefinition(definition: DefinitionInput): ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const resourceIds = new Set(definition.resources.map((resource) => resource.id));
    const libraries = definition.resources
        .filter((resource) => resource.kind === 'media')
        .map((resource) => resource.id);
    definition.resources.forEach((resource, index) => {
        checkResource(resource, `resources.${index}`, issues);
        if (resource.summary !== undefined) {
            const summaryPath = `resources.${index}.summary`;
            const period = resource.summary.period;
            if (period !== undefined) {
                checkPeriod(period, `${summaryPath}.period`, issues);
                if (getSummaryPeriodFilter(resource) === null) {
                    issues.push({
                        path: `${summaryPath}.period${period.filter !== undefined ? '.filter' : ''}`,
                        message:
                            period.filter !== undefined
                                ? `The list of \`${resource.id}\` has no \`date-range\` filter \`${period.filter}\`.`
                                : `The period of a summary is a \`date-range\` filter of the list of \`${resource.id}\`: it has none.`,
                    });
                }
            }
            checkWidgets(definition, resource.summary.widgets, `${summaryPath}.widgets`, issues, {
                summaryOf: resource.id,
                hasPeriod: period !== undefined,
            });
        }
        if (resource.show !== undefined) {
            // The page of an item (decision 0123): its widgets and its period, as on a dashboard
            const showPath = `resources.${index}.show`;
            const period = resource.show.period;
            if (period !== undefined) {
                checkPeriod(period, `${showPath}.period`, issues);
            }
            checkWidgets(definition, resource.show.widgets ?? [], `${showPath}.widgets`, issues, {
                hasPeriod: period !== undefined,
                overview: 'page',
            });
        }
        allFields(resource, `resources.${index}`).forEach(({ field, path }) => {
            if (
                field.type === 'relation' &&
                typeof field.resource === 'string' &&
                !resourceIds.has(field.resource)
            ) {
                issues.push({
                    path: `${path}.resource`,
                    message: `No resource \`${field.resource}\`.`,
                });
            }
            if (field.type === 'media' || field.type === 'image') {
                const fieldPath = `${path}.resource`;
                if (field.resource === undefined) {
                    // Every library of the definition (decision 0027).
                    if (libraries.length === 0) {
                        issues.push({
                            path: fieldPath,
                            message: `${field.type === 'image' ? 'An' : 'A'} \`${field.type}\` field needs a resource of kind \`media\`.`,
                        });
                    }
                } else {
                    const named =
                        typeof field.resource === 'string' ? [field.resource] : field.resource;
                    named.forEach((id, idIndex) => {
                        if (!libraries.includes(id)) {
                            issues.push({
                                path:
                                    typeof field.resource === 'string'
                                        ? fieldPath
                                        : `${fieldPath}.${String(idIndex)}`,
                                message: `No resource of kind \`media\` named \`${id}\`.`,
                            });
                        }
                    });
                }
                // A field without transforms keeps no crop (decision 0087).
                if (field.transforms === false) {
                    if (field.ratios !== undefined && field.ratios.length > 0) {
                        issues.push({
                            path: `${path}.ratios`,
                            message: 'A field without transforms has no editor to suggest ratios.',
                        });
                    }
                    field.rules?.forEach((rule, ruleIndex) => {
                        if (rule.rule === 'crop') {
                            issues.push({
                                path: `${path}.rules.${String(ruleIndex)}`,
                                message:
                                    'A field without transforms keeps no crop for the `crop` rule.',
                            });
                        }
                    });
                }
            }
        });
    });
    checkDashboards(definition, issues);
    checkParents(definition, issues);
    checkOpenPages(definition, issues);
    checkFlows(definition, issues);
    return issues;
}

/**
 * Guided flows (decision 0132): the layout of each step names its fields, and the places that
 * start a flow (`createFlows`, `flow` actions and menu entries) name a flow of the definition. The
 * `flow` widgets are checked with the other widgets.
 */
function checkFlows(definition: DefinitionInput, issues: ValidationIssue[]) {
    const flows = new Set((definition.flows ?? []).map((flow) => flow.id));
    (definition.flows ?? []).forEach((flow, index) => {
        flow.steps.forEach((step, stepIndex) => {
            const path = `flows.${index}.steps.${stepIndex}`;
            const fields = step.fields ?? [];
            const names = fieldNames(fields);
            if (names.size !== fields.length) {
                issues.push({ path: `${path}.fields`, message: 'Field names must be unique.' });
            }
            if (step.layout !== undefined) {
                checkLayout(step.layout, names, `${path}.layout`, issues);
            }
        });
    });
    definition.resources.forEach((resource, index) => {
        (resource.createFlows ?? []).forEach((id, flowIndex) => {
            if (!flows.has(id)) {
                issues.push({
                    path: `resources.${index}.createFlows.${flowIndex}`,
                    message: `No flow \`${id}\`.`,
                });
            }
        });
        (resource.actions ?? []).forEach((action, actionIndex) => {
            if (action.kind === 'flow' && action.flow !== undefined && !flows.has(action.flow)) {
                issues.push({
                    path: `resources.${index}.actions.${actionIndex}.flow`,
                    message: `No flow \`${action.flow}\`.`,
                });
            }
        });
    });
    const checkMenu = (items: MenuItem[], path: string) => {
        items.forEach((item, index) => {
            const itemPath = `${path}.${index}`;
            if (item.type === 'flow') {
                if (item.flow === undefined) {
                    issues.push({ path: itemPath, message: 'A `flow` entry needs a `flow`.' });
                } else if (!flows.has(item.flow)) {
                    issues.push({ path: `${itemPath}.flow`, message: `No flow \`${item.flow}\`.` });
                }
            }
            if (item.children !== undefined) {
                checkMenu(item.children, `${itemPath}.children`);
            }
        });
    };
    Object.entries(definition.menus ?? {}).forEach(([name, items]) => {
        checkMenu(items, `menus.${name}`);
    });
}

/** The pages that items open (decision 0120): a page of `pages` with one param, for its id. */
function checkOpenPages(definition: DefinitionInput, issues: ValidationIssue[]) {
    definition.resources.forEach((resource, index) => {
        const id = getOpenPage(resource.open);
        if (id === null) {
            return;
        }
        const path = `resources.${index}.open`;
        const page = definition.pages?.[id];
        if (page === undefined) {
            issues.push({ path, message: `No page \`${id}\`.` });
            return;
        }
        const count = (page.params ?? []).length;
        if (count !== 1) {
            issues.push({
                path,
                message: `The page \`${id}\` needs one param, for the id of the item: it has ${count}.`,
            });
        }
    });
}

/**
 * The `parent` of resources and pages (decision 0093): a page of `pages` that the app can link
 * to, or for a page, a resource of the definition, and no chain that comes back to where it
 * started.
 */
function checkParents(definition: DefinitionInput, issues: ValidationIssue[]) {
    const pages = definition.pages ?? {};
    const resourceIds = new Set(definition.resources.map((resource) => resource.id));
    const checkPage = (page: string, path: string) => {
        const target = pages[page];
        if (target === undefined) {
            issues.push({ path, message: `No page \`${page}\`.` });
        } else if (page === HOME_PAGE) {
            issues.push({ path, message: 'The home page is never a parent.' });
        } else if ((target.params ?? []).length > 0) {
            issues.push({
                path,
                message: `The page \`${page}\` has \`params\`: no link leads to it.`,
            });
        }
    };
    // Each resource and page by a key, and the key of its parent
    const parentOf = new Map<string, string>();
    definition.resources.forEach((resource, index) => {
        if (resource.parent !== undefined) {
            checkPage(resource.parent, `resources.${index}.parent`);
            parentOf.set(`resource:${resource.id}`, `page:${resource.parent}`);
        }
    });
    Object.entries(pages).forEach(([id, page]) => {
        if (page.parent === undefined) {
            return;
        }
        const path = `pages.${id}.parent`;
        if (typeof page.parent === 'string') {
            if (page.parent === id) {
                issues.push({ path, message: 'A page is not its own parent.' });
                return;
            }
            checkPage(page.parent, path);
            parentOf.set(`page:${id}`, `page:${page.parent}`);
        } else {
            if (!resourceIds.has(page.parent.resource)) {
                issues.push({
                    path: `${path}.resource`,
                    message: `No resource \`${page.parent.resource}\`.`,
                });
            }
            parentOf.set(`page:${id}`, `resource:${page.parent.resource}`);
        }
    });
    // A chain that comes back to where it started: reported once, on the first of its members
    const reported = new Set<string>();
    parentOf.forEach((_, start) => {
        const seen: string[] = [start];
        let current = parentOf.get(start);
        while (current !== undefined && current !== start && !seen.includes(current)) {
            seen.push(current);
            current = parentOf.get(current);
        }
        if (current !== start || seen.some((key) => reported.has(key))) {
            return;
        }
        seen.forEach((key) => reported.add(key));
        const [kind, id] = start.split(':') as [string, string];
        const index = definition.resources.findIndex((resource) => resource.id === id);
        issues.push({
            path: kind === 'page' ? `pages.${id}.parent` : `resources.${String(index)}.parent`,
            message: `The parents of \`${id}\` come back to it: ${[...seen, start]
                .map((key) => `\`${key.split(':')[1] ?? ''}\``)
                .join(' → ')}.`,
        });
    });
}

/**
 * The dashboards (decision 0084): the widgets of each page whose component is the built-in
 * `dashboard`, and those of `dashboard`, the shorthand of the home page, unless `pages.home` has
 * its own, which can't come with them. Only a `dashboard` page has widgets.
 */
function checkDashboards(definition: DefinitionInput, issues: ValidationIssue[]) {
    const home = definition.pages?.[HOME_PAGE];
    const homePeriod =
        (home?.component === DASHBOARD_COMPONENT ? home.period : undefined) ??
        definition.dashboard?.period;
    Object.entries(definition.pages ?? {}).forEach(([id, page]) => {
        if (page.period !== undefined) {
            if (page.component !== DASHBOARD_COMPONENT) {
                issues.push({
                    path: `pages.${id}.period`,
                    message: `Only a \`${DASHBOARD_COMPONENT}\` page has a period.`,
                });
            } else {
                checkPeriod(page.period, `pages.${id}.period`, issues);
            }
        }
        if (page.widgets === undefined) {
            return;
        }
        if (page.component !== DASHBOARD_COMPONENT) {
            issues.push({
                path: `pages.${id}.widgets`,
                message: `Only a \`${DASHBOARD_COMPONENT}\` page has widgets.`,
            });
            return;
        }
        checkWidgets(definition, page.widgets, `pages.${id}.widgets`, issues, {
            hasPeriod: (id === HOME_PAGE ? homePeriod : page.period) !== undefined,
        });
    });
    if (definition.dashboard === undefined) {
        return;
    }
    if (definition.dashboard.period !== undefined) {
        if (home?.component === DASHBOARD_COMPONENT && home.period !== undefined) {
            issues.push({
                path: 'dashboard.period',
                message: `\`pages.${HOME_PAGE}.period\` replaces it: set only one.`,
            });
        } else {
            checkPeriod(definition.dashboard.period, 'dashboard.period', issues);
        }
    }
    if (home?.component === DASHBOARD_COMPONENT && home.widgets !== undefined) {
        if (definition.dashboard.widgets.length > 0) {
            issues.push({
                path: 'dashboard.widgets',
                message: `\`pages.${HOME_PAGE}.widgets\` replaces them: set only one.`,
            });
        }
        return;
    }
    checkWidgets(definition, definition.dashboard.widgets, 'dashboard.widgets', issues, {
        hasPeriod: homePeriod !== undefined,
    });
}

/** A period (decision 0084): its options once each, and its default among them. */
function checkPeriod(period: OverviewPeriod, path: string, issues: ValidationIssue[]) {
    if (new Set(period.options).size !== period.options.length) {
        issues.push({ path: `${path}.options`, message: 'Each period is offered once.' });
    }
    if (period.default !== undefined && !period.options.includes(period.default)) {
        issues.push({
            path: `${path}.default`,
            message: `\`${period.default}\` isn't one of the options.`,
        });
    }
}

const FILTER_PARAM = /^filter\[([^\]]+)\]/;

/** The settings of a widget that go with a `resource`. */
const RESOURCE_SETTINGS = ['query', 'measure', 'group', 'target', 'points', 'by', 'split'] as const;

/** The settings of a built-in widget that only some types have (decision 0089), and those types. */
const TYPED_SETTINGS: Record<string, readonly string[]> = {
    goodWhen: ['metric', 'table'],
    points: ['metric', 'table'],
    by: ['metric'],
    split: ['series'],
    sources: ['series'],
    stacked: ['series'],
    rows: ['table'],
    maxRows: ['table'],
    wrap: ['list'],
};

/** A `measure` of the aggregates of a list: `count`, or the `sum:` of a field of its `sum`. */
function checkMeasure(
    value: unknown,
    resource: ResourceInput,
    path: string,
    issues: ValidationIssue[],
) {
    if (value === undefined) {
        return;
    }
    const measure = typeof value === 'string' ? parseAggregateMeasure(value) : null;
    if (measure === null) {
        issues.push({ path, message: 'The measure must be `count` or `sum:{field}`.' });
    } else if (
        measure.type === 'sum' &&
        !(resource.list?.aggregates?.sum ?? []).includes(measure.field)
    ) {
        issues.push({
            path,
            message: `The list of \`${resource.id}\` can't sum \`${measure.field}\`: it isn't in the \`sum\` of its aggregates.`,
        });
    }
}

/** A group on the period of a date of the aggregates of a list: `day:created_at`. */
function checkPeriodGroup(
    value: unknown,
    resource: ResourceInput,
    path: string,
    issues: ValidationIssue[],
    what: string,
) {
    const group = typeof value === 'string' ? parseAggregateGroup(value) : null;
    if (group?.type !== 'period') {
        issues.push({ path, message: `${what} needs a period of a date: \`day:created_at\`.` });
    } else if (!(resource.list?.aggregates?.dates ?? []).includes(group.field)) {
        issues.push({
            path,
            message: `The list of \`${resource.id}\` can't group by \`${group.field}\`: it isn't in the \`dates\` of its aggregates.`,
        });
    }
}

/** A field of the `groupBy` of the aggregates of a list. */
function checkGroupByField(
    value: unknown,
    resource: ResourceInput,
    path: string,
    issues: ValidationIssue[],
) {
    if (typeof value !== 'string' || !(resource.list?.aggregates?.groupBy ?? []).includes(value)) {
        issues.push({
            path,
            message: `The list of \`${resource.id}\` can't group by \`${String(value)}\`: it isn't in the \`groupBy\` of its aggregates.`,
        });
    }
}

/** The filters of a query of a widget or of a source: filters of the list, never the paging. */
function checkQuery(
    query: unknown,
    resource: ResourceInput,
    path: string,
    issues: ValidationIssue[],
) {
    if (query === null || typeof query !== 'object') {
        return;
    }
    const filters = new Set((resource.list?.filters ?? []).map((filter) => filter.id));
    Object.keys(query).forEach((key) => {
        const filter = FILTER_PARAM.exec(key)?.[1];
        if ((WIDGET_RESERVED_QUERY_PARAMS as readonly string[]).includes(key)) {
            issues.push({ path: `${path}.${key}`, message: `The client sets \`${key}\`.` });
        } else if (filter !== undefined && !filters.has(filter)) {
            issues.push({
                path: `${path}.${key}`,
                message: `The list of \`${resource.id}\` has no filter \`${filter}\`.`,
            });
        }
    });
}

/** `period`: a `date-range` filter of the list of the resource. */
function checkPeriodFilter(
    period: unknown,
    resource: ResourceInput,
    path: string,
    issues: ValidationIssue[],
) {
    if (
        typeof period === 'string' &&
        !(resource.list?.filters ?? []).some(
            (filter) => filter.id === period && filter.type === 'date-range',
        )
    ) {
        issues.push({
            path,
            message: `The list of \`${resource.id}\` has no \`date-range\` filter \`${period}\`.`,
        });
    }
}

/**
 * The `sources` of a `series` or the `rows` of a `table` (decision 0089): each on a resource that
 * exists and declares aggregates, with a measure, a group on a period of a date (required for a
 * line of a series), a period and a query, and an alert, that its list declares.
 */
function checkSources(
    definition: DefinitionInput,
    widget: Widget,
    path: string,
    issues: ValidationIssue[],
    hasPeriod: boolean,
) {
    const settings = widget.settings ?? {};
    const key = widget.type === 'series' ? 'sources' : 'rows';
    const entries = settings[key];
    if (!Array.isArray(entries)) {
        return;
    }
    const sources = getWidgetSources(widget);
    // One chart has one period: the lines of a series, or the trends of a table, share it
    const periods = new Set(
        sources.flatMap((source) => {
            const group = source.group !== null ? parseAggregateGroup(source.group) : null;
            return group?.type === 'period' ? [group.period] : [];
        }),
    );
    if (periods.size > 1) {
        issues.push({
            path: `${path}.settings.${key}`,
            message: `Its ${widget.type === 'series' ? 'lines' : 'trends'} have different periods (${[...periods].join(', ')}): they share one.`,
        });
    }
    entries.forEach((entry: unknown, index) => {
        const sourcePath = `${path}.settings.${key}.${index}`;
        const source = sources[index];
        if (source === undefined || entry === null || typeof entry !== 'object') {
            return;
        }
        const raw = entry as Record<string, unknown>;
        const resource = definition.resources.find((candidate) => candidate.id === source.resource);
        if (resource === undefined) {
            issues.push({
                path: `${sourcePath}.resource`,
                message: `No resource \`${source.resource}\`.`,
            });
            return;
        }
        if (resource.list?.aggregates === undefined) {
            issues.push({
                path: `${sourcePath}.resource`,
                message: `The list of \`${resource.id}\` declares no \`aggregates\`.`,
            });
            return;
        }
        checkMeasure(raw.measure, resource, `${sourcePath}.measure`, issues);
        const groupKey = widget.type === 'series' ? 'group' : 'points';
        if (widget.type === 'series' || source.group !== null) {
            checkPeriodGroup(
                source.group,
                resource,
                `${raw[groupKey] !== undefined ? sourcePath : `${path}.settings`}.${groupKey}`,
                issues,
                widget.type === 'series' ? 'A line of a `series`' : 'The trend of a row',
            );
        }
        if (typeof source.period === 'string') {
            // The widget's own `period` is checked with the widget
            if (!hasPeriod && raw.period !== undefined) {
                issues.push({
                    path: `${raw.period !== undefined ? sourcePath : `${path}.settings`}.period`,
                    message: 'Its overview has no `period`.',
                });
            }
            checkPeriodFilter(
                source.period,
                resource,
                `${raw.period !== undefined ? sourcePath : `${path}.settings`}.period`,
                issues,
            );
        }
        checkQuery(raw.query, resource, `${sourcePath}.query`, issues);
        const alert = raw.alert as Record<string, unknown> | undefined;
        if (alert !== undefined && alert !== null && typeof alert === 'object') {
            checkQuery(alert.query, resource, `${sourcePath}.alert.query`, issues);
        }
    });
}

/**
 * The measure and the group of a widget on a resource (decision 0084): a `sum:` and a group name
 * aggregates of its list, a `series` needs a period of a date, a `breakdown` a field of `groupBy`,
 * and a `list` has neither.
 */
function checkAggregateSettings(
    widget: { type: string; settings?: Record<string, unknown> | undefined },
    resource: ResourceInput,
    path: string,
    issues: ValidationIssue[],
) {
    const settings = widget.settings ?? {};
    const aggregates = resource.list?.aggregates ?? {};
    const grouped = (GROUPED_WIDGET_TYPES as readonly string[]).includes(widget.type);
    if (widget.type === 'list') {
        ['measure', 'group'].forEach((key) => {
            if (settings[key] !== undefined) {
                issues.push({
                    path: `${path}.settings.${key}`,
                    message: `A \`list\` shows items: it has no \`${key}\`.`,
                });
            }
        });
        return;
    }
    if (settings.measure !== undefined) {
        const measure =
            typeof settings.measure === 'string' ? parseAggregateMeasure(settings.measure) : null;
        if (measure === null) {
            issues.push({
                path: `${path}.settings.measure`,
                message: 'The measure must be `count` or `sum:{field}`.',
            });
        } else if (measure.type === 'sum' && !(aggregates.sum ?? []).includes(measure.field)) {
            issues.push({
                path: `${path}.settings.measure`,
                message: `The list of \`${resource.id}\` can't sum \`${measure.field}\`: it isn't in the \`sum\` of its aggregates.`,
            });
        }
    }
    if (!grouped) {
        if (settings.group !== undefined) {
            issues.push({
                path: `${path}.settings.group`,
                message: `A \`${widget.type}\` isn't grouped: only a \`series\` and a \`breakdown\` are.`,
            });
        }
        if (widget.type === 'metric') {
            if (resource.list?.aggregates === undefined) {
                issues.push({
                    path: `${path}.settings.resource`,
                    message: `The list of \`${resource.id}\` declares no \`aggregates\`: a \`metric\` reads them.`,
                });
                return;
            }
            if (settings.points !== undefined) {
                checkPeriodGroup(
                    settings.points,
                    resource,
                    `${path}.settings.points`,
                    issues,
                    'The trend of a `metric`',
                );
            }
            if (settings.by !== undefined) {
                checkGroupByField(settings.by, resource, `${path}.settings.by`, issues);
            }
        }
        return;
    }
    const group = typeof settings.group === 'string' ? parseAggregateGroup(settings.group) : null;
    if (widget.type === 'series') {
        if (group?.type !== 'period') {
            issues.push({
                path: `${path}.settings.group`,
                message:
                    'A `series` on a resource needs a `group` on the period of a date: `day:created_at`.',
            });
        } else if (!(aggregates.dates ?? []).includes(group.field)) {
            issues.push({
                path: `${path}.settings.group`,
                message: `The list of \`${resource.id}\` can't group by \`${group.field}\`: it isn't in the \`dates\` of its aggregates.`,
            });
        }
        if (settings.split !== undefined) {
            checkGroupByField(settings.split, resource, `${path}.settings.split`, issues);
            // Each line reads the aggregates filtered by its value
            if (
                !(resource.list?.filters ?? []).some(
                    (filter) => filter.id === settings.split && filter.type !== 'date-range',
                )
            ) {
                issues.push({
                    path: `${path}.settings.split`,
                    message: `The list of \`${resource.id}\` has no filter \`${String(settings.split)}\` to read each of its values.`,
                });
            }
        }
        return;
    }
    if (group?.type !== 'field') {
        issues.push({
            path: `${path}.settings.group`,
            message: 'A `breakdown` on a resource needs a `group` on a field: `status`.',
        });
    } else if (!(aggregates.groupBy ?? []).includes(group.field)) {
        issues.push({
            path: `${path}.settings.group`,
            message: `The list of \`${resource.id}\` can't group by \`${group.field}\`: it isn't in the \`groupBy\` of its aggregates.`,
        });
    }
}

/**
 * The widgets of a dashboard or of the summary of a resource (decisions 0064 and 0084): unique ids,
 * and the built-in types on a resource that exists, with filters of its list and aggregates it
 * declares. A `stat` that counts reads the total of the list, so the list can't be paged with
 * cursors, which give no total. Only the widgets of a summary follow its list (`followsList`): those
 * on its resource, and those with data of their own.
 */
function checkWidgets(
    definition: DefinitionInput,
    widgets: Widget[],
    widgetsPath: string,
    issues: ValidationIssue[],
    {
        summaryOf,
        hasPeriod = false,
        overview = summaryOf !== undefined ? 'summary' : 'dashboard',
    }: { summaryOf?: string; hasPeriod?: boolean; overview?: string } = {},
) {
    const ids = new Set<string>();
    widgets.forEach((widget, index) => {
        const path = `${widgetsPath}.${index}`;
        if (ids.has(widget.id)) {
            issues.push({ path: `${path}.id`, message: `Duplicate widget id \`${widget.id}\`.` });
        }
        ids.add(widget.id);
        const follows = widget.settings?.followsList;
        if (follows !== undefined) {
            const other = getWidgetResource(widget)?.resource;
            if (summaryOf === undefined) {
                issues.push({
                    path: `${path}.settings.followsList`,
                    message: 'Only the widgets of the summary of a resource follow its list.',
                });
            } else if (other !== undefined && other !== summaryOf) {
                issues.push({
                    path: `${path}.settings.followsList`,
                    message: `A widget on \`${other}\` doesn't follow the list of \`${summaryOf}\`.`,
                });
            }
        }
        if (widget.type === FLOW_WIDGET_TYPE) {
            // A widget that starts a flow (decision 0132): its flow, and no other settings to read
            const flow = widget.settings?.flow;
            if (flow === undefined) {
                issues.push({
                    path: `${path}.settings`,
                    message: 'A `flow` widget needs `settings.flow`.',
                });
            } else if (!(definition.flows ?? []).some((candidate) => candidate.id === flow)) {
                issues.push({ path: `${path}.settings.flow`, message: `No flow \`${flow}\`.` });
            }
            return;
        }
        if (!isBuiltInWidgetType(widget.type)) {
            return;
        }
        if (widget.settings?.flow !== undefined) {
            issues.push({
                path: `${path}.settings.flow`,
                message: `Only a \`${FLOW_WIDGET_TYPE}\` widget has \`flow\`.`,
            });
        }
        const settings = widget.settings ?? {};
        const onResource = typeof settings.resource === 'string';
        if (settings.period !== undefined && !hasPeriod) {
            issues.push({
                path: `${path}.settings.period`,
                message: `Its ${overview} has no \`period\`.`,
            });
        }
        Object.entries(TYPED_SETTINGS).forEach(([key, types]) => {
            if (settings[key] !== undefined && !types.includes(widget.type)) {
                issues.push({
                    path: `${path}.settings.${key}`,
                    message: `Only a ${types.map((type) => `\`${type}\``).join(' or a ')} has \`${key}\`.`,
                });
            }
        });
        const sourcesKey = widget.type === 'series' ? 'sources' : 'rows';
        if (
            settings[sourcesKey] !== undefined &&
            TYPED_SETTINGS[sourcesKey]?.includes(widget.type)
        ) {
            if (onResource) {
                issues.push({
                    path: `${path}.settings.${sourcesKey}`,
                    message: `\`${sourcesKey}\` name their resources: the widget has no \`resource\`.`,
                });
                return;
            }
            ['query', 'measure', 'target', 'by', 'split'].forEach((key) => {
                if (settings[key] !== undefined) {
                    issues.push({
                        path: `${path}.settings.${key}`,
                        message: `\`${key}\` goes with a \`resource\`, not \`${sourcesKey}\`.`,
                    });
                }
            });
            checkSources(definition, widget, path, issues, hasPeriod);
            return;
        }
        if (!onResource) {
            if (typeof settings.period === 'string') {
                issues.push({
                    path: `${path}.settings.period`,
                    message:
                        '`period` names a `date-range` filter of the list of its `resource`: without one, it can only be `false`.',
                });
            }
            RESOURCE_SETTINGS.forEach((key) => {
                if (settings[key] !== undefined) {
                    issues.push({
                        path: `${path}.settings.${key}`,
                        message: `\`${key}\` goes with a \`resource\`.`,
                    });
                }
            });
            return;
        }
        if (!(RESOURCE_WIDGET_TYPES as readonly string[]).includes(widget.type)) {
            issues.push({
                path: `${path}.settings.resource`,
                message: `A \`${widget.type}\` widget has data of its own: it can't read a resource.`,
            });
            return;
        }
        const resource = definition.resources.find(
            (candidate) => candidate.id === settings.resource,
        );
        if (resource === undefined) {
            issues.push({
                path: `${path}.settings.resource`,
                message: `No resource \`${String(settings.resource)}\`.`,
            });
            return;
        }
        if (settings.target !== undefined && widget.type !== 'stat' && widget.type !== 'metric') {
            issues.push({
                path: `${path}.settings.target`,
                message: 'Only a `stat` and a `metric` have a `target`.',
            });
        }
        checkAggregateSettings(widget, resource, path, issues);
        const sums = typeof settings.measure === 'string' && settings.measure.startsWith('sum:');
        if (widget.type === 'stat' && !sums && resource.list?.pagination === 'cursor') {
            issues.push({
                path: `${path}.settings.resource`,
                message: `The list of \`${resource.id}\` is paged with cursors and has no total: it can't feed a \`stat\` that counts.`,
            });
        }
        checkPeriodFilter(settings.period, resource, `${path}.settings.period`, issues);
        checkQuery(settings.query, resource, `${path}.settings.query`, issues);
    });
}
