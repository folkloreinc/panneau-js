import {
    type HTMLAttributes,
    type ReactNode,
    type Ref,
    createContext,
    use,
    useEffect,
    useState,
} from 'react';
import { I18nProvider } from 'react-aria-components';
import { IntlContext, IntlProvider, type IntlShape } from 'react-intl';

import { getLoadedPanneauMessages, loadPanneauMessages } from '@panneau/intl';

import { type NamedIconLoader, NamedIconLoaderContext } from '../icon/namedIcons';
import { ShortcutProvider } from '../shortcuts/ShortcutProvider';
import { getFontFaceCss, getFontStylesheets } from '../theme/fonts';
import {
    type ColorScheme,
    type Density,
    type Theme,
    getThemeCss,
    hashString,
} from '../theme/theme';
import { type ToastPlacement, ToastProvider } from '../toast/Toast';
import { cx } from '../utils/cx';
import styles from './PanneauRoot.module.css';

export interface PanneauRootProps extends HTMLAttributes<HTMLDivElement> {
    /**
     * Tokens, tones, variants and fonts that override the default theme: `bootstrapTheme`, or a
     * project's own (`defineTheme()`).
     */
    theme?: Theme | null;
    /** Defaults to `light`. `auto` follows the system setting. */
    colorScheme?: ColorScheme;
    /**
     * How much room controls and rows take: `compact`, `comfortable` or `touch`. Defaults to
     * `auto`: `touch` on touch screens, `comfortable` otherwise.
     */
    density?: Density;
    /**
     * Loads the icons that definitions name (`"icon": "send"`), for `getNamedIcon()`: pass
     * `lucideIconLoader` from `@panneau/ui/named-icons`, or a loader of only the icons the app
     * uses. Without it, named icons render an empty space.
     */
    iconLoader?: NamedIconLoader | null;
    /**
     * Locale of dates and numbers in React Aria components. Defaults to the react-intl locale, or
     * to the browser's without an `IntlProvider`.
     *
     * Without an `IntlProvider` above it, the root provides one, with the messages of every Panneau
     * package in this locale (English without a locale, or for a locale Panneau doesn't translate).
     * They load on first use, in English until then: `loadPanneauMessages()` of `@panneau/intl`
     * loads them ahead. An app with its own `IntlProvider` adds them to its own messages with
     * `loadPanneauMessages()`, before rendering.
     */
    locale?: string;
    /**
     * Messages added to Panneau's, by id, when the root provides the `IntlProvider`: those of
     * plugins (`loadMessages()` of `@panneau/core`). An app with its own `IntlProvider` adds them
     * to its own.
     */
    messages?: Readonly<Record<string, string>> | null;
    /**
     * The nonce of the page's Content Security Policy, set on the `<style>` and `<link>` elements of
     * themes and fonts, for a policy without `'unsafe-inline'` in `style-src`. Defaults to the
     * nonce React Aria reads too: that of `<meta property="csp-nonce">`, or `__webpack_nonce__`.
     */
    nonce?: string;
    /**
     * Where toasts show: `bottom` (centered, the default), `bottom-end` or `top-end`. At the bottom,
     * they rise above what sticks to the bottom of the page, such as the footer of a form
     * (`useToastOffset()`). On a phone, they take the whole width.
     */
    toastPlacement?: ToastPlacement;
    /** The root element: the app reads its background for the page (decision 0078). */
    ref?: Ref<HTMLDivElement>;
    children?: ReactNode;
}

/** `undefined` outside of a root, `null` while the root's container isn't mounted yet. */
const PortalContext = createContext<Element | null | undefined>(undefined);

/**
 * The color scheme and density in effect, which a `ThemeScope` inherits when it doesn't set them,
 * and the nonce of the styles of themes.
 */
export const ScopeContext = createContext<{
    colorScheme: ColorScheme;
    density: Density;
    nonce?: string | undefined;
}>({
    colorScheme: 'light',
    density: 'auto',
});

/**
 * The nonce of the page's Content Security Policy, where React Aria reads it: the `nonce` (or
 * `content`) of `<meta property="csp-nonce">` or `<meta name="csp-nonce">`, or
 * `__webpack_nonce__`. `undefined` without one, and on the server.
 */
export function getPageNonce(): string | undefined {
    if (typeof document === 'undefined') {
        return undefined;
    }
    const meta = document.querySelector<HTMLMetaElement>(
        'meta[property="csp-nonce"], meta[name="csp-nonce"]',
    );
    const nonce =
        meta?.nonce ||
        meta?.content ||
        (globalThis as { __webpack_nonce__?: string }).__webpack_nonce__;
    return nonce !== undefined && nonce !== '' ? nonce : undefined;
}

/** Gives overlays a container: that of a root, or of a scope. */
export const PortalProvider = PortalContext.Provider;

/**
 * The `<style>` and `<link>` elements of a theme: its CSS, scoped to `data-panneau-theme`, and its
 * fonts. React hoists them to the head and adds each once, however many roots or scopes use it.
 * Returns the scope of the theme too, for `data-panneau-theme`.
 */
export function useThemeStyles(
    theme: Theme | null,
    nonce?: string,
): { scope?: string; styles: ReactNode } {
    const css = theme !== null ? getThemeCss(theme, '§') : '';
    const scope = css !== '' ? hashString(css) : undefined;
    const fontCss = getFontFaceCss(theme?.fonts);
    return {
        scope,
        styles: (
            <>
                {scope !== undefined ? (
                    <style href={`panneau-theme-${scope}`} precedence="panneau" nonce={nonce}>
                        {css.replaceAll('§', scope)}
                    </style>
                ) : null}
                {fontCss !== '' ? (
                    <style
                        href={`panneau-fonts-${hashString(fontCss)}`}
                        precedence="panneau"
                        nonce={nonce}
                    >
                        {fontCss}
                    </style>
                ) : null}
                {getFontStylesheets(theme?.fonts).map((href) => (
                    <link
                        key={href}
                        rel="stylesheet"
                        href={href}
                        precedence="panneau"
                        nonce={nonce}
                    />
                ))}
            </>
        ),
    };
}

/**
 * The element overlays render into: the closest `PanneauRoot`'s or `ThemeScope`'s, or `undefined` for the body
 * without a root. It is `null` during the first render of a root: overlays wait for it, since
 * React Aria hides everything outside of a modal from assistive technologies when it opens.
 */
export function usePortalContainer(): Element | null | undefined {
    return use(PortalContext);
}

/**
 * An `IntlProvider` with Panneau's messages in a locale, for a root without one above it. They load
 * on first use (#346): until then, and for a locale Panneau doesn't translate, it renders in
 * English, the default text of every message, so that react-intl doesn't report every message as
 * missing.
 */
function PanneauIntlProvider({
    locale = 'en',
    messages: added,
    children,
}: {
    locale?: string;
    messages?: Readonly<Record<string, string>> | null;
    children: ReactNode;
}) {
    // The catalog once loaded, in state: the React Compiler keeps what render reads for the same
    // locale
    const [loaded, setLoaded] = useState<{
        locale: string;
        messages: Readonly<Record<string, string>>;
    } | null>(null);
    const messages = loaded?.locale === locale ? loaded.messages : getLoadedPanneauMessages(locale);
    useEffect(() => {
        if (messages !== undefined) {
            return;
        }
        let current = true;
        loadPanneauMessages(locale).then(
            (catalog) => {
                if (current) {
                    setLoaded({ locale, messages: catalog });
                }
            },
            (error: unknown) => {
                console.error(`[panneau] The messages in "${locale}" failed to load.`, error);
            },
        );
        return () => {
            current = false;
        };
    }, [locale, messages]);
    const translated = messages !== undefined && Object.keys(messages).length > 0;
    return (
        <IntlProvider
            locale={translated ? locale : 'en'}
            defaultLocale="en"
            messages={{ ...messages, ...added }}
        >
            {children}
        </IntlProvider>
    );
}

/**
 * The root of every Panneau interface. It scopes the base stylesheet and the design tokens to its
 * element (no global CSS), applies a theme and a color scheme, and hosts overlays and toasts so
 * that they get the tokens too. Panneau components must render inside one. A project can override
 * any token with its own class on the root. Without an `IntlProvider` above it, it provides one
 * with Panneau's messages in its `locale`. It keeps the registry of keyboard shortcuts
 * (`useShortcut()`), whose help opens with `?` (decision 0112).
 */
export function PanneauRoot({
    theme = null,
    colorScheme = 'light',
    density = 'auto',
    iconLoader = null,
    locale,
    messages,
    nonce: givenNonce,
    toastPlacement = 'bottom',
    className,
    children,
    ...props
}: PanneauRootProps) {
    const [pageNonce] = useState(getPageNonce);
    const nonce = givenNonce ?? pageNonce;
    const intl = use(IntlContext) as IntlShape | null | undefined;
    const [container, setContainer] = useState<HTMLDivElement | null>(null);
    const { scope, styles: themeStyles } = useThemeStyles(theme, nonce);
    const root = (
        <div
            {...props}
            className={cx('panneau-root', styles.root, styles.container, className)}
            data-color-scheme={colorScheme}
            data-density={density}
            data-panneau-theme={scope}
        >
            {themeStyles}
            <I18nProvider locale={locale ?? intl?.locale}>
                <NamedIconLoaderContext value={iconLoader}>
                    <ScopeContext value={{ colorScheme, density, nonce }}>
                        <PortalContext value={container}>
                            <ToastProvider
                                placement={toastPlacement}
                                regionClassName={styles.root}
                                regionProps={{
                                    'data-color-scheme': colorScheme,
                                    'data-density': density,
                                    'data-panneau-theme': scope,
                                }}
                            >
                                <ShortcutProvider>{children}</ShortcutProvider>
                            </ToastProvider>
                        </PortalContext>
                    </ScopeContext>
                </NamedIconLoaderContext>
                <div ref={setContainer} className={styles.portal} />
            </I18nProvider>
        </div>
    );
    if (intl === null || intl === undefined) {
        return (
            <PanneauIntlProvider locale={locale} messages={messages}>
                {root}
            </PanneauIntlProvider>
        );
    }
    return root;
}
