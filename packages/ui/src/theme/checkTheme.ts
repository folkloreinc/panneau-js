import {
    type Rgb,
    WHITE,
    contrastRatio,
    mixColors,
    parseColor,
    parseColorOver,
    toHex,
} from './color';
import { type ColorDifferenceCheck, checkColorDifferences } from './colorVision';
import {
    type Theme,
    deriveAccentStrong,
    deriveAccentSubtle,
    paletteVariables,
    resolveReference,
    themeSurfaces,
} from './theme';
import { MIN_CONTRAST_RATIO, SUBTLE_AMOUNTS, type ToneValues, resolveTone } from './tones';

/** A pair of colors that a theme must keep readable. */
export interface ThemeContrastCheck {
    scheme: 'light' | 'dark';
    /** What is checked: `tone signal: text on surface`, `tokens: text on bg`. */
    name: string;
    foreground: string;
    background: string;
    /** The contrast ratio, or `null` when a color can't be read (a CSS variable, `color-mix()`). */
    ratio: number | null;
    minimum: number;
}

export interface ThemeReport {
    /** Every pair checked. */
    checks: ThemeContrastCheck[];
    /** Pairs below their minimum ratio. */
    failures: ThemeContrastCheck[];
    /** Pairs with a color Panneau can't read: check them in a browser. */
    unchecked: ThemeContrastCheck[];
    /**
     * Categorical chart colors of the theme that look too alike, for typical vision or with a
     * color vision deficiency.
     */
    colorDifferences: (ColorDifferenceCheck & { scheme: 'light' | 'dark' })[];
}

/** Surfaces of the default theme, used when a theme doesn't set its own. */
const DEFAULT_SURFACES: Record<'light' | 'dark', Rgb> = {
    light: WHITE,
    dark: { r: 24, g: 24, b: 27 },
};

/** Chart colors that must stand out from the surface: series, the high step and diverging ends. */
const CHART_TOKENS = [
    ...Array.from({ length: 8 }, (_, index) => `panneau-chart-categorical-${index + 1}`),
    'panneau-chart-sequential-5',
    'panneau-chart-diverging-negative',
    'panneau-chart-diverging-positive',
];

/** Component tokens checked here, and the token each one falls back to when a theme omits it. */
const FALLBACKS: Readonly<Record<string, string>> = {
    'panneau-selected-bg': 'panneau-color-accent',
    'panneau-selected-text': 'panneau-color-accent-text',
    'panneau-selected-subtle': 'panneau-color-accent-subtle',
    'panneau-selected-strong': 'panneau-color-accent-strong',
};

/** Non-text elements (borders of controls, outlines) need 3:1 (WCAG 2 non-text contrast). */
const MIN_NON_TEXT_RATIO = 3;

const TOKEN_PAIRS: [name: string, foreground: string, background: string, minimum: number][] = [
    ['text on bg', 'panneau-color-text', 'panneau-color-bg', MIN_CONTRAST_RATIO],
    ['text on surface', 'panneau-color-text', 'panneau-color-surface', MIN_CONTRAST_RATIO],
    [
        'muted text on surface',
        'panneau-color-text-muted',
        'panneau-color-surface',
        MIN_CONTRAST_RATIO,
    ],
    ['link on surface', 'panneau-color-link', 'panneau-color-surface', MIN_CONTRAST_RATIO],
    [
        'accent text on accent',
        'panneau-color-accent-text',
        'panneau-color-accent',
        MIN_CONTRAST_RATIO,
    ],
    // The accent as text: the outline, subtle and ghost appearances of the accent tone.
    ['accent as text on bg', 'panneau-color-accent-strong', 'panneau-color-bg', MIN_CONTRAST_RATIO],
    [
        'accent as text on accent subtle',
        'panneau-color-accent-strong',
        'panneau-color-accent-subtle',
        MIN_CONTRAST_RATIO,
    ],
    [
        'control border on surface',
        'panneau-color-border-control',
        'panneau-color-surface',
        MIN_NON_TEXT_RATIO,
    ],
    // Checked boxes, selected rows and the current tab: the accent unless the theme sets them.
    [
        'selected text on selected',
        'panneau-selected-text',
        'panneau-selected-bg',
        MIN_CONTRAST_RATIO,
    ],
    ['selected on surface', 'panneau-selected-bg', 'panneau-color-surface', MIN_NON_TEXT_RATIO],
    // The selection as text: the label of a selected option without a fill (and on the surface,
    // below).
    [
        'selected as text on selected subtle',
        'panneau-selected-strong',
        'panneau-selected-subtle',
        MIN_CONTRAST_RATIO,
    ],
    // The muted tone has no fill: its text and its outline sit on the surface.
    [
        'muted tone text on surface',
        'panneau-color-muted',
        'panneau-color-surface',
        MIN_CONTRAST_RATIO,
    ],
    [
        'muted tone border on surface',
        'panneau-color-muted-border',
        'panneau-color-surface',
        MIN_NON_TEXT_RATIO,
    ],
    [
        'muted tone solid text on solid',
        'panneau-color-muted-solid-text',
        'panneau-color-muted-solid',
        MIN_CONTRAST_RATIO,
    ],
    [
        'muted tone solid text on hover',
        'panneau-color-muted-solid-text',
        'panneau-color-muted-solid-hover',
        MIN_CONTRAST_RATIO,
    ],
];

/**
 * Checks the contrast of a theme, like Bootstrap's `$min-contrast-ratio`, but as a report: text
 * tokens against backgrounds (4.5:1), the accent as text (`panneau-color-accent-strong`, as the
 * theme sets it or as Panneau derives it), control borders (3:1), and every tone of the theme (its text
 * on the surface, its solid text on the solid background and its hover), and chart colors (3:1
 * against the surface, and categorical colors distinct with color vision deficiencies). Pairs where a color comes
 * from the default theme and is not set by the theme are skipped, except the surface, which falls
 * back to the default one. Selections (`panneau-selected-*`) are checked against the surface, the
 * selection as text (`panneau-selected-strong`) also on `panneau-selected-subtle` at 4.5:1, as
 * the accent when the theme doesn't set them. Values that refer to the theme's palette or tokens
 * with `var()` are checked as what they refer to, in tokens and in tones, and translucent colors as
 * they show over what is under them; colors Panneau can't read are listed as unchecked.
 */
export function checkTheme(theme: Theme): ThemeReport {
    const checks: ThemeContrastCheck[] = [];
    const colorDifferences: ThemeReport['colorDifferences'] = [];
    const palette = paletteVariables(theme.palette);
    const surfaces = themeSurfaces(theme);
    const accentStrong = deriveAccentStrong(theme);
    const accentSubtle = deriveAccentSubtle(theme);
    (['light', 'dark'] as const).forEach((scheme) => {
        const variables = {
            ...palette,
            ...theme.tokens,
            ...(scheme === 'dark' ? theme.dark : undefined),
        };
        const tokens: Record<string, string> = Object.fromEntries(
            Object.entries(variables).map(([name, value]) => [
                name,
                resolveReference(value, variables),
            ]),
        );
        // The accent as text that getThemeCss() derives, when the theme sets the accent only.
        const derived = accentStrong[scheme];
        if (tokens['panneau-color-accent-strong'] === undefined && derived !== undefined) {
            tokens['panneau-color-accent-strong'] = resolveReference(derived, variables);
        }
        // The subtle background of the accent that getThemeCss() derives, as the color the mix
        // gives on the surface of the theme, or on the default one.
        const accentColor = parseColor(tokens['panneau-color-accent'] ?? '');
        const underAccent =
            tokens['panneau-color-surface'] !== undefined
                ? parseColor(tokens['panneau-color-surface'])
                : DEFAULT_SURFACES[scheme];
        const derivedSubtle = accentSubtle[scheme];
        if (derivedSubtle !== undefined) {
            tokens['panneau-color-accent-subtle'] =
                accentColor !== null && underAccent !== null
                    ? toHex(mixColors(underAccent, accentColor, SUBTLE_AMOUNTS[scheme]))
                    : derivedSubtle;
        }
        // Tokens that default to another one, as their fallback in the CSS does.
        Object.entries(FALLBACKS).forEach(([name, fallback]) => {
            const value = tokens[fallback];
            if (tokens[name] === undefined && value !== undefined) {
                tokens[name] = value;
            }
        });
        const surface = tokens['panneau-color-surface'];
        const surfaceColor = surface !== undefined ? parseColor(surface) : DEFAULT_SURFACES[scheme];
        const add = (
            name: string,
            foreground: string,
            background: string,
            minimum: number,
            // A translucent background shows the surface through it, and a translucent
            // foreground shows the background.
            backgroundColor: Rgb | null = parseColorOver(background, surfaceColor),
        ) => {
            const foregroundColor = parseColorOver(foreground, backgroundColor);
            checks.push({
                scheme,
                name,
                foreground,
                background,
                ratio:
                    foregroundColor !== null && backgroundColor !== null
                        ? Math.round(contrastRatio(foregroundColor, backgroundColor) * 100) / 100
                        : null,
                minimum,
            });
        };
        TOKEN_PAIRS.forEach(([name, foreground, background, minimum]) => {
            const foregroundValue = tokens[foreground];
            const backgroundValue = tokens[background];
            if (foregroundValue !== undefined && backgroundValue !== undefined) {
                add(`tokens: ${name}`, foregroundValue, backgroundValue, minimum);
            }
        });
        const surfaceValue = surface ?? (scheme === 'light' ? '#ffffff' : '#18181b');
        // Panels: on the surface of the theme, or the default one.
        const accentStrongValue = tokens['panneau-color-accent-strong'];
        if (accentStrongValue !== undefined) {
            add(
                'tokens: accent as text on surface',
                accentStrongValue,
                surfaceValue,
                MIN_CONTRAST_RATIO,
                surfaceColor,
            );
        }
        const selectedStrongValue = tokens['panneau-selected-strong'];
        if (selectedStrongValue !== undefined) {
            add(
                'tokens: selected as text on surface',
                selectedStrongValue,
                surfaceValue,
                MIN_CONTRAST_RATIO,
                surfaceColor,
            );
        }
        // Chart colors are graphics: 3:1 against the surface, and distinct from each other.
        CHART_TOKENS.forEach((token) => {
            const value = tokens[token];
            if (value !== undefined) {
                add(
                    `chart: ${token.replace('panneau-chart-', '')} on surface`,
                    value,
                    surfaceValue,
                    MIN_NON_TEXT_RATIO,
                    surfaceColor,
                );
            }
        });
        const categorical = CHART_TOKENS.filter((token) => token.includes('categorical')).flatMap(
            (token) => (tokens[token] !== undefined ? [tokens[token]] : []),
        );
        colorDifferences.push(
            ...checkColorDifferences(categorical).map((check) => ({ ...check, scheme })),
        );
        Object.entries(theme.tones ?? {}).forEach(([tone, toneInput]) => {
            const input =
                typeof toneInput === 'string' ? resolveReference(toneInput, palette) : toneInput;
            // Values given one by one can refer to the palette or to tokens, like tokens can.
            const values = Object.fromEntries(
                Object.entries(resolveTone(input, surfaces)[scheme]).map(([key, value]) => [
                    key,
                    resolveReference(value, variables),
                ]),
            ) as ToneValues;
            add(
                `tone ${tone}: text on surface`,
                values.text,
                surface ?? (scheme === 'light' ? '#ffffff' : '#18181b'),
                MIN_CONTRAST_RATIO,
                surfaceColor,
            );
            // The subtle background of a tone is often mixed with the surface in CSS: compute it
            // against the surface of the scheme when it can't be read directly.
            const color = typeof input === 'string' ? parseColor(input) : null;
            const subtleColor =
                parseColorOver(values.subtle, surfaceColor) ??
                (color !== null && surfaceColor !== null
                    ? mixColors(surfaceColor, color, SUBTLE_AMOUNTS[scheme])
                    : null);
            add(
                `tone ${tone}: text on subtle`,
                values.text,
                values.subtle,
                MIN_CONTRAST_RATIO,
                subtleColor,
            );
            add(
                `tone ${tone}: solid text on solid`,
                values.solidText,
                values.solid,
                MIN_CONTRAST_RATIO,
            );
            add(
                `tone ${tone}: solid text on hover`,
                values.solidText,
                values.solidHover,
                MIN_CONTRAST_RATIO,
            );
        });
    });
    return {
        checks,
        failures: checks.filter((check) => check.ratio !== null && check.ratio < check.minimum),
        unchecked: checks.filter((check) => check.ratio === null),
        colorDifferences,
    };
}
