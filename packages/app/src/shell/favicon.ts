import { useEffect, useRef } from 'react';

const SIZE = 64;
/** The icon of the current link of the menu, in the sidebar or in the dock. */
const CURRENT_ICON = '[data-nav-link][aria-current="page"] svg';

interface Original {
    link: HTMLLinkElement;
    href: string;
    type: string;
    /** A link this module added, in a page without an icon. */
    added: boolean;
}

/**
 * The SVG of an icon of the page, standing alone: with its size, and with its color written in it
 * where the page gives it by `currentColor`.
 */
export function faviconSvg(icon: Element, color: string): string {
    const copy = icon.cloneNode(true) as SVGSVGElement;
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    copy.setAttribute('width', String(SIZE));
    copy.setAttribute('height', String(SIZE));
    copy.removeAttribute('class');
    copy.style.color = color;
    return new XMLSerializer().serializeToString(copy);
}

/** The colors of the logo of the menu where the icon is, as the browser resolves them. */
function logoColors(icon: Element): { background: string; color: string } {
    const probe = document.createElement('span');
    probe.style.cssText =
        'display:none;background-color:var(--panneau-sidebar-logo-bg, var(--panneau-color-accent));color:var(--panneau-sidebar-logo-color, var(--panneau-color-accent-text))';
    (icon.parentElement ?? document.body).append(probe);
    const { backgroundColor, color } = getComputedStyle(probe);
    probe.remove();
    return { background: backgroundColor, color };
}

/**
 * The icon of the tab: an icon on a rounded square, as the logo of the menu, as a PNG (Safari does
 * not show an SVG in its tabs). Resolves with `null` where it cannot be drawn.
 */
function drawFavicon(svg: string, background: string): Promise<string | null> {
    return new Promise((resolve) => {
        const image = new Image();
        image.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = SIZE;
            canvas.height = SIZE;
            const context = canvas.getContext('2d');
            if (context === null) {
                resolve(null);
                return;
            }
            context.fillStyle = background;
            context.beginPath();
            context.roundRect(0, 0, SIZE, SIZE, 14);
            context.fill();
            const inner = SIZE * 0.62;
            context.drawImage(image, (SIZE - inner) / 2, (SIZE - inner) / 2, inner, inner);
            resolve(canvas.toDataURL('image/png'));
        };
        image.onerror = () => {
            resolve(null);
        };
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    });
}

/**
 * Shows the icon of the current link of the menu as the icon of the browser's tab, on the colors
 * of the logo: a tab of the articles and a tab of the media are told apart. `page` is what changes
 * with the page (its path). A page that no link of the menu shows as current, or whose link has no
 * icon, has the icon of the site, which is put back when the shell goes away.
 */
export function useFavicon(page: string): void {
    const originals = useRef<Original[] | null>(null);
    const shown = useRef<string | null>(null);

    useEffect(() => {
        let active = true;
        const restore = () => {
            shown.current = null;
            originals.current?.forEach(({ link, href, type, added }) => {
                if (added) {
                    link.remove();
                } else {
                    link.href = href;
                    link.type = type;
                }
            });
            originals.current = null;
        };
        const show = (href: string) => {
            if (originals.current === null) {
                const links = Array.from(
                    document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]'),
                );
                originals.current = links.map((link) => ({
                    link,
                    href: link.href,
                    type: link.type,
                    added: false,
                }));
                if (links.length === 0) {
                    const link = document.createElement('link');
                    link.rel = 'icon';
                    document.head.append(link);
                    originals.current.push({ link, href: '', type: '', added: true });
                }
            }
            originals.current.forEach(({ link }) => {
                link.href = href;
                link.type = 'image/png';
            });
        };
        /** Draws the icon of the current link. `false` while the icon is still loading. */
        const update = (): boolean => {
            const icon = document.querySelector(CURRENT_ICON);
            if (icon === null) {
                restore();
                return true;
            }
            if (icon.hasAttribute('data-loading')) {
                return false;
            }
            const { background, color } = logoColors(icon);
            const svg = faviconSvg(icon, color);
            const key = `${background} ${svg}`;
            if (shown.current !== key) {
                shown.current = key;
                void drawFavicon(svg, background).then((href) => {
                    if (active && href !== null && shown.current === key) {
                        show(href);
                    }
                });
            }
            return true;
        };
        let observer: MutationObserver | undefined;
        if (!update()) {
            // A named icon is loaded the first time it is shown, and replaces its placeholder.
            const link = document.querySelector(CURRENT_ICON)?.closest('[data-nav-link]');
            if (link != null) {
                observer = new MutationObserver(() => {
                    if (update()) {
                        observer?.disconnect();
                    }
                });
                observer.observe(link, { childList: true, subtree: true });
            }
        }
        return () => {
            active = false;
            observer?.disconnect();
        };
    }, [page]);

    useEffect(
        () => () => {
            originals.current?.forEach(({ link, href, type, added }) => {
                if (added) {
                    link.remove();
                } else {
                    link.href = href;
                    link.type = type;
                }
            });
            originals.current = null;
        },
        [],
    );
}
