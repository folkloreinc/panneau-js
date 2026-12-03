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

    const caption: Field = {
        name: 'caption',
        type: 'text',
        localized: true,
        rules: [{ rule: 'required', locales: ['en'] }],
    };
    const missingIn = (fields: Field[], values: Record<string, unknown>) =>
        Object.entries(marksOf(fields, values))
            .filter(([, mark]) => mark.missing)
            .map(([locale]) => locale);

    it('finds the localized fields of a group, of a group without a value and of each block', () => {
        const seo: Field = { name: 'seo', type: 'group', fields: [caption] };
        expect(missingIn([seo], { seo: { caption: { en: 'One' } } })).toEqual([]);
        expect(missingIn([seo], { seo: { caption: { fr: 'Un' } } })).toEqual(['en']);
        expect(missingIn([seo], {})).toEqual(['en']);

        const blocks: Field = {
            name: 'blocks',
            type: 'repeater',
            types: [
                { id: 'quote', label: 'Quote', fields: [caption] },
                { id: 'rule', label: 'Rule', fields: [] },
            ],
        };
        expect(missingIn([blocks], { blocks: [{ type: 'rule' }, { type: 'gone' }] })).toEqual([]);
        expect(missingIn([blocks], { blocks: [{ type: 'rule' }, { type: 'quote' }] })).toEqual([
            'en',
        ]);
        expect(missingIn([blocks], {})).toEqual([]);
    });

    it('skips the fields that a condition of their level hides', () => {
        const rows: Field = {
            name: 'rows',
            type: 'repeater',
            fields: [
                { name: 'titled', type: 'boolean' },
                { ...caption, visibleWhen: { field: 'titled', equals: true } },
            ],
        };
        expect(missingIn([rows], { rows: [{ titled: false }] })).toEqual([]);
        expect(missingIn([rows], { rows: [{ titled: false }, { titled: true }] })).toEqual(['en']);
    });

    it('marks the locale of a localized repeater, not those of the fields of its blocks', () => {
        const blocks: Field = {
            name: 'blocks',
            type: 'repeater',
            localized: true,
            rules: [{ rule: 'required', locales: ['fr'] }],
            fields: [caption],
        };
        const state = {
            ...createForm({ fields: [blocks], values: { blocks: { en: [{}] } } }).getState(),
            errors: { 'blocks.en.0.caption': ['Required.'] },
        };
        expect(getLocaleMarks(state, [blocks], LOCALES)).toEqual({
            fr: { invalid: false, missing: true },
            en: { invalid: true, missing: false },
        });
    });
});
