// `@panneau/protocol/schemas`: the zod schemas of the protocol, to parse or check its documents
// with zod. Each one is typed as a `z.ZodType` of the type that the main entry point exports, so
// that zod's own types stay out of Panneau's public API (#554). Their output type follows the
// protocol's semver; how they are built with zod (`.shape`, `.extend()`…) doesn't.
import type { z } from 'zod';

import type {
    Abilities,
    Action,
    ActionConfirm,
    ActionInput,
    ActionItemResult,
    ActionPlacement,
    ActionRequest,
    ActionResult,
    ActionRun,
    ActionRunResponse,
    ActionScope,
    AddressSettings,
    AddressValue,
    AgentAction,
    AgentBlockType,
    AgentConfirmationRequired,
    AgentDescribeArguments,
    AgentDescribePart,
    AgentDescribeResult,
    AgentField,
    AgentFindItemsArguments,
    AgentFindItemsResult,
    AgentGetItemArguments,
    AgentListItem,
    AgentResourceDescription,
    AgentResourceList,
    AgentResourceSummary,
    AgentRunActionArguments,
    AgentRunActionResult,
    AgentSaveItemArguments,
    AgentUploadFileArguments,
    AgentUploadFileResult,
    Agents,
    Auth,
    AuthProvider,
    AuthToken,
    BlockType,
    BootConfig,
    BootConfigInput,
    BreakdownWidgetData,
    BreakdownWidgetItem,
    Column,
    Condition,
    Connection,
    ConnectionTokenRequest,
    ConnectionTokenResponse,
    ConnectionsResponse,
    ContextOption,
    ContextOptionsResponse,
    ContextParam,
    CursorPagination,
    DashboardPageResponse,
    DateRangeSettings,
    DateRangeValue,
    DateSettings,
    DateShortcut,
    Definition,
    DefinitionContext,
    DefinitionInput,
    DefinitionTheme,
    DurationSettings,
    EmbedResponse,
    EmbedValue,
    Field,
    FieldCheckRequest,
    FieldCheckResponse,
    Filter,
    Id,
    InterfaceLocale,
    Item,
    ItemResponse,
    LayoutNode,
    LinkSettings,
    LinkTypeSetting,
    LinkValue,
    ListAggregates,
    ListCalendar,
    ListDefinition,
    ListResponse,
    ListWidgetData,
    ListWidgetItem,
    LocationValue,
    MediaInfo,
    MediaItem,
    MediaReference,
    MediaTransform,
    MenuItem,
    MetricWidgetData,
    MoneySettings,
    MoneyValue,
    Option,
    OverviewPeriod,
    Page,
    Pagination,
    Passkey,
    PreviewResponse,
    Problem,
    RecoveryCodes,
    RepeaterSettings,
    Resource,
    ResourceFeatures,
    ResourceInput,
    ResourceSummary,
    ResourceType,
    RichTextSettings,
    RichTextStyle,
    RouteReference,
    Rule,
    SearchResponse,
    SelectSettings,
    Selection,
    SeriesPoint,
    SeriesWidgetData,
    SeriesWidgetSeries,
    Session,
    StatWidgetData,
    StoredFile,
    SummaryPeriod,
    TableWidgetCell,
    TableWidgetColumn,
    TableWidgetData,
    TableWidgetRow,
    Theme,
    ThemeFont,
    ThemeFontFace,
    ThemeFontStylesheet,
    ThemeTokens,
    ToneInput,
    ToneValues,
    TwoFactorChallenge,
    TwoFactorSetup,
    TwoFactorStatus,
    Upload,
    UploadReference,
    UploadResponse,
    UploadSignRequest,
    UploadSignResponse,
    Uploads,
    User,
    WebAuthnOptions,
    Widget,
    WidgetAlert,
    WidgetAlertSettings,
    WidgetBadge,
    WidgetNumberFormat,
    WidgetRowSource,
    WidgetSeriesSource,
    WidgetSettings,
} from './index';
import * as schemas from './index';

export const AbilitiesSchema: z.ZodType<Abilities> = schemas.AbilitiesSchema;
export const ActionConfirmSchema: z.ZodType<ActionConfirm> = schemas.ActionConfirmSchema;
export const ActionItemResultSchema: z.ZodType<ActionItemResult> = schemas.ActionItemResultSchema;
export const ActionPlacementSchema: z.ZodType<ActionPlacement> = schemas.ActionPlacementSchema;
export const ActionRequestSchema: z.ZodType<ActionRequest> = schemas.ActionRequestSchema;
export const ActionResultSchema: z.ZodType<ActionResult> = schemas.ActionResultSchema;
export const ActionRunResponseSchema: z.ZodType<ActionRunResponse> =
    schemas.ActionRunResponseSchema;
export const ActionRunSchema: z.ZodType<ActionRun> = schemas.ActionRunSchema;
export const ActionSchema: z.ZodType<Action, ActionInput> = schemas.ActionSchema;
export const ActionScopeSchema: z.ZodType<ActionScope> = schemas.ActionScopeSchema;
export const AddressSettingsSchema: z.ZodType<AddressSettings> = schemas.AddressSettingsSchema;
export const AddressValueSchema: z.ZodType<AddressValue> = schemas.AddressValueSchema;
export const AgentActionSchema: z.ZodType<AgentAction> = schemas.AgentActionSchema;
export const AgentBlockTypeSchema: z.ZodType<AgentBlockType> = schemas.AgentBlockTypeSchema;
export const AgentConfirmationRequiredSchema: z.ZodType<AgentConfirmationRequired> =
    schemas.AgentConfirmationRequiredSchema;
export const AgentDescribeArgumentsSchema: z.ZodType<AgentDescribeArguments> =
    schemas.AgentDescribeArgumentsSchema;
export const AgentDescribePartSchema: z.ZodType<AgentDescribePart> =
    schemas.AgentDescribePartSchema;
export const AgentDescribeResultSchema: z.ZodType<AgentDescribeResult> =
    schemas.AgentDescribeResultSchema;
export const AgentFieldSchema: z.ZodType<AgentField> = schemas.AgentFieldSchema;
export const AgentFindItemsArgumentsSchema: z.ZodType<AgentFindItemsArguments> =
    schemas.AgentFindItemsArgumentsSchema;
export const AgentFindItemsResultSchema: z.ZodType<AgentFindItemsResult> =
    schemas.AgentFindItemsResultSchema;
export const AgentGetItemArgumentsSchema: z.ZodType<AgentGetItemArguments> =
    schemas.AgentGetItemArgumentsSchema;
export const AgentListItemSchema: z.ZodType<AgentListItem> = schemas.AgentListItemSchema;
export const AgentResourceDescriptionSchema: z.ZodType<AgentResourceDescription> =
    schemas.AgentResourceDescriptionSchema;
export const AgentResourceListSchema: z.ZodType<AgentResourceList> =
    schemas.AgentResourceListSchema;
export const AgentResourceSummarySchema: z.ZodType<AgentResourceSummary> =
    schemas.AgentResourceSummarySchema;
export const AgentRunActionArgumentsSchema: z.ZodType<AgentRunActionArguments> =
    schemas.AgentRunActionArgumentsSchema;
export const AgentRunActionResultSchema: z.ZodType<AgentRunActionResult> =
    schemas.AgentRunActionResultSchema;
export const AgentSaveItemArgumentsSchema: z.ZodType<AgentSaveItemArguments> =
    schemas.AgentSaveItemArgumentsSchema;
export const AgentUploadFileArgumentsSchema: z.ZodType<AgentUploadFileArguments> =
    schemas.AgentUploadFileArgumentsSchema;
export const AgentUploadFileResultSchema: z.ZodType<AgentUploadFileResult> =
    schemas.AgentUploadFileResultSchema;
export const AgentsSchema: z.ZodType<Agents> = schemas.AgentsSchema;
export const AuthProviderSchema: z.ZodType<AuthProvider> = schemas.AuthProviderSchema;
export const AuthSchema: z.ZodType<Auth> = schemas.AuthSchema;
export const AuthTokenSchema: z.ZodType<AuthToken> = schemas.AuthTokenSchema;
export const BlockTypeSchema: z.ZodType<BlockType> = schemas.BlockTypeSchema;
export const BootConfigSchema: z.ZodType<BootConfig, BootConfigInput> = schemas.BootConfigSchema;
export const BreakdownWidgetDataSchema: z.ZodType<BreakdownWidgetData> =
    schemas.BreakdownWidgetDataSchema;
export const BreakdownWidgetItemSchema: z.ZodType<BreakdownWidgetItem> =
    schemas.BreakdownWidgetItemSchema;
export const ColumnSchema: z.ZodType<Column> = schemas.ColumnSchema;
export const ConditionSchema: z.ZodType<Condition> = schemas.ConditionSchema;
export const ConnectionSchema: z.ZodType<Connection> = schemas.ConnectionSchema;
export const ConnectionTokenRequestSchema: z.ZodType<ConnectionTokenRequest> =
    schemas.ConnectionTokenRequestSchema;
export const ConnectionTokenResponseSchema: z.ZodType<ConnectionTokenResponse> =
    schemas.ConnectionTokenResponseSchema;
export const ConnectionsResponseSchema: z.ZodType<ConnectionsResponse> =
    schemas.ConnectionsResponseSchema;
export const ContextOptionSchema: z.ZodType<ContextOption> = schemas.ContextOptionSchema;
export const ContextOptionsResponseSchema: z.ZodType<ContextOptionsResponse> =
    schemas.ContextOptionsResponseSchema;
export const ContextParamSchema: z.ZodType<ContextParam> = schemas.ContextParamSchema;
export const CursorPaginationSchema: z.ZodType<CursorPagination> = schemas.CursorPaginationSchema;
export const DashboardPageResponseSchema: z.ZodType<DashboardPageResponse> =
    schemas.DashboardPageResponseSchema;
export const DateRangeSettingsSchema: z.ZodType<DateRangeSettings> =
    schemas.DateRangeSettingsSchema;
export const DateRangeValueSchema: z.ZodType<DateRangeValue> = schemas.DateRangeValueSchema;
export const DateSettingsSchema: z.ZodType<DateSettings> = schemas.DateSettingsSchema;
export const DateShortcutSchema: z.ZodType<DateShortcut> = schemas.DateShortcutSchema;
export const DefinitionContextSchema: z.ZodType<DefinitionContext> =
    schemas.DefinitionContextSchema;
export const DefinitionSchema: z.ZodType<Definition, DefinitionInput> = schemas.DefinitionSchema;
export const DefinitionThemeSchema: z.ZodType<DefinitionTheme> = schemas.DefinitionThemeSchema;
export const DurationSettingsSchema: z.ZodType<DurationSettings> = schemas.DurationSettingsSchema;
export const EmbedResponseSchema: z.ZodType<EmbedResponse> = schemas.EmbedResponseSchema;
export const EmbedValueSchema: z.ZodType<EmbedValue> = schemas.EmbedValueSchema;
export const FieldCheckRequestSchema: z.ZodType<FieldCheckRequest> =
    schemas.FieldCheckRequestSchema;
export const FieldCheckResponseSchema: z.ZodType<FieldCheckResponse> =
    schemas.FieldCheckResponseSchema;
export const FieldSchema: z.ZodType<Field> = schemas.FieldSchema;
export const FilterSchema: z.ZodType<Filter> = schemas.FilterSchema;
export const IdSchema: z.ZodType<Id> = schemas.IdSchema;
export const InterfaceLocaleSchema: z.ZodType<InterfaceLocale> = schemas.InterfaceLocaleSchema;
export const ItemResponseSchema: z.ZodType<ItemResponse> = schemas.ItemResponseSchema;
export const ItemSchema: z.ZodType<Item> = schemas.ItemSchema;
export const LayoutNodeSchema: z.ZodType<LayoutNode> = schemas.LayoutNodeSchema;
export const LinkSettingsSchema: z.ZodType<LinkSettings> = schemas.LinkSettingsSchema;
export const LinkTypeSettingSchema: z.ZodType<LinkTypeSetting> = schemas.LinkTypeSettingSchema;
export const LinkValueSchema: z.ZodType<LinkValue> = schemas.LinkValueSchema;
export const ListAggregatesSchema: z.ZodType<ListAggregates> = schemas.ListAggregatesSchema;
export const ListCalendarSchema: z.ZodType<ListCalendar> = schemas.ListCalendarSchema;
export const ListDefinitionSchema: z.ZodType<ListDefinition> = schemas.ListDefinitionSchema;
export const ListResponseSchema: z.ZodType<ListResponse> = schemas.ListResponseSchema;
export const ListWidgetDataSchema: z.ZodType<ListWidgetData> = schemas.ListWidgetDataSchema;
export const ListWidgetItemSchema: z.ZodType<ListWidgetItem> = schemas.ListWidgetItemSchema;
export const LocationValueSchema: z.ZodType<LocationValue> = schemas.LocationValueSchema;
export const MediaInfoSchema: z.ZodType<MediaInfo> = schemas.MediaInfoSchema;
export const MediaItemSchema: z.ZodType<MediaItem> = schemas.MediaItemSchema;
export const MediaReferenceSchema: z.ZodType<MediaReference> = schemas.MediaReferenceSchema;
export const MediaTransformSchema: z.ZodType<MediaTransform> = schemas.MediaTransformSchema;
export const MenuItemSchema: z.ZodType<MenuItem> = schemas.MenuItemSchema;
export const MetricWidgetDataSchema: z.ZodType<MetricWidgetData> = schemas.MetricWidgetDataSchema;
export const MoneySettingsSchema: z.ZodType<MoneySettings> = schemas.MoneySettingsSchema;
export const MoneyValueSchema: z.ZodType<MoneyValue> = schemas.MoneyValueSchema;
export const OptionSchema: z.ZodType<Option> = schemas.OptionSchema;
export const OverviewPeriodSchema: z.ZodType<OverviewPeriod> = schemas.OverviewPeriodSchema;
export const PageSchema: z.ZodType<Page> = schemas.PageSchema;
export const PaginationSchema: z.ZodType<Pagination> = schemas.PaginationSchema;
export const PasskeySchema: z.ZodType<Passkey> = schemas.PasskeySchema;
export const PreviewResponseSchema: z.ZodType<PreviewResponse> = schemas.PreviewResponseSchema;
export const ProblemSchema: z.ZodType<Problem> = schemas.ProblemSchema;
export const RecoveryCodesSchema: z.ZodType<RecoveryCodes> = schemas.RecoveryCodesSchema;
export const RepeaterSettingsSchema: z.ZodType<RepeaterSettings> = schemas.RepeaterSettingsSchema;
export const ResourceFeaturesSchema: z.ZodType<ResourceFeatures> = schemas.ResourceFeaturesSchema;
export const ResourceSchema: z.ZodType<Resource, ResourceInput> = schemas.ResourceSchema;
export const ResourceSummarySchema: z.ZodType<ResourceSummary> = schemas.ResourceSummarySchema;
export const ResourceTypeSchema: z.ZodType<ResourceType> = schemas.ResourceTypeSchema;
export const RichTextSettingsSchema: z.ZodType<RichTextSettings> = schemas.RichTextSettingsSchema;
export const RichTextStyleSchema: z.ZodType<RichTextStyle> = schemas.RichTextStyleSchema;
export const RouteReferenceSchema: z.ZodType<RouteReference> = schemas.RouteReferenceSchema;
export const RuleSchema: z.ZodType<Rule> = schemas.RuleSchema;
export const SearchResponseSchema: z.ZodType<SearchResponse> = schemas.SearchResponseSchema;
export const SelectSettingsSchema: z.ZodType<SelectSettings> = schemas.SelectSettingsSchema;
export const SelectionSchema: z.ZodType<Selection> = schemas.SelectionSchema;
export const SeriesPointSchema: z.ZodType<SeriesPoint> = schemas.SeriesPointSchema;
export const SeriesWidgetDataSchema: z.ZodType<SeriesWidgetData> = schemas.SeriesWidgetDataSchema;
export const SeriesWidgetSeriesSchema: z.ZodType<SeriesWidgetSeries> =
    schemas.SeriesWidgetSeriesSchema;
export const SessionSchema: z.ZodType<Session> = schemas.SessionSchema;
export const StatWidgetDataSchema: z.ZodType<StatWidgetData> = schemas.StatWidgetDataSchema;
export const StoredFileSchema: z.ZodType<StoredFile> = schemas.StoredFileSchema;
export const SummaryPeriodSchema: z.ZodType<SummaryPeriod> = schemas.SummaryPeriodSchema;
export const TableWidgetCellSchema: z.ZodType<TableWidgetCell> = schemas.TableWidgetCellSchema;
export const TableWidgetColumnSchema: z.ZodType<TableWidgetColumn> =
    schemas.TableWidgetColumnSchema;
export const TableWidgetDataSchema: z.ZodType<TableWidgetData> = schemas.TableWidgetDataSchema;
export const TableWidgetRowSchema: z.ZodType<TableWidgetRow> = schemas.TableWidgetRowSchema;
export const ThemeFontFaceSchema: z.ZodType<ThemeFontFace> = schemas.ThemeFontFaceSchema;
export const ThemeFontSchema: z.ZodType<ThemeFont> = schemas.ThemeFontSchema;
export const ThemeFontStylesheetSchema: z.ZodType<ThemeFontStylesheet> =
    schemas.ThemeFontStylesheetSchema;
export const ThemeSchema: z.ZodType<Theme> = schemas.ThemeSchema;
export const ThemeTokensSchema: z.ZodType<ThemeTokens> = schemas.ThemeTokensSchema;
export const ToneInputSchema: z.ZodType<ToneInput> = schemas.ToneInputSchema;
export const ToneValuesSchema: z.ZodType<ToneValues> = schemas.ToneValuesSchema;
export const TwoFactorChallengeSchema: z.ZodType<TwoFactorChallenge> =
    schemas.TwoFactorChallengeSchema;
export const TwoFactorSetupSchema: z.ZodType<TwoFactorSetup> = schemas.TwoFactorSetupSchema;
export const TwoFactorStatusSchema: z.ZodType<TwoFactorStatus> = schemas.TwoFactorStatusSchema;
export const UploadReferenceSchema: z.ZodType<UploadReference> = schemas.UploadReferenceSchema;
export const UploadResponseSchema: z.ZodType<UploadResponse> = schemas.UploadResponseSchema;
export const UploadSchema: z.ZodType<Upload> = schemas.UploadSchema;
export const UploadSignRequestSchema: z.ZodType<UploadSignRequest> =
    schemas.UploadSignRequestSchema;
export const UploadSignResponseSchema: z.ZodType<UploadSignResponse> =
    schemas.UploadSignResponseSchema;
export const UploadsSchema: z.ZodType<Uploads> = schemas.UploadsSchema;
export const UserSchema: z.ZodType<User> = schemas.UserSchema;
export const WebAuthnOptionsSchema: z.ZodType<WebAuthnOptions> = schemas.WebAuthnOptionsSchema;
export const WidgetAlertSchema: z.ZodType<WidgetAlert> = schemas.WidgetAlertSchema;
export const WidgetAlertSettingsSchema: z.ZodType<WidgetAlertSettings> =
    schemas.WidgetAlertSettingsSchema;
export const WidgetBadgeSchema: z.ZodType<WidgetBadge> = schemas.WidgetBadgeSchema;
export const WidgetNumberFormatSchema: z.ZodType<WidgetNumberFormat> =
    schemas.WidgetNumberFormatSchema;
export const WidgetRowSourceSchema: z.ZodType<WidgetRowSource> = schemas.WidgetRowSourceSchema;
export const WidgetSchema: z.ZodType<Widget> = schemas.WidgetSchema;
export const WidgetSeriesSourceSchema: z.ZodType<WidgetSeriesSource> =
    schemas.WidgetSeriesSourceSchema;
export const WidgetSettingsSchema: z.ZodType<WidgetSettings> = schemas.WidgetSettingsSchema;
