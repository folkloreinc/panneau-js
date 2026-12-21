// `@panneau/protocol/schemas`: the zod schemas of the protocol, to parse or check its documents
// with zod. Each one has the name of its type, which this entry point exports too (the main entry
// point exports the same types), and is typed as a `z.ZodType` of that type, so that zod's own
// types stay out of Panneau's public API (#554). What a schema parses follows the protocol's
// semver; how it is built with zod (`.shape`, `.extend()`…) doesn't. Inside the package, the
// schemas are named `…Schema`, apart from their types: a type and a constant of the same name are
// one symbol, which API Extractor reports with its zod shape.
import type { z } from 'zod';

import {
    AbilitiesSchema,
    ActionConfirmSchema,
    type ActionInput,
    ActionItemResultSchema,
    ActionPlacementSchema,
    ActionRelatedGroupSchema,
    ActionRequestSchema,
    ActionResultSchema,
    ActionReviewSchema,
    ActionRunResponseSchema,
    ActionRunSchema,
    ActionSchema,
    ActionScopeSchema,
    AddressSettingsSchema,
    AddressValueSchema,
    AgentActionSchema,
    AgentBlockTypeSchema,
    AgentConfirmationRequiredSchema,
    AgentDescribeArgumentsSchema,
    AgentDescribePartSchema,
    AgentDescribeResultSchema,
    AgentFieldSchema,
    AgentFindItemsArgumentsSchema,
    AgentFindItemsResultSchema,
    AgentGetItemArgumentsSchema,
    AgentListItemSchema,
    AgentResourceDescriptionSchema,
    AgentResourceListSchema,
    AgentResourceSummarySchema,
    AgentRunActionArgumentsSchema,
    AgentRunActionResultSchema,
    AgentSaveItemArgumentsSchema,
    AgentUploadFileArgumentsSchema,
    AgentUploadFileResultSchema,
    AgentsSchema,
    AuthProviderSchema,
    AuthSchema,
    AuthTokenSchema,
    BlockTypeSchema,
    type BootConfigInput,
    BootConfigSchema,
    BreakdownWidgetDataSchema,
    BreakdownWidgetItemSchema,
    ColumnSchema,
    ConditionSchema,
    ConnectionSchema,
    ConnectionTokenRequestSchema,
    ConnectionTokenResponseSchema,
    ConnectionsResponseSchema,
    ContextOptionSchema,
    ContextOptionsResponseSchema,
    ContextParamSchema,
    CursorPaginationSchema,
    DashboardPageResponseSchema,
    DateRangeSettingsSchema,
    DateRangeValueSchema,
    DateSettingsSchema,
    DateShortcutSchema,
    DefinitionContextSchema,
    type DefinitionInput,
    DefinitionSchema,
    DefinitionThemeSchema,
    DurationSettingsSchema,
    EmbedResponseSchema,
    EmbedValueSchema,
    FieldCheckRequestSchema,
    FieldCheckResponseSchema,
    FieldSchema,
    FilterSchema,
    FlowLinkSchema,
    FlowResultSchema,
    FlowRunItemSchema,
    FlowRunResponseSchema,
    FlowRunSchema,
    FlowRunStatusSchema,
    FlowRunStepSchema,
    FlowRunSummarySchema,
    FlowRunsResponseSchema,
    FlowSchema,
    FlowStepRequestSchema,
    FlowStepSchema,
    FlowWidgetDataSchema,
    IdSchema,
    InterfaceLocaleSchema,
    ItemResponseSchema,
    ItemSchema,
    LayoutNodeSchema,
    LinkSettingsSchema,
    LinkTypeSettingSchema,
    LinkValueSchema,
    ListAggregatesSchema,
    ListCalendarSchema,
    ListDefinitionSchema,
    ListResponseSchema,
    ListWidgetDataSchema,
    ListWidgetItemSchema,
    LocationValueSchema,
    MediaInfoSchema,
    MediaItemSchema,
    MediaReferenceSchema,
    MediaTransformSchema,
    MenuItemSchema,
    MetricWidgetDataSchema,
    MoneySettingsSchema,
    MoneyValueSchema,
    NumberSettingsSchema,
    OptionSchema,
    OverviewPeriodSchema,
    PageSchema,
    PaginationSchema,
    PasskeySchema,
    PreviewResponseSchema,
    ProblemSchema,
    RecoveryCodesSchema,
    RelatedItemsSchema,
    RepeaterSettingsSchema,
    ResourceFeaturesSchema,
    type ResourceInput,
    ResourceSchema,
    ResourceShowSchema,
    ResourceSummarySchema,
    ResourceTypeSchema,
    RichTextSettingsSchema,
    RichTextStyleSchema,
    RouteReferenceSchema,
    RuleSchema,
    SearchResponseSchema,
    SelectSettingsSchema,
    SelectionSchema,
    SeriesPointSchema,
    SeriesWidgetDataSchema,
    SeriesWidgetSeriesSchema,
    SessionSchema,
    StatWidgetDataSchema,
    StoredFileSchema,
    SummaryPeriodSchema,
    TableWidgetCellSchema,
    TableWidgetColumnSchema,
    TableWidgetDataSchema,
    TableWidgetRowSchema,
    ThemeFontFaceSchema,
    ThemeFontSchema,
    ThemeFontStylesheetSchema,
    ThemeSchema,
    ThemeTokensSchema,
    ToneInputSchema,
    ToneValuesSchema,
    TwoFactorChallengeSchema,
    TwoFactorSetupSchema,
    TwoFactorStatusSchema,
    UploadReferenceSchema,
    UploadResponseSchema,
    UploadSchema,
    UploadSignRequestSchema,
    UploadSignResponseSchema,
    UploadsSchema,
    UserSchema,
    WebAuthnOptionsSchema,
    WidgetAlertSchema,
    WidgetAlertSettingsSchema,
    WidgetBadgeSchema,
    WidgetNumberFormatSchema,
    WidgetRowSourceSchema,
    WidgetSchema,
    WidgetSeriesSourceSchema,
    WidgetSettingsSchema,
} from './index';

export const Abilities: z.ZodType<Abilities> = AbilitiesSchema;
export type Abilities = z.infer<typeof AbilitiesSchema>;
export const ActionConfirm: z.ZodType<ActionConfirm> = ActionConfirmSchema;
export type ActionConfirm = z.infer<typeof ActionConfirmSchema>;
export const ActionItemResult: z.ZodType<ActionItemResult> = ActionItemResultSchema;
export type ActionItemResult = z.infer<typeof ActionItemResultSchema>;
export const ActionRelatedGroup: z.ZodType<ActionRelatedGroup> = ActionRelatedGroupSchema;
export type ActionRelatedGroup = z.infer<typeof ActionRelatedGroupSchema>;
export const ActionPlacement: z.ZodType<ActionPlacement> = ActionPlacementSchema;
export type ActionPlacement = z.infer<typeof ActionPlacementSchema>;
export const ActionRequest: z.ZodType<ActionRequest> = ActionRequestSchema;
export type ActionRequest = z.infer<typeof ActionRequestSchema>;
export const ActionResult: z.ZodType<ActionResult> = ActionResultSchema;
export type ActionResult = z.infer<typeof ActionResultSchema>;
export const ActionReview: z.ZodType<ActionReview> = ActionReviewSchema;
export type ActionReview = z.infer<typeof ActionReviewSchema>;
export const ActionRunResponse: z.ZodType<ActionRunResponse> = ActionRunResponseSchema;
export type ActionRunResponse = z.infer<typeof ActionRunResponseSchema>;
export const ActionRun: z.ZodType<ActionRun> = ActionRunSchema;
export type ActionRun = z.infer<typeof ActionRunSchema>;
export const Action: z.ZodType<Action, ActionInput> = ActionSchema;
export type Action = z.infer<typeof ActionSchema>;
export const ActionScope: z.ZodType<ActionScope> = ActionScopeSchema;
export type ActionScope = z.infer<typeof ActionScopeSchema>;
export const AddressSettings: z.ZodType<AddressSettings> = AddressSettingsSchema;
export type AddressSettings = z.infer<typeof AddressSettingsSchema>;
export const AddressValue: z.ZodType<AddressValue> = AddressValueSchema;
export type AddressValue = z.infer<typeof AddressValueSchema>;
export const AgentAction: z.ZodType<AgentAction> = AgentActionSchema;
export type AgentAction = z.infer<typeof AgentActionSchema>;
export const AgentBlockType: z.ZodType<AgentBlockType> = AgentBlockTypeSchema;
export type AgentBlockType = z.infer<typeof AgentBlockTypeSchema>;
export const AgentConfirmationRequired: z.ZodType<AgentConfirmationRequired> =
    AgentConfirmationRequiredSchema;
export type AgentConfirmationRequired = z.infer<typeof AgentConfirmationRequiredSchema>;
export const AgentDescribeArguments: z.ZodType<AgentDescribeArguments> =
    AgentDescribeArgumentsSchema;
export type AgentDescribeArguments = z.infer<typeof AgentDescribeArgumentsSchema>;
export const AgentDescribePart: z.ZodType<AgentDescribePart> = AgentDescribePartSchema;
export type AgentDescribePart = z.infer<typeof AgentDescribePartSchema>;
export const AgentDescribeResult: z.ZodType<AgentDescribeResult> = AgentDescribeResultSchema;
export type AgentDescribeResult = z.infer<typeof AgentDescribeResultSchema>;
export const AgentField: z.ZodType<AgentField> = AgentFieldSchema;
export type AgentField = z.infer<typeof AgentFieldSchema>;
export const AgentFindItemsArguments: z.ZodType<AgentFindItemsArguments> =
    AgentFindItemsArgumentsSchema;
export type AgentFindItemsArguments = z.infer<typeof AgentFindItemsArgumentsSchema>;
export const AgentFindItemsResult: z.ZodType<AgentFindItemsResult> = AgentFindItemsResultSchema;
export type AgentFindItemsResult = z.infer<typeof AgentFindItemsResultSchema>;
export const AgentGetItemArguments: z.ZodType<AgentGetItemArguments> = AgentGetItemArgumentsSchema;
export type AgentGetItemArguments = z.infer<typeof AgentGetItemArgumentsSchema>;
export const AgentListItem: z.ZodType<AgentListItem> = AgentListItemSchema;
export type AgentListItem = z.infer<typeof AgentListItemSchema>;
export const AgentResourceDescription: z.ZodType<AgentResourceDescription> =
    AgentResourceDescriptionSchema;
export type AgentResourceDescription = z.infer<typeof AgentResourceDescriptionSchema>;
export const AgentResourceList: z.ZodType<AgentResourceList> = AgentResourceListSchema;
export type AgentResourceList = z.infer<typeof AgentResourceListSchema>;
export const AgentResourceSummary: z.ZodType<AgentResourceSummary> = AgentResourceSummarySchema;
export type AgentResourceSummary = z.infer<typeof AgentResourceSummarySchema>;
export const AgentRunActionArguments: z.ZodType<AgentRunActionArguments> =
    AgentRunActionArgumentsSchema;
export type AgentRunActionArguments = z.infer<typeof AgentRunActionArgumentsSchema>;
export const AgentRunActionResult: z.ZodType<AgentRunActionResult> = AgentRunActionResultSchema;
export type AgentRunActionResult = z.infer<typeof AgentRunActionResultSchema>;
export const AgentSaveItemArguments: z.ZodType<AgentSaveItemArguments> =
    AgentSaveItemArgumentsSchema;
export type AgentSaveItemArguments = z.infer<typeof AgentSaveItemArgumentsSchema>;
export const AgentUploadFileArguments: z.ZodType<AgentUploadFileArguments> =
    AgentUploadFileArgumentsSchema;
export type AgentUploadFileArguments = z.infer<typeof AgentUploadFileArgumentsSchema>;
export const AgentUploadFileResult: z.ZodType<AgentUploadFileResult> = AgentUploadFileResultSchema;
export type AgentUploadFileResult = z.infer<typeof AgentUploadFileResultSchema>;
export const Agents: z.ZodType<Agents> = AgentsSchema;
export type Agents = z.infer<typeof AgentsSchema>;
export const AuthProvider: z.ZodType<AuthProvider> = AuthProviderSchema;
export type AuthProvider = z.infer<typeof AuthProviderSchema>;
export const Auth: z.ZodType<Auth> = AuthSchema;
export type Auth = z.infer<typeof AuthSchema>;
export const AuthToken: z.ZodType<AuthToken> = AuthTokenSchema;
export type AuthToken = z.infer<typeof AuthTokenSchema>;
export const BlockType: z.ZodType<BlockType> = BlockTypeSchema;
export type BlockType = z.infer<typeof BlockTypeSchema>;
export const BootConfig: z.ZodType<BootConfig, BootConfigInput> = BootConfigSchema;
export type BootConfig = z.infer<typeof BootConfigSchema>;
export const BreakdownWidgetData: z.ZodType<BreakdownWidgetData> = BreakdownWidgetDataSchema;
export type BreakdownWidgetData = z.infer<typeof BreakdownWidgetDataSchema>;
export const BreakdownWidgetItem: z.ZodType<BreakdownWidgetItem> = BreakdownWidgetItemSchema;
export type BreakdownWidgetItem = z.infer<typeof BreakdownWidgetItemSchema>;
export const Column: z.ZodType<Column> = ColumnSchema;
export type Column = z.infer<typeof ColumnSchema>;
export const Condition: z.ZodType<Condition> = ConditionSchema;
export type Condition = z.infer<typeof ConditionSchema>;
export const Connection: z.ZodType<Connection> = ConnectionSchema;
export type Connection = z.infer<typeof ConnectionSchema>;
export const ConnectionTokenRequest: z.ZodType<ConnectionTokenRequest> =
    ConnectionTokenRequestSchema;
export type ConnectionTokenRequest = z.infer<typeof ConnectionTokenRequestSchema>;
export const ConnectionTokenResponse: z.ZodType<ConnectionTokenResponse> =
    ConnectionTokenResponseSchema;
export type ConnectionTokenResponse = z.infer<typeof ConnectionTokenResponseSchema>;
export const ConnectionsResponse: z.ZodType<ConnectionsResponse> = ConnectionsResponseSchema;
export type ConnectionsResponse = z.infer<typeof ConnectionsResponseSchema>;
export const ContextOption: z.ZodType<ContextOption> = ContextOptionSchema;
export type ContextOption = z.infer<typeof ContextOptionSchema>;
export const ContextOptionsResponse: z.ZodType<ContextOptionsResponse> =
    ContextOptionsResponseSchema;
export type ContextOptionsResponse = z.infer<typeof ContextOptionsResponseSchema>;
export const ContextParam: z.ZodType<ContextParam> = ContextParamSchema;
export type ContextParam = z.infer<typeof ContextParamSchema>;
export const CursorPagination: z.ZodType<CursorPagination> = CursorPaginationSchema;
export type CursorPagination = z.infer<typeof CursorPaginationSchema>;
export const DashboardPageResponse: z.ZodType<DashboardPageResponse> = DashboardPageResponseSchema;
export type DashboardPageResponse = z.infer<typeof DashboardPageResponseSchema>;
export const DateRangeSettings: z.ZodType<DateRangeSettings> = DateRangeSettingsSchema;
export type DateRangeSettings = z.infer<typeof DateRangeSettingsSchema>;
export const DateRangeValue: z.ZodType<DateRangeValue> = DateRangeValueSchema;
export type DateRangeValue = z.infer<typeof DateRangeValueSchema>;
export const DateSettings: z.ZodType<DateSettings> = DateSettingsSchema;
export type DateSettings = z.infer<typeof DateSettingsSchema>;
export const DateShortcut: z.ZodType<DateShortcut> = DateShortcutSchema;
export type DateShortcut = z.infer<typeof DateShortcutSchema>;
export const DefinitionContext: z.ZodType<DefinitionContext> = DefinitionContextSchema;
export type DefinitionContext = z.infer<typeof DefinitionContextSchema>;
export const Definition: z.ZodType<Definition, DefinitionInput> = DefinitionSchema;
export type Definition = z.infer<typeof DefinitionSchema>;
export const DefinitionTheme: z.ZodType<DefinitionTheme> = DefinitionThemeSchema;
export type DefinitionTheme = z.infer<typeof DefinitionThemeSchema>;
export const DurationSettings: z.ZodType<DurationSettings> = DurationSettingsSchema;
export type DurationSettings = z.infer<typeof DurationSettingsSchema>;
export const EmbedResponse: z.ZodType<EmbedResponse> = EmbedResponseSchema;
export type EmbedResponse = z.infer<typeof EmbedResponseSchema>;
export const EmbedValue: z.ZodType<EmbedValue> = EmbedValueSchema;
export type EmbedValue = z.infer<typeof EmbedValueSchema>;
export const FieldCheckRequest: z.ZodType<FieldCheckRequest> = FieldCheckRequestSchema;
export type FieldCheckRequest = z.infer<typeof FieldCheckRequestSchema>;
export const FieldCheckResponse: z.ZodType<FieldCheckResponse> = FieldCheckResponseSchema;
export type FieldCheckResponse = z.infer<typeof FieldCheckResponseSchema>;
export const Field: z.ZodType<Field> = FieldSchema;
export type Field = z.infer<typeof FieldSchema>;
export const Filter: z.ZodType<Filter> = FilterSchema;
export type Filter = z.infer<typeof FilterSchema>;
export const Flow: z.ZodType<Flow> = FlowSchema;
export type Flow = z.infer<typeof FlowSchema>;
export const FlowLink: z.ZodType<FlowLink> = FlowLinkSchema;
export type FlowLink = z.infer<typeof FlowLinkSchema>;
export const FlowResult: z.ZodType<FlowResult> = FlowResultSchema;
export type FlowResult = z.infer<typeof FlowResultSchema>;
export const FlowRun: z.ZodType<FlowRun> = FlowRunSchema;
export type FlowRun = z.infer<typeof FlowRunSchema>;
export const FlowRunItem: z.ZodType<FlowRunItem> = FlowRunItemSchema;
export type FlowRunItem = z.infer<typeof FlowRunItemSchema>;
export const FlowRunResponse: z.ZodType<FlowRunResponse> = FlowRunResponseSchema;
export type FlowRunResponse = z.infer<typeof FlowRunResponseSchema>;
export const FlowRunStatus: z.ZodType<FlowRunStatus> = FlowRunStatusSchema;
export type FlowRunStatus = z.infer<typeof FlowRunStatusSchema>;
export const FlowRunStep: z.ZodType<FlowRunStep> = FlowRunStepSchema;
export type FlowRunStep = z.infer<typeof FlowRunStepSchema>;
export const FlowRunSummary: z.ZodType<FlowRunSummary> = FlowRunSummarySchema;
export type FlowRunSummary = z.infer<typeof FlowRunSummarySchema>;
export const FlowRunsResponse: z.ZodType<FlowRunsResponse> = FlowRunsResponseSchema;
export type FlowRunsResponse = z.infer<typeof FlowRunsResponseSchema>;
export const FlowStep: z.ZodType<FlowStep> = FlowStepSchema;
export type FlowStep = z.infer<typeof FlowStepSchema>;
export const FlowStepRequest: z.ZodType<FlowStepRequest> = FlowStepRequestSchema;
export type FlowStepRequest = z.infer<typeof FlowStepRequestSchema>;
export const FlowWidgetData: z.ZodType<FlowWidgetData> = FlowWidgetDataSchema;
export type FlowWidgetData = z.infer<typeof FlowWidgetDataSchema>;
export const Id: z.ZodType<Id> = IdSchema;
export type Id = z.infer<typeof IdSchema>;
export const InterfaceLocale: z.ZodType<InterfaceLocale> = InterfaceLocaleSchema;
export type InterfaceLocale = z.infer<typeof InterfaceLocaleSchema>;
export const ItemResponse: z.ZodType<ItemResponse> = ItemResponseSchema;
export type ItemResponse = z.infer<typeof ItemResponseSchema>;
export const Item: z.ZodType<Item> = ItemSchema;
export type Item = z.infer<typeof ItemSchema>;
export const LayoutNode: z.ZodType<LayoutNode> = LayoutNodeSchema;
export type LayoutNode = z.infer<typeof LayoutNodeSchema>;
export const LinkSettings: z.ZodType<LinkSettings> = LinkSettingsSchema;
export type LinkSettings = z.infer<typeof LinkSettingsSchema>;
export const LinkTypeSetting: z.ZodType<LinkTypeSetting> = LinkTypeSettingSchema;
export type LinkTypeSetting = z.infer<typeof LinkTypeSettingSchema>;
export const LinkValue: z.ZodType<LinkValue> = LinkValueSchema;
export type LinkValue = z.infer<typeof LinkValueSchema>;
export const ListAggregates: z.ZodType<ListAggregates> = ListAggregatesSchema;
export type ListAggregates = z.infer<typeof ListAggregatesSchema>;
export const ListCalendar: z.ZodType<ListCalendar> = ListCalendarSchema;
export type ListCalendar = z.infer<typeof ListCalendarSchema>;
export const ListDefinition: z.ZodType<ListDefinition> = ListDefinitionSchema;
export type ListDefinition = z.infer<typeof ListDefinitionSchema>;
export const ListResponse: z.ZodType<ListResponse> = ListResponseSchema;
export type ListResponse = z.infer<typeof ListResponseSchema>;
export const ListWidgetData: z.ZodType<ListWidgetData> = ListWidgetDataSchema;
export type ListWidgetData = z.infer<typeof ListWidgetDataSchema>;
export const ListWidgetItem: z.ZodType<ListWidgetItem> = ListWidgetItemSchema;
export type ListWidgetItem = z.infer<typeof ListWidgetItemSchema>;
export const LocationValue: z.ZodType<LocationValue> = LocationValueSchema;
export type LocationValue = z.infer<typeof LocationValueSchema>;
export const MediaInfo: z.ZodType<MediaInfo> = MediaInfoSchema;
export type MediaInfo = z.infer<typeof MediaInfoSchema>;
export const MediaItem: z.ZodType<MediaItem> = MediaItemSchema;
export type MediaItem = z.infer<typeof MediaItemSchema>;
export const MediaReference: z.ZodType<MediaReference> = MediaReferenceSchema;
export type MediaReference = z.infer<typeof MediaReferenceSchema>;
export const MediaTransform: z.ZodType<MediaTransform> = MediaTransformSchema;
export type MediaTransform = z.infer<typeof MediaTransformSchema>;
export const MenuItem: z.ZodType<MenuItem> = MenuItemSchema;
export type MenuItem = z.infer<typeof MenuItemSchema>;
export const MetricWidgetData: z.ZodType<MetricWidgetData> = MetricWidgetDataSchema;
export type MetricWidgetData = z.infer<typeof MetricWidgetDataSchema>;
export const MoneySettings: z.ZodType<MoneySettings> = MoneySettingsSchema;
export type MoneySettings = z.infer<typeof MoneySettingsSchema>;
export const MoneyValue: z.ZodType<MoneyValue> = MoneyValueSchema;
export type MoneyValue = z.infer<typeof MoneyValueSchema>;
export const NumberSettings: z.ZodType<NumberSettings> = NumberSettingsSchema;
export type NumberSettings = z.infer<typeof NumberSettingsSchema>;
export const Option: z.ZodType<Option> = OptionSchema;
export type Option = z.infer<typeof OptionSchema>;
export const OverviewPeriod: z.ZodType<OverviewPeriod> = OverviewPeriodSchema;
export type OverviewPeriod = z.infer<typeof OverviewPeriodSchema>;
export const Page: z.ZodType<Page> = PageSchema;
export type Page = z.infer<typeof PageSchema>;
export const Pagination: z.ZodType<Pagination> = PaginationSchema;
export type Pagination = z.infer<typeof PaginationSchema>;
export const Passkey: z.ZodType<Passkey> = PasskeySchema;
export type Passkey = z.infer<typeof PasskeySchema>;
export const PreviewResponse: z.ZodType<PreviewResponse> = PreviewResponseSchema;
export type PreviewResponse = z.infer<typeof PreviewResponseSchema>;
export const Problem: z.ZodType<Problem> = ProblemSchema;
export type Problem = z.infer<typeof ProblemSchema>;
export const RelatedItems: z.ZodType<RelatedItems> = RelatedItemsSchema;
export type RelatedItems = z.infer<typeof RelatedItemsSchema>;
export const RecoveryCodes: z.ZodType<RecoveryCodes> = RecoveryCodesSchema;
export type RecoveryCodes = z.infer<typeof RecoveryCodesSchema>;
export const RepeaterSettings: z.ZodType<RepeaterSettings> = RepeaterSettingsSchema;
export type RepeaterSettings = z.infer<typeof RepeaterSettingsSchema>;
export const ResourceFeatures: z.ZodType<ResourceFeatures> = ResourceFeaturesSchema;
export type ResourceFeatures = z.infer<typeof ResourceFeaturesSchema>;
export const Resource: z.ZodType<Resource, ResourceInput> = ResourceSchema;
export type Resource = z.infer<typeof ResourceSchema>;
export const ResourceShow: z.ZodType<ResourceShow> = ResourceShowSchema;
export type ResourceShow = z.infer<typeof ResourceShowSchema>;
export const ResourceSummary: z.ZodType<ResourceSummary> = ResourceSummarySchema;
export type ResourceSummary = z.infer<typeof ResourceSummarySchema>;
export const ResourceType: z.ZodType<ResourceType> = ResourceTypeSchema;
export type ResourceType = z.infer<typeof ResourceTypeSchema>;
export const RichTextSettings: z.ZodType<RichTextSettings> = RichTextSettingsSchema;
export type RichTextSettings = z.infer<typeof RichTextSettingsSchema>;
export const RichTextStyle: z.ZodType<RichTextStyle> = RichTextStyleSchema;
export type RichTextStyle = z.infer<typeof RichTextStyleSchema>;
export const RouteReference: z.ZodType<RouteReference> = RouteReferenceSchema;
export type RouteReference = z.infer<typeof RouteReferenceSchema>;
export const Rule: z.ZodType<Rule> = RuleSchema;
export type Rule = z.infer<typeof RuleSchema>;
export const SearchResponse: z.ZodType<SearchResponse> = SearchResponseSchema;
export type SearchResponse = z.infer<typeof SearchResponseSchema>;
export const SelectSettings: z.ZodType<SelectSettings> = SelectSettingsSchema;
export type SelectSettings = z.infer<typeof SelectSettingsSchema>;
export const Selection: z.ZodType<Selection> = SelectionSchema;
export type Selection = z.infer<typeof SelectionSchema>;
export const SeriesPoint: z.ZodType<SeriesPoint> = SeriesPointSchema;
export type SeriesPoint = z.infer<typeof SeriesPointSchema>;
export const SeriesWidgetData: z.ZodType<SeriesWidgetData> = SeriesWidgetDataSchema;
export type SeriesWidgetData = z.infer<typeof SeriesWidgetDataSchema>;
export const SeriesWidgetSeries: z.ZodType<SeriesWidgetSeries> = SeriesWidgetSeriesSchema;
export type SeriesWidgetSeries = z.infer<typeof SeriesWidgetSeriesSchema>;
export const Session: z.ZodType<Session> = SessionSchema;
export type Session = z.infer<typeof SessionSchema>;
export const StatWidgetData: z.ZodType<StatWidgetData> = StatWidgetDataSchema;
export type StatWidgetData = z.infer<typeof StatWidgetDataSchema>;
export const StoredFile: z.ZodType<StoredFile> = StoredFileSchema;
export type StoredFile = z.infer<typeof StoredFileSchema>;
export const SummaryPeriod: z.ZodType<SummaryPeriod> = SummaryPeriodSchema;
export type SummaryPeriod = z.infer<typeof SummaryPeriodSchema>;
export const TableWidgetCell: z.ZodType<TableWidgetCell> = TableWidgetCellSchema;
export type TableWidgetCell = z.infer<typeof TableWidgetCellSchema>;
export const TableWidgetColumn: z.ZodType<TableWidgetColumn> = TableWidgetColumnSchema;
export type TableWidgetColumn = z.infer<typeof TableWidgetColumnSchema>;
export const TableWidgetData: z.ZodType<TableWidgetData> = TableWidgetDataSchema;
export type TableWidgetData = z.infer<typeof TableWidgetDataSchema>;
export const TableWidgetRow: z.ZodType<TableWidgetRow> = TableWidgetRowSchema;
export type TableWidgetRow = z.infer<typeof TableWidgetRowSchema>;
export const ThemeFontFace: z.ZodType<ThemeFontFace> = ThemeFontFaceSchema;
export type ThemeFontFace = z.infer<typeof ThemeFontFaceSchema>;
export const ThemeFont: z.ZodType<ThemeFont> = ThemeFontSchema;
export type ThemeFont = z.infer<typeof ThemeFontSchema>;
export const ThemeFontStylesheet: z.ZodType<ThemeFontStylesheet> = ThemeFontStylesheetSchema;
export type ThemeFontStylesheet = z.infer<typeof ThemeFontStylesheetSchema>;
export const Theme: z.ZodType<Theme> = ThemeSchema;
export type Theme = z.infer<typeof ThemeSchema>;
export const ThemeTokens: z.ZodType<ThemeTokens> = ThemeTokensSchema;
export type ThemeTokens = z.infer<typeof ThemeTokensSchema>;
export const ToneInput: z.ZodType<ToneInput> = ToneInputSchema;
export type ToneInput = z.infer<typeof ToneInputSchema>;
export const ToneValues: z.ZodType<ToneValues> = ToneValuesSchema;
export type ToneValues = z.infer<typeof ToneValuesSchema>;
export const TwoFactorChallenge: z.ZodType<TwoFactorChallenge> = TwoFactorChallengeSchema;
export type TwoFactorChallenge = z.infer<typeof TwoFactorChallengeSchema>;
export const TwoFactorSetup: z.ZodType<TwoFactorSetup> = TwoFactorSetupSchema;
export type TwoFactorSetup = z.infer<typeof TwoFactorSetupSchema>;
export const TwoFactorStatus: z.ZodType<TwoFactorStatus> = TwoFactorStatusSchema;
export type TwoFactorStatus = z.infer<typeof TwoFactorStatusSchema>;
export const UploadReference: z.ZodType<UploadReference> = UploadReferenceSchema;
export type UploadReference = z.infer<typeof UploadReferenceSchema>;
export const UploadResponse: z.ZodType<UploadResponse> = UploadResponseSchema;
export type UploadResponse = z.infer<typeof UploadResponseSchema>;
export const Upload: z.ZodType<Upload> = UploadSchema;
export type Upload = z.infer<typeof UploadSchema>;
export const UploadSignRequest: z.ZodType<UploadSignRequest> = UploadSignRequestSchema;
export type UploadSignRequest = z.infer<typeof UploadSignRequestSchema>;
export const UploadSignResponse: z.ZodType<UploadSignResponse> = UploadSignResponseSchema;
export type UploadSignResponse = z.infer<typeof UploadSignResponseSchema>;
export const Uploads: z.ZodType<Uploads> = UploadsSchema;
export type Uploads = z.infer<typeof UploadsSchema>;
export const User: z.ZodType<User> = UserSchema;
export type User = z.infer<typeof UserSchema>;
export const WebAuthnOptions: z.ZodType<WebAuthnOptions> = WebAuthnOptionsSchema;
export type WebAuthnOptions = z.infer<typeof WebAuthnOptionsSchema>;
export const WidgetAlert: z.ZodType<WidgetAlert> = WidgetAlertSchema;
export type WidgetAlert = z.infer<typeof WidgetAlertSchema>;
export const WidgetAlertSettings: z.ZodType<WidgetAlertSettings> = WidgetAlertSettingsSchema;
export type WidgetAlertSettings = z.infer<typeof WidgetAlertSettingsSchema>;
export const WidgetBadge: z.ZodType<WidgetBadge> = WidgetBadgeSchema;
export type WidgetBadge = z.infer<typeof WidgetBadgeSchema>;
export const WidgetNumberFormat: z.ZodType<WidgetNumberFormat> = WidgetNumberFormatSchema;
export type WidgetNumberFormat = z.infer<typeof WidgetNumberFormatSchema>;
export const WidgetRowSource: z.ZodType<WidgetRowSource> = WidgetRowSourceSchema;
export type WidgetRowSource = z.infer<typeof WidgetRowSourceSchema>;
export const Widget: z.ZodType<Widget> = WidgetSchema;
export type Widget = z.infer<typeof WidgetSchema>;
export const WidgetSeriesSource: z.ZodType<WidgetSeriesSource> = WidgetSeriesSourceSchema;
export type WidgetSeriesSource = z.infer<typeof WidgetSeriesSourceSchema>;
export const WidgetSettings: z.ZodType<WidgetSettings> = WidgetSettingsSchema;
export type WidgetSettings = z.infer<typeof WidgetSettingsSchema>;
