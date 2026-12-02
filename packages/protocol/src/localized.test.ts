import { describe, expect, it } from 'vitest';

import { getLanguage, getLocalizedValue } from './localized';

describe('getLanguage', () => {
    it('drops the region of a locale', () => {
        expect(getLanguage('fr-CA')).toBe('fr');
        expect(getLanguage('fr')).toBe('fr');
        expect(getLanguage('')).toBe('');
    });
});

describe('getLocalizedValue', () => {
    it('picks the locale, then its language, then the first filled one', () => {
        expect(getLocalizedValue({ en: 'Hi', 'fr-CA': 'Allô', fr: 'Bonjour' }, 'fr-CA')).toBe(
            'Allô',
        );
        expect(getLocalizedValue({ en: 'Hi', fr: 'Bonjour' }, 'fr-CA')).toBe('Bonjour');
        expect(getLocalizedValue({ en: 'Hi', fr: '  ' }, 'fr-CA')).toBe('Hi');
        expect(getLocalizedValue({ en: '', fr: null }, 'fr')).toBeNull();
    });

    it('returns a value that is not keyed by locale as it is', () => {
        expect(getLocalizedValue('Bonjour', 'fr')).toBe('Bonjour');
        expect(getLocalizedValue(3, 'fr')).toBe(3);
        expect(getLocalizedValue(['a'], 'fr')).toEqual(['a']);
        expect(getLocalizedValue(null, 'fr')).toBeNull();
    });

    it('takes the test of a filled value', () => {
        const text = (candidate: unknown) => typeof candidate === 'string';
        expect(getLocalizedValue({ fr: 3, en: 'Hi' }, 'fr', text)).toBe('Hi');
    });
});
