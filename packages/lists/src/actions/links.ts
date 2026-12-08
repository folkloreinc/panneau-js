import type { Action } from '@panneau/protocol';
import { isExternalUrl } from '@panneau/protocol/runtime';

/**
 * Whether the link of an action opens in a new tab: a `link` action with `newTab`, or a link that
 * leaves the admin (an absolute URL).
 */
export function opensInNewTab(action: Action, href: string): boolean {
    return (action.kind === 'link' && action.newTab === true) || isExternalUrl(href);
}

/**
 * The props of the link of an action, in a menu: its `href`, and a new tab without access to the
 * admin when it opens in one. None for an action that runs.
 */
export function getActionLinkProps(
    action: Action,
    href: string | null,
): { href?: string; target?: '_blank'; rel?: string } {
    if (href === null) {
        return {};
    }
    return opensInNewTab(action, href)
        ? { href, target: '_blank', rel: 'noopener noreferrer' }
        : { href };
}
