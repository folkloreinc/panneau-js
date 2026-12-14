// `@panneau/protocol/runtime`: the constants of the protocol and the helpers that run in the
// browser (conditions, portable rules, values, list, search and aggregate queries, problems, image transforms), without the schemas. It
// never imports zod, so that UI packages don't bundle it: `index.test.ts` checks it. Its types are
// those of the main entry point.
export { PROBLEM_CONTENT_TYPE, PROTOCOL_VERSION } from '../version';
export * from '../constants';
export {
    type CurrencyCode,
    CURRENCY_CODES,
    fromMinorUnits,
    getCurrencyDigits,
    isCurrencyCode,
    toMinorUnits,
} from '../currencies';
export {
    type CheckOptions,
    type RuleFailure,
    checkRules,
    checkValues,
    getRequiredLocales,
} from '../rules';
export { evaluateCondition } from '../conditions';
export { type NestedShape, getNestedShape, isBuiltInFieldType, isCompoundField } from '../compound';
export {
    POSTAL_CODE_COUNTRIES,
    getAddressRequiredParts,
    isAddressPart,
    isPostalCode,
    normalizePostalCode,
} from '../addresses';
export {
    type LinkNewTab,
    type LinkType,
    getLinkNewTab,
    getLinkTypes,
    isBuiltInLinkType,
    isExternalUrl,
    resolveLinkNewTab,
} from '../links';
export {
    type ItemImageResource,
    type MediaLibrariesDefinition,
    getImageUrl,
    getItemImageField,
    getItemImageValue,
    getMediaLibraries,
} from '../libraries';
export {
    ITEM_TYPE_KEY,
    getCreatableTypes,
    getItemType,
    getResourceType,
    getTypeFields,
    hasResourceTypes,
} from '../resourceTypes';
export { matchesRatio, parseRatio, renderedCropSize } from '../transforms';
export { lintDefinition } from '../lint';
export type { ValidationIssue } from '../validate';
export {
    type FilterRange,
    type FilterValue,
    type CursorPageMeta,
    type ListQuery,
    isCursorPage,
    fromSearchParams,
    isFilterRange,
    matchesFilterRange,
    toSearchParams,
} from '../query';
export {
    type ReadSearchQueryResult,
    type SearchQuery,
    type SearchableResource,
    SEARCH_DEFAULT_LIMIT,
    SEARCH_MAX_LENGTH,
    SEARCH_MAX_LIMIT,
    SEARCH_MIN_LENGTH,
    isSearchableResource,
    readSearchQuery,
    toSearchQueryParams,
} from '../search';
export { getValue, isFilled } from '../values';
export { getLanguage, getLocalizedValue } from '../localized';
export {
    type FieldLevel,
    type FieldNode,
    type PathStep,
    type TraversalOptions,
    type ValuesVisitor,
    getFieldParts,
    getPathSteps,
    walkFields,
    walkValues,
} from '../traversal';
export { getFieldLabel, humanizeKey, labelOrKey } from '../labels';
export {
    type ContextValues,
    contextBefore,
    formatContextHeader,
    parseContextHeader,
} from '../context';
export { isProblem } from '../problem';
export { type PartialTheme, mergeThemes } from '../themes';
export {
    type DashboardsOf,
    type ReadWidgetDataQueryResult,
    type SummariesOf,
    type WidgetDataRequest,
    type WidgetListQuery,
    DASHBOARD_COMPONENT,
    HOME_PAGE,
    OPEN_PAGE_PREFIX,
    PAGE_PARAM_MAX_LENGTH,
    getDashboardPages,
    getDashboardPeriod,
    getDashboardWidgets,
    getItemHeaderKeys,
    getOpenPage,
    getSummaryPeriodFilter,
    getSummaryResources,
    getSummaryWidgets,
    appendPageParams,
    readItemWidgetDataQuery,
    readPageParams,
    readWidgetDataQuery,
    toWidgetDataParams,
} from '../dashboards';
export {
    type BuiltInWidgetType,
    type CheckWidgetDataOptions,
    type WidgetAggregate,
    type WidgetAggregateRead,
    type WidgetAggregateRole,
    type WidgetChange,
    type WidgetGoodWhen,
    type WidgetLike,
    type WidgetResource,
    type WidgetSeriesPeriod,
    type WidgetTableColumnType,
    type WidgetSource,
    type WidgetSourceAlert,
    BUILT_IN_WIDGET_TYPES,
    FLOW_WIDGET_TYPE,
    GROUPED_WIDGET_TYPES,
    RESOURCE_WIDGET_TYPES,
    WIDGET_BREAKDOWN_MAX_ITEMS,
    WIDGET_FORMAT_CURRENCY_DISPLAYS,
    WIDGET_FORMAT_NOTATIONS,
    WIDGET_FORMAT_SIGN_DISPLAYS,
    WIDGET_FORMAT_STYLES,
    WIDGET_FORMAT_UNIT_DISPLAYS,
    WIDGET_FORMAT_UNITS,
    WIDGET_GOOD_WHEN,
    WIDGET_LIST_MAX_ITEMS,
    WIDGET_METRIC_MAX_PARTS,
    WIDGET_RESERVED_QUERY_PARAMS,
    WIDGET_SERIES_MAX_SERIES,
    WIDGET_SERIES_PERIODS,
    WIDGET_SOURCES_MAX,
    WIDGET_TABLE_ALIGNS,
    WIDGET_TABLE_COLUMN_TYPES,
    WIDGET_TABLE_MAX_COLUMNS,
    WIDGET_TABLE_MAX_ROWS,
    checkWidgetData,
    followsList,
    followsPeriod,
    getChangeTone,
    getTableMaxRows,
    getWidgetAggregates,
    getWidgetChange,
    getWidgetResource,
    getWidgetSources,
    isBuiltInWidgetType,
    isCombinedWidget,
    isWidgetDataEmpty,
    isWidgetUnit,
    readWidgetFormat,
    readsResources,
} from '../widgets';
export {
    type AggregateField,
    type AggregateGroup,
    type AggregateItemsOptions,
    type AggregateMeasure,
    type AggregateQuery,
    type AggregateRequest,
    type AggregateWidgetType,
    type ListAggregatesLike,
    type ReadAggregateQueryResult,
    AGGREGATE_COUNT,
    AGGREGATE_MAX_POINTS,
    aggregateItems,
    getAggregateWidgetType,
    getFilterRange,
    listPeriods,
    nextPeriod,
    parseAggregateGroup,
    parseAggregateMeasure,
    readAggregateQuery,
    startOfPeriod,
    toAggregateParams,
} from '../aggregates';
export {
    type OverviewPeriodOption,
    type PeriodLike,
    type PeriodRange,
    type WidgetPeriod,
    OVERVIEW_PERIODS,
    PERIOD_PARAM,
    findPeriodOption,
    getDefaultPeriod,
    getPeriodRange,
    getPreviousRange,
    isDay,
    isOverviewPeriod,
    localDay,
    readPeriodOption,
} from '../periods';
