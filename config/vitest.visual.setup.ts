// The screenshots of `vitest.visual.config.ts`: once a story tagged `visual` has rendered and its
// play function has passed, the page is compared with its reference (decision 0139).
//
// Only what changes the pixels without a change of code is frozen here: the clock, animations,
// transitions, the pointer, the caret, and the fonts, icons and images still loading. The locale, time zone, color scheme and
// reduced motion are set on the browser, in the config.
import { afterEach, beforeAll, beforeEach, expect, vi } from 'vitest';
import { page } from 'vitest/browser';

/** The date the stories see, so that "3 days ago" and the dates of fixtures don't move. */
const NOW = new Date('2026-06-15T14:30:00-04:00');

beforeAll(() => {
    const style = document.createElement('style');
    style.textContent = `
        *, *::before, *::after {
            animation-delay: 0s !important;
            animation-duration: 0s !important;
            transition-delay: 0s !important;
            transition-duration: 0s !important;
            caret-color: transparent !important;
            scroll-behavior: auto !important;
        }
    `;
    document.head.append(style);
});

beforeEach(() => {
    // Only `Date`: timers keep running, so that debounces and queries still settle.
    vi.setSystemTime(NOW);
});

afterEach(async ({ task }) => {
    vi.useRealTimers();
    if (task.result?.state === 'fail') {
        return;
    }
    // The pointer stays where the play function left it, on a button that may or may not show
    // its hover state by the time of the screenshot: it moves to the corner of the page, over
    // nothing. `force` because a modal's underlay covers the corner.
    await page
        .elementLocator(document.body)
        .hover({ position: { x: 0, y: 0 }, force: true } as never);
    await document.fonts.ready;
    // Icons load by name as they are first shown (`svg[data-loading]` meanwhile), and images
    // decode: two screenshots in a row can match before they are there.
    await vi.waitFor(() => expect(document.querySelector('svg[data-loading]')).toBeNull(), {
        timeout: 10_000,
    });
    await Promise.all([...document.images].map((image) => image.decode().catch(() => undefined)));
    // The whole page, popovers included: they render at the end of the body.
    await expect(page.elementLocator(document.body)).toMatchScreenshot(task.name);
});
