import { type RefObject, useEffect, useRef } from 'react';

import { getOpenMode } from '@panneau/core/internal';
import type { Definition } from '@panneau/protocol';

import {
    type ScrollPosition,
    getRestoredScroll,
    setScrollContainer,
    useHistoryEntry,
} from '../location';
import { type AppRoute, routePath } from '../routes';

/**
 * Whether two routes are the same list, with or without the panel of an item. The show route of a
 * resource with `"open": "show"` is the page of its item (decision 0123), another page.
 */
function isSameList(a: AppRoute, b: AppRoute, definition: Pick<Definition, 'resources'>): boolean {
    if (
        (a.name !== 'resource.index' && a.name !== 'resource.show') ||
        (b.name !== 'resource.index' && b.name !== 'resource.show') ||
        a.resource !== b.resource
    ) {
        return false;
    }
    const resource = definition.resources.find((candidate) => candidate.id === a.resource);
    return resource === undefined || getOpenMode(resource) !== 'show';
}

/** The link to an item in a page, with or without a query string. */
function findItemLink(main: HTMLElement, href: string): HTMLAnchorElement | null {
    return (
        [...main.querySelectorAll<HTMLAnchorElement>('a[href]')].find((candidate) => {
            const value = candidate.getAttribute('href') ?? '';
            return value === href || value.startsWith(`${href}?`);
        }) ?? null
    );
}

/** How many frames a page has to grow tall enough for the scroll it is restored to. */
const RESTORE_FRAMES = 30;

/**
 * Scrolls the page back to where it was left, frame after frame while its content is shorter
 * than that, as a list whose items come back from the cache or the backend. Returns a function
 * that stops.
 */
function restoreScroll(main: HTMLElement, position: ScrollPosition): () => void {
    let frame = 0;
    let remaining = RESTORE_FRAMES;
    const step = () => {
        main.scrollTop = position.container;
        window.scrollTo({ top: position.window });
        remaining -= 1;
        const reached =
            Math.abs(main.scrollTop - position.container) < 1 &&
            Math.abs(window.scrollY - position.window) < 1;
        if (!reached && remaining > 0) {
            frame = window.requestAnimationFrame(step);
        }
    };
    step();
    return () => window.cancelAnimationFrame(frame);
}

/**
 * Where focus goes when the route changes, so that screen readers announce the new page: its
 * title, or the page itself without one. Closing the panel of an item, or going back from the page
 * of an item to its list, goes back to the item's link in the list when it shows it; opening the
 * panel is left to the panel. A new page starts at the top; one the browser
 * goes back or forward to gets its scroll back (decision 0102). Returns a function that stops
 * restoring it.
 */
function focusPage(
    main: HTMLElement,
    previous: AppRoute,
    route: AppRoute,
    basePath: string,
    definition: Pick<Definition, 'resources'>,
): (() => void) | undefined {
    // Back from an item to its list: its link in the list, when the list still shows it
    const itemLink =
        previous.name === 'resource.show' &&
        route.name === 'resource.index' &&
        previous.resource === route.resource
            ? findItemLink(main, routePath(previous, basePath))
            : null;
    // Another step of the same run of a flow: the flow moves the focus to the title of its step
    // (decision 0132), at the top of the page
    if (
        previous.name === 'flow.run' &&
        route.name === 'flow.run' &&
        previous.flow === route.flow &&
        previous.run === route.run
    ) {
        main.scrollTop = 0;
        window.scrollTo({ top: 0 });
        return undefined;
    }
    if (isSameList(previous, route, definition)) {
        // Closing the panel of an item
        itemLink?.focus();
        return undefined;
    }
    const heading = main.querySelector<HTMLElement>('h1');
    if (heading !== null && !heading.hasAttribute('tabindex')) {
        heading.tabIndex = -1;
    }
    // Back from the page of an item (decision 0123): its link, as when its panel closes
    (itemLink ?? heading ?? main).focus({ preventScroll: true });
    const restored = getRestoredScroll();
    if (restored !== null) {
        return restoreScroll(main, restored);
    }
    main.scrollTop = 0;
    window.scrollTo({ top: 0 });
    return undefined;
}

/**
 * Moves focus to the title of the new page when the route changes, and scrolls the page to the
 * top, or back to where it was left when the browser goes back or forward, in the main element of
 * a layout of the app. The first page keeps the focus where the
 * browser put it.
 */
export function useRouteFocus(
    main: RefObject<HTMLElement | null>,
    route: AppRoute,
    basePath: string,
    definition: Pick<Definition, 'resources'>,
): void {
    const previousRoute = useRef<AppRoute | null>(null);
    const previousEntry = useRef<number | null>(null);
    const routeKey = JSON.stringify(route);
    const entry = useHistoryEntry();
    // The history keeps the scroll of this element with each entry
    useEffect(() => setScrollContainer(main.current), [main]);
    useEffect(() => {
        const next = JSON.parse(routeKey) as AppRoute;
        const previous = previousRoute.current;
        const entryChanged = previousEntry.current !== null && previousEntry.current !== entry;
        previousRoute.current = next;
        previousEntry.current = entry;
        if (previous === null || main.current === null) {
            return undefined;
        }
        const element = main.current;
        if (JSON.stringify(previous) === routeKey) {
            // Another entry of the same page, as another query of a list: the focus stays where it
            // is, and Back and Forward get the entry's scroll back. A new query keeps the scroll.
            const restored = entryChanged ? getRestoredScroll() : null;
            if (restored === null) {
                return undefined;
            }
            let stop: (() => void) | undefined;
            const frame = window.requestAnimationFrame(() => {
                stop = restoreScroll(element, restored);
            });
            return () => {
                window.cancelAnimationFrame(frame);
                stop?.();
            };
        }
        // After the page renders, and after a dialog that navigated gave focus back
        let stop: (() => void) | undefined;
        const frame = window.requestAnimationFrame(() => {
            stop = focusPage(element, previous, next, basePath, definition);
        });
        return () => {
            window.cancelAnimationFrame(frame);
            stop?.();
        };
    }, [main, routeKey, basePath, entry, definition]);
}
