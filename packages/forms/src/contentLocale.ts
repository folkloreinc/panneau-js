import type { Field } from '@panneau/protocol';
import { walkFields } from '@panneau/protocol/runtime';

/** Whether some field is localized, in groups, repeaters and blocks included. */
export function hasLocalizedFields(fields: readonly Field[]): boolean {
    let localized = false;
    walkFields(
        fields,
        (field) => {
            localized ||= field.localized === true;
        },
        { locales: [] },
    );
    return localized;
}
