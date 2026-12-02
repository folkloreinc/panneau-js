import { getOpenMode } from '@panneau/core';
import type { ActionItem } from '@panneau/core';
import type { Abilities, Action, Definition, Resource, RouteReference } from '@panneau/protocol';

import { routePath } from '../routes';

/** What a link to an item reads of the definition: its pages. */
export type ItemLinkDefinition = Pick<Definition, 'pages'>;

/**
 * Whether an item opens in its form (`open` of its resource, `edit` by default, decision 0082). An
 * item that can't be updated (without `abilities.update: true`) still opens in the panel of its
 * details.
 */
export function opensInForm(resource: Resource, abilities: Abilities | undefined): boolean {
    return getOpenMode(resource) === 'edit' && abilities?.update === true;
}

/**
 * The page of the app about an item, when its resource opens one (decision 0118): the page whose
 * one param is the item's id. `null` when the definition doesn't have it.
 */
function getItemPagePath(
    resource: Resource,
    id: string,
    basePath: string,
    definition: ItemLinkDefinition | undefined,
): string | null {
    const open = resource.open;
    if (typeof open !== 'object') {
        return null;
    }
    const page = definition?.pages?.[open.page];
    return page !== undefined && (page.params ?? []).length === 1
        ? routePath({ name: 'page', page: open.page, segments: [id] }, basePath)
        : null;
}

/**
 * Where an item's title goes: its edit form, the show route, which opens its details in a panel
 * next to the list, or a page of the app about the item (decision 0118, with the `definition`),
 * with the list's query string (`search`) but for the form.
 */
export function getItemPath(
    resource: Resource,
    item: { id: string; abilities?: Abilities | undefined },
    basePath: string,
    search = '',
    definition?: ItemLinkDefinition,
): string {
    const page = getItemPagePath(resource, item.id, basePath, definition);
    if (page !== null) {
        return `${page}${search}`;
    }
    return opensInForm(resource, item.abilities)
        ? routePath({ name: 'resource.edit', resource: resource.id, id: item.id }, basePath)
        : `${routePath({ name: 'resource.show', resource: resource.id, id: item.id }, basePath)}${search}`;
}

/**
 * The link of a built-in `show` or `edit` action without a `url` or a `route`: the routes of the
 * app. `show` goes where the item's title goes, but for an item that opens a page, whose details
 * stay in their panel.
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
        return getItemPath(resource, item, basePath, search);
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
