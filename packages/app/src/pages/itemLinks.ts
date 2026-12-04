import { getOpenMode } from '@panneau/core/internal';
import type { ActionItem } from '@panneau/core/internal';
import type { Abilities, Action, Definition, Resource, RouteReference } from '@panneau/protocol';
import { PERIOD_PARAM, getOpenPage } from '@panneau/protocol/runtime';

import { routePath } from '../routes';

/** What a link to an item reads of the definition: its pages. */
export type ItemLinkDefinition = Pick<Definition, 'pages'>;

/**
 * Whether an item opens in its form (`open` of its resource, `edit` by default, decision 0082). An
 * item that can't be updated (without `abilities.update: true`) still opens in the panel of its
 * details. The show route of an item that opens a page stays its details (decision 0120).
 */
export function opensInForm(resource: Resource, abilities: Abilities | undefined): boolean {
    return getOpenMode(resource) === 'edit' && abilities?.update === true;
}

/** The part of the query string of a list that a page of an item keeps: its `period`. */
function periodOf(search: string): string {
    const period = new URLSearchParams(search).get(PERIOD_PARAM);
    return period !== null ? `?${new URLSearchParams({ [PERIOD_PARAM]: period }).toString()}` : '';
}

/**
 * The page of the app about an item, when its resource opens one (`page:{page}`, decision 0120):
 * the page whose one param is the item's id. `null` when the definition doesn't have that page
 * for the user, or the user can't view it: the item then opens as with `edit`.
 */
function getItemPagePath(
    resource: Resource,
    id: string,
    basePath: string,
    definition: ItemLinkDefinition | undefined,
): string | null {
    const name = getOpenPage(resource.open);
    const page = name !== null ? definition?.pages?.[name] : undefined;
    if (name === null || page === undefined || page.abilities?.view === false) {
        return null;
    }
    return (page.params ?? []).length === 1
        ? routePath({ name: 'page', page: name, segments: [id] }, basePath)
        : null;
}

/**
 * Where an item's title goes: its edit form, the show route, which opens its details in a panel
 * next to the list, with the list's query string (`search`), or its own page there (`"open":
 * "show"`, decision 0123), or a page of the app about the item (decision 0120, with the
 * `definition`), both with the list's period only. With `"open": "show"`, an item the user can't
 * view opens in its form when they can update it, and otherwise still goes to its page, with the
 * period only, which is forbidden for them: there is no panel to open.
 */
export function getItemPath(
    resource: Resource,
    item: { id: string; abilities?: Abilities | undefined },
    basePath: string,
    search = '',
    definition?: ItemLinkDefinition,
): string {
    const mode = getOpenMode(resource);
    // The page of the item, unless the user can't view it
    if (mode === 'show' && item.abilities?.view !== false) {
        return `${routePath({ name: 'resource.show', resource: resource.id, id: item.id }, basePath)}${periodOf(search)}`;
    }
    const page = getItemPagePath(resource, item.id, basePath, definition);
    if (page !== null) {
        return `${page}${periodOf(search)}`;
    }
    // An item whose page the user can't open opens as with `edit`
    const toForm =
        mode === 'page' || mode === 'show'
            ? item.abilities?.update === true
            : opensInForm(resource, item.abilities);
    if (toForm) {
        return routePath({ name: 'resource.edit', resource: resource.id, id: item.id }, basePath);
    }
    const show = routePath({ name: 'resource.show', resource: resource.id, id: item.id }, basePath);
    return `${show}${mode === 'show' ? periodOf(search) : search}`;
}

/**
 * The link of a built-in `show` or `edit` action without a `url` or a `route`: the routes of the
 * app. `show` goes where the item's title goes, its page with `"open": "show"` (decision 0123),
 * but for an item that opens a page, whose details stay in their panel.
 */
export function getBuiltInLinkPath(
    resource: Resource,
    action: Action,
    item: { id: string; abilities?: Abilities | undefined },
    basePath: string,
    search = '',
): string | null {
    if (action.id === 'edit') {
        return routePath({ name: 'resource.edit', resource: resource.id, id: item.id }, basePath);
    }
    if (action.id === 'show') {
        // The details of an item that opens a page, in their panel
        return getOpenMode(resource) === 'page'
            ? `${routePath({ name: 'resource.show', resource: resource.id, id: item.id }, basePath)}${search}`
            : getItemPath(resource, item, basePath, search);
    }
    return null;
}

/**
 * The link of a `link` action without a `url`, for `getItemActions()`: the built-in `show` and
 * `edit` to the routes of the app, and an action with a `route` to that route of the definition,
 * with the item's id. `search` is the list's query string, which `show` keeps.
 */
export function createLinkResolver(
    resource: Resource,
    basePath: string,
    {
        search = '',
        resolveRoute,
    }: {
        search?: string;
        resolveRoute?: ((reference: RouteReference) => string | null) | undefined;
    } = {},
): (action: Action, item: ActionItem) => string | null {
    return (action, item) => {
        if (action.url === undefined && action.route !== undefined) {
            return resolveRoute?.({ route: action.route, params: { id: item.id } }) ?? null;
        }
        return getBuiltInLinkPath(resource, action, item, basePath, search);
    };
}
