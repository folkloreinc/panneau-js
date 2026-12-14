import { can } from '@panneau/core';
import { canViewPage } from '@panneau/core/internal';
import type { Definition, MenuItem } from '@panneau/protocol';
import { labelOrKey } from '@panneau/protocol/runtime';

import { canStartFlow, findFlow } from './flows/flows';
import { type AppRoute, routePath } from './routes';

/** What a link of the navigation leads to, for its default icon and to know when it is current. */
export type NavTarget =
    | { kind: 'home' }
    | { kind: 'resource'; resource: string }
    | { kind: 'page'; page: string }
    /** Starts a flow, or continues the user's open run of it (decision 0132). */
    | { kind: 'flow'; flow: string }
    | { kind: 'url'; external: boolean };

/** A link of the navigation. */
export interface NavLink {
    type: 'link';
    key: string;
    label: string;
    href: string;
    /** A Lucide icon name from the definition (`"icon": "file-text"`). */
    icon: string | undefined;
    target: NavTarget;
    /** A main entry, shown in bold (`"emphasis": true`, decision 0079). Left out when false. */
    emphasis?: true;
}

/** A titled group of links. */
export interface NavGroup {
    type: 'group';
    key: string;
    label: string | undefined;
    /** The icon the menu names, for the dock, where a group is a button. */
    icon: string | undefined;
    children: NavLink[];
    /**
     * The user can show or hide its links (decision 0079): only a group with a label. `collapsed`
     * starts it closed. Both are left out when false.
     */
    collapsible?: true;
    collapsed?: true;
}

export interface NavSeparator {
    type: 'separator';
    key: string;
}

export type NavEntry = NavLink | NavGroup | NavSeparator;

/**
 * The path of the user's profile: the account page with `auth.account` (decision 0050), or else the
 * user's item in the resource of users (`user.resource`, or the resource `users`), or `null` when
 * the definition has no such resource, or when `user.resource` is `null`: the user has no item they
 * can edit.
 */
export function getProfilePath(definition: Definition, basePath: string): string | null {
    const user = definition.user;
    if (user === undefined || user === null) {
        return null;
    }
    if (definition.auth?.account === true) {
        return routePath({ name: 'account' }, basePath);
    }
    if (user.resource === null) {
        return null;
    }
    const id = user.resource ?? 'users';
    const resource = definition.resources.find((candidate) => candidate.id === id);
    return resource !== undefined
        ? routePath({ name: 'resource.edit', resource: resource.id, id: user.id }, basePath)
        : null;
}

/** The first letter in upper case: resource labels are written in lower case (`pages`). */
export function capitalize(label: string, locale?: string): string {
    return label.charAt(0).toLocaleUpperCase(locale) + label.slice(1);
}

/** `emphasis` of an entry, left out when false. */
function emphasisOf(item: MenuItem): { emphasis?: true } {
    return item.emphasis === true ? { emphasis: true } : {};
}

function toLinks(item: MenuItem, definition: Definition, basePath: string, key: string): NavLink[] {
    const resourceLink = (id: string, label?: string, icon?: string): NavLink[] => {
        const resource = definition.resources.find((candidate) => candidate.id === id);
        if (resource === undefined || !can(resource.abilities, 'viewAny')) {
            return [];
        }
        return [
            {
                type: 'link',
                key: `${key}:${id}`,
                label: label ?? capitalize(resource.label.plural, definition.locale),
                href: routePath({ name: 'resource.index', resource: id }, basePath),
                icon: icon ?? resource.icon,
                target: { kind: 'resource', resource: id },
                ...(item.type === 'resource' ? emphasisOf(item) : {}),
            },
        ];
    };
    switch (item.type) {
        case 'resources':
            return definition.resources.flatMap(({ id }) => resourceLink(id));
        case 'resource':
            return item.resource !== undefined
                ? resourceLink(item.resource, item.label, item.icon)
                : [];
        case 'page': {
            const page = item.page !== undefined ? definition.pages?.[item.page] : undefined;
            // A page with `params` is about one thing: a menu can't link to it. Nor can a page the
            // user can't open (decision 0046).
            if (
                item.page === undefined ||
                page === undefined ||
                (page.params ?? []).length > 0 ||
                !canViewPage(page)
            ) {
                return [];
            }
            return [
                {
                    type: 'link',
                    key,
                    label: item.label ?? labelOrKey(page.label, item.page),
                    href: routePath({ name: 'page', page: item.page }, basePath),
                    icon: item.icon,
                    target: { kind: 'page', page: item.page },
                    ...emphasisOf(item),
                },
            ];
        }
        case 'flow': {
            // A flow the user can start (decision 0132): its route starts it, or offers to
            // continue their open run of it
            const flow = item.flow !== undefined ? findFlow(definition, item.flow) : undefined;
            if (flow === undefined || !canStartFlow(flow)) {
                return [];
            }
            return [
                {
                    type: 'link',
                    key,
                    label: item.label ?? flow.label,
                    href: routePath({ name: 'flow', flow: flow.id }, basePath),
                    icon: item.icon ?? flow.icon,
                    target: { kind: 'flow', flow: flow.id },
                    ...emphasisOf(item),
                },
            ];
        }
        case 'link':
            return item.url !== undefined
                ? [
                      {
                          type: 'link',
                          key,
                          label: item.label ?? item.url,
                          href: item.url,
                          icon: item.icon,
                          target: { kind: 'url', external: item.external === true },
                          ...emphasisOf(item),
                      },
                  ]
                : [];
        case 'group':
            return (item.children ?? []).flatMap((child, index) =>
                toLinks(child, definition, basePath, `${key}.${String(index)}`),
            );
        default:
            return [];
    }
}

/** Without separators at the start, at the end, or next to another one. */
function withoutExtraSeparators(entries: NavEntry[]): NavEntry[] {
    const kept: NavEntry[] = [];
    entries.forEach((entry) => {
        if (entry.type !== 'separator' || (kept.length > 0 && kept.at(-1)?.type !== 'separator')) {
            kept.push(entry);
        }
    });
    if (kept.at(-1)?.type === 'separator') {
        kept.pop();
    }
    return kept;
}

/**
 * The entries of the main navigation: the `main` menu of the definition, or every resource and
 * page without one, but `home`, which the shell links to already. Resources the user can't list (`abilities.viewAny`), pages they can't open
 * (`abilities.view: false`) and entries of unknown types are left out, and so are the groups and
 * separators they leave empty (decision 0046). Groups keep one level: the links of nested groups
 * join their parent. Groups can be collapsible and entries emphasized (decision 0079).
 */
export function getNavigation(definition: Definition, basePath: string): NavEntry[] {
    const menu: MenuItem[] = definition.menus?.main ?? [
        { type: 'resources' },
        // `home` is the home page, which the shell already links to (the dashboard of decision 0064)
        ...Object.entries(definition.pages ?? {})
            .filter(([id, page]) => id !== 'home' && (page.params ?? []).length === 0)
            .map(([page]) => ({ type: 'page', page })),
    ];
    const entries = menu.flatMap((item, index): NavEntry[] => {
        const key = String(index);
        if (item.type === 'separator') {
            return [{ type: 'separator', key }];
        }
        if (item.type === 'group') {
            const children = toLinks(item, definition, basePath, key);
            // A group without a label has no title to press: it can't be collapsed
            const collapsible =
                item.label !== undefined && (item.collapsible === true || item.collapsed === true);
            return children.length > 0
                ? [
                      {
                          type: 'group',
                          key,
                          label: item.label,
                          icon: item.icon,
                          children,
                          ...(collapsible ? { collapsible: true } : {}),
                          ...(collapsible && item.collapsed === true ? { collapsed: true } : {}),
                      },
                  ]
                : [];
        }
        return toLinks(item, definition, basePath, key);
    });
    return withoutExtraSeparators(entries);
}

/** Whether a link leads to the current route: a resource is current on all of its pages. */
export function isCurrent(target: NavTarget, route: AppRoute): boolean {
    switch (target.kind) {
        case 'home':
            return route.name === 'home';
        case 'resource':
            return 'resource' in route && route.resource === target.resource;
        case 'page':
            return route.name === 'page' && route.page === target.page;
        case 'flow':
            return (
                (route.name === 'flow' || route.name === 'flow.run') && route.flow === target.flow
            );
        case 'url':
            return false;
    }
}
