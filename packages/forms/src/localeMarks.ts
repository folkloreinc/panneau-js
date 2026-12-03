import type { FormState } from '@panneau/core';
import { isRequired } from '@panneau/fields';
import type { Field } from '@panneau/protocol';
import { evaluateCondition, isFilled, walkValues } from '@panneau/protocol/runtime';

/** What the language switch of a form says of a locale. */
export interface LocaleMarks {
    /** A value in this locale has errors. */
    invalid: boolean;
    /** A localized field that shows, required in this locale, is empty in it. */
    missing: boolean;
}

/**
 * The marks of each locale for the language switch of a form, from its state: the locales with
 * errors, and those where a required localized field is empty.
 */
export function getLocaleMarks(
    state: FormState,
    fields: readonly Field[],
    locales: readonly string[],
): Record<string, LocaleMarks> {
    const marks = new Map(
        locales.map((locale): [string, LocaleMarks] => [
            locale,
            { invalid: false, missing: false },
        ]),
    );
    const errorPaths = Object.keys(state.errors);
    walkValues(
        fields,
        state.values,
        {
            // A group without a value still has its required fields
            absent: true,
            fieldsOf: (level) =>
                level.fields.filter(
                    (field) =>
                        field.visibleWhen === undefined ||
                        evaluateCondition(field.visibleWhen, level.values),
                ),
            // The marks are those of the first localized field on the way down
            localized: ({ field, value, path }) => {
                const record =
                    value !== null && typeof value === 'object' && !Array.isArray(value)
                        ? (value as Record<string, unknown>)
                        : {};
                marks.forEach((mark, locale) => {
                    const localePath = `${path}.${locale}`;
                    if (
                        errorPaths.some(
                            (error) => error === localePath || error.startsWith(`${localePath}.`),
                        )
                    ) {
                        mark.invalid = true;
                    }
                    // A required rule with `locales` requires those only
                    if (isRequired(field, locale) && !isFilled(record[locale])) {
                        mark.missing = true;
                    }
                });
                return false;
            },
        },
        { locales },
    );
    return Object.fromEntries(marks);
}
