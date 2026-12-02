import { describe, expect, it } from 'vitest';

import { createForm } from '@panneau/core';
import type { Field } from '@panneau/protocol';

import { getLocaleMarks } from './localeMarks';

const LOCALES = ['fr', 'en'];

function marksOf(fields: Field[], values: Record<string, unknown>) {
    return getLocaleMarks(createForm({ fields, values }).getState(), fields, LOCALES);
}

describe('getLocaleMarks', () => {
    it('marks the locales where a required localized field is empty', () => {
        const fields: Field[] = [
            { name: 'title', type: 'text', localized: true, rules: [{ rule: 'required' }] },
        ];
        expect(marksOf(fields, { title: { fr: 'Été' } })).toEqual({
            fr: { invalid: false, missing: false },
            en: { invalid: false, missing: true },
        });
    });

    it('marks only the locales that a required rule names', () => {
        const fields: Field[] = [
            {
                name: 'title',
                type: 'text',
                localized: true,
                rules: [{ rule: 'required', locales: ['fr'] }],
            },
        ];
        expect(marksOf(fields, { title: { fr: 'Été' } })).toEqual({
            fr: { invalid: false, missing: false },
            en: { invalid: false, missing: false },
        });
        expect(marksOf(fields, { title: { en: 'Summer' } })).toEqual({
            fr: { invalid: false, missing: true },
            en: { invalid: false, missing: false },
        });
    });
});
