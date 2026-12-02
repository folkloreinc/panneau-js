import { isFilled, isRecord } from './values';

/** The language of a locale: `fr` for `fr-CA`, the locale itself without a region. */
export function getLanguage(locale: string): string {
    return locale.split('-')[0] ?? locale;
}

/**
 * The value of a localized value (`{ en, fr }`) in a locale: the locale's (`fr-CA`), its
 * language's (`fr`), then the first filled one, or `null` when none is filled. A value that isn't
 * keyed by locale (a string, a number, an array, `null`) is returned as it is.
 *
 * A value counts as filled by `isFilled()` (not `null`, not a blank string, not empty), or by the
 * test given: `(text) => typeof text === 'string' && text.trim() !== ''` keeps only texts.
 */
export function getLocalizedValue(
    value: unknown,
    locale: string,
    filled: (candidate: unknown) => boolean = isFilled,
): unknown {
    if (!isRecord(value)) {
        return value;
    }
    const own = value[locale];
    if (filled(own)) {
        return own;
    }
    const language = value[getLanguage(locale)];
    if (filled(language)) {
        return language;
    }
    return Object.values(value).find(filled) ?? null;
}
