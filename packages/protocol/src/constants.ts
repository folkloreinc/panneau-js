// Constants of the protocol. This module doesn't import zod, so that the main entry point stays
// light: see `src/index.ts`.

/** Built-in action ids. */
export const BUILT_IN_ACTIONS = [
    'show',
    'edit',
    'duplicate',
    'delete',
    'restore',
    'export',
    'import',
    'visit',
] as const;
export type BuiltInAction = (typeof BUILT_IN_ACTIONS)[number];

/**
 * Built-in `link` actions (decisions 0040 and 0131). Without a `url` or a `route`, the client
 * resolves `show` and `edit` to its own routes, and `visit` to the item's `siteUrl`, and labels
 * them itself when they have no `label`.
 */
export const BUILT_IN_LINK_ACTIONS = ['show', 'edit', 'visit'] as const;
export type BuiltInLinkAction = (typeof BUILT_IN_LINK_ACTIONS)[number];

/**
 * The key of an item that holds the URL of its page on the site (decision 0131): an absolute URL,
 * or `null` (or left out) for an item without a page. Read-only, and reserved: no field has it.
 */
export const SITE_URL_KEY = 'siteUrl';

/**
 * The built-in item action that opens the page of an item on the site, its `siteUrl`, in a new
 * tab (decision 0131). Clients show it on the items that have a `siteUrl`, and on no other.
 */
export const VISIT_ACTION = 'visit';

/** The URL of the page of an item on the site (decision 0131), or `null` when it has none. */
export function getSiteUrl(item: { readonly [key: string]: unknown }): string | null {
    const url = item[SITE_URL_KEY];
    return typeof url === 'string' && url !== '' ? url : null;
}

/** Whether an action id is one of the built-in links, `show`, `edit` and `visit`. */
export function isBuiltInLink(id: string): id is BuiltInLinkAction {
    return (BUILT_IN_LINK_ACTIONS as readonly string[]).includes(id);
}

/**
 * A run on more items than this can't be undone (decision 0063): the client confirms it before it
 * starts, and its result has no `undo`. Under it, the result lists the ids to put back.
 */
export const UNDO_LIMIT = 100;

/**
 * The filter of every list on the ids of its items (decision 0069): `filter[ids][]=12`. No list's
 * definition declares it, and none can declare a filter with this id.
 */
export const IDS_FILTER = 'ids';

/** A list filtered on ids takes at most this many (decision 0069), as an undo does. */
export const IDS_FILTER_LIMIT = 100;

/**
 * A page of a list has at most this many items: a backend caps `perPage` there, and lists offer
 * no more. Lists ask for a whole calendar month or for every id of `filter[ids]` within it.
 */
export const MAX_PER_PAGE = 100;

/**
 * Built-in item actions, in their default order (decision 0040). Every resource has them without
 * declaring them, and clients show each one on the items whose abilities allow it
 * (`ITEM_ACTION_ABILITIES`). A resource's `itemActions` picks some of them, in its order.
 */
export const BUILT_IN_ITEM_ACTIONS = ['show', 'edit', 'duplicate', 'delete'] as const;
export type BuiltInItemAction = (typeof BUILT_IN_ITEM_ACTIONS)[number];

/** The ability of an item that each built-in item action needs: `true`, or the action is hidden. */
export const ITEM_ACTION_ABILITIES: Readonly<Record<BuiltInItemAction, string>> = {
    show: 'view',
    edit: 'update',
    duplicate: 'duplicate',
    delete: 'delete',
};

/** Whether an action id is one of the built-in item actions. */
export function isBuiltInItemAction(id: string): id is BuiltInItemAction {
    return (BUILT_IN_ITEM_ACTIONS as readonly string[]).includes(id);
}

/** Field types every Panneau frontend renders. Plugins add others. */
export const BUILT_IN_FIELD_TYPES = [
    'text',
    'textarea',
    'richtext',
    'number',
    'boolean',
    'date',
    'datetime',
    'time',
    'select',
    'email',
    'url',
    'color',
    'media',
    'image',
    'file',
    'relation',
    'group',
    'repeater',
    'slug',
    'tel',
    'range',
    'duration',
    'json',
    'tags',
    'embed',
    'location',
    'country',
    'region',
    'address',
    'link',
    'daterange',
    'money',
] as const;
export type BuiltInFieldType = (typeof BUILT_IN_FIELD_TYPES)[number];

/** Validation rules that both frontends and backends check. */
export const PORTABLE_RULES = [
    'required',
    'min',
    'max',
    'pattern',
    'email',
    'url',
    'json',
    'tel',
    'postalCode',
    'daterange',
    'money',
    'in',
    'accept',
    'maxSize',
    'before',
    'after',
    'crop',
    'providers',
] as const;
export type PortableRule = (typeof PORTABLE_RULES)[number];

/** The parts of an `address` value, in the order of the field (decision 0054). */
export const ADDRESS_PARTS = ['country', 'street', 'unit', 'city', 'region', 'postalCode'] as const;
/** A part of an `address` value. */
export type AddressPart = (typeof ADDRESS_PARTS)[number];

/** The parts a filled address must have, without `settings.required` (decision 0054). */
export const DEFAULT_ADDRESS_REQUIRED_PARTS: readonly AddressPart[] = ['street', 'city', 'country'];

/** The built-in types of `link` values (decision 0055). Sites add others in `settings.types`. */
export const BUILT_IN_LINK_TYPES = ['url', 'page', 'email', 'tel', 'file'] as const;
/** A built-in type of `link` values. */
export type BuiltInLinkType = (typeof BUILT_IN_LINK_TYPES)[number];

/** Which bounds of a `daterange` value can be `null` (decision 0053). */
export const DATE_RANGE_OPEN_BOUNDS = ['start', 'end', 'both'] as const;
export type DateRangeOpenBound = (typeof DATE_RANGE_OPEN_BOUNDS)[number];

/** Layout node types every Panneau frontend renders. */
export const BUILT_IN_LAYOUT_NODE_TYPES = [
    'row',
    'column',
    'section',
    'tabs',
    'tab',
    'sidebar',
    'field',
    'text',
    'component',
] as const;
export type BuiltInLayoutNodeType = (typeof BUILT_IN_LAYOUT_NODE_TYPES)[number];

/** List layouts every Panneau frontend renders. Plugins add others. */
export const BUILT_IN_LIST_LAYOUTS = ['table', 'cards', 'gallery', 'calendar'] as const;
export type BuiltInListLayout = (typeof BUILT_IN_LIST_LAYOUTS)[number];

/**
 * Id of the element that holds the boot config in the page: a
 * `<script type="application/json" id="panneau-boot">` element whose text is the JSON object.
 */
export const BOOT_CONFIG_ELEMENT_ID = 'panneau-boot';

/**
 * The units of a `duration` field, from the smallest to the largest: of its value
 * (`settings.unit`), and of the parts its input shows (`settings.precision` and
 * `settings.largestUnit`). A day is 24 hours: no calendar is involved.
 */
export const DURATION_UNITS = ['seconds', 'minutes', 'hours', 'days'] as const;

/**
 * The shortcuts of a `date` field that need no settings (`settings.shortcuts`): buttons that fill
 * it with today, yesterday or tomorrow, in the user's zone.
 */
export const DATE_SHORTCUTS = ['today', 'yesterday', 'tomorrow'] as const;

/** A shortcut of a `date` field without settings. */
export type DateShortcutName = (typeof DATE_SHORTCUTS)[number];

/** A unit of a `duration` field. */
export type DurationUnit = (typeof DURATION_UNITS)[number];

/** The elements a block style of a `richtext` field can apply to. */
export const RICH_TEXT_STYLE_ELEMENTS = [
    'p',
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'blockquote',
    'ul',
    'ol',
    'li',
] as const;

/** An element a block style of a `richtext` field can apply to. */
export type RichTextStyleElement = (typeof RICH_TEXT_STYLE_ELEMENTS)[number];

/**
 * The first segments of the client routes under `basePath` that Panneau keeps for itself
 * (decision 0019). A param of the context can't be named like one: the context is a prefix of
 * the routes, `{basePath}/{name}/{value}/…` (decision 0045).
 */
export const RESERVED_ROUTE_SEGMENTS = [
    'resources',
    'pages',
    'media',
    'search',
    'account',
    'auth',
    'flows',
] as const;

/** The request header that carries the values of the current context (decision 0045). */
export const CONTEXT_HEADER = 'Panneau-Context';

/** The type of the `403` problem of a value of the context that the user can't use. */
export const CONTEXT_PROBLEM_TYPE = 'urn:panneau:problem:context';

/**
 * The type of the `403` problem of a user whose email address isn't verified yet, with
 * `auth.emailVerification` (decision 0048). The app shows a page that sends a new link.
 */
export const EMAIL_UNVERIFIED_PROBLEM_TYPE = 'urn:panneau:problem:email-unverified';

/**
 * The type of the `403` problem of a user who must have two-factor authentication and hasn't set
 * it up (decision 0049). The app shows its setup.
 */
export const TWO_FACTOR_REQUIRED_PROBLEM_TYPE = 'urn:panneau:problem:two-factor-required';

/**
 * The type of the `423` problem of an operation that needs the password, when it wasn't confirmed
 * recently (decision 0049): the app confirms it with `POST /auth/password/confirm`, then runs the
 * operation again.
 */
export const PASSWORD_CONFIRMATION_PROBLEM_TYPE = 'urn:panneau:problem:password-confirmation';

/**
 * The paths of the auth pages of the app, under `basePath` (decision 0048), that the links of the
 * backend's emails open:
 *
 * - `resetPassword`, with the `token` and the `email` of a password reset in the query;
 * - `verifyEmail`, with the `token` of an email verification in the query.
 */
/**
 * The query param of a login with an OAuth provider that failed (decision 0052): the backend comes
 * back to the base path of the app with one of `AUTH_ERROR_CODES`, which the login page says.
 */
export const AUTH_ERROR_PARAM = 'authError';

/**
 * Why a login with an OAuth provider failed (decision 0052): the provider failed or the user
 * cancelled, it gave no verified email address, the address isn't in an allowed domain, or no user
 * with this address is allowed in.
 */
export const AUTH_ERROR_CODES = ['provider', 'email', 'domain', 'access'] as const;

/** A code of `AUTH_ERROR_CODES`. */
export type AuthErrorCode = (typeof AUTH_ERROR_CODES)[number];

/**
 * The pages of the app that the links of the auth emails open, under its base path: the password
 * reset and the email verification (decision 0048), and the invitation (decision 0124).
 */
export const AUTH_PAGE_PATHS = {
    resetPassword: 'auth/reset-password',
    verifyEmail: 'auth/verify-email',
    invitation: 'auth/invitation',
} as const;
