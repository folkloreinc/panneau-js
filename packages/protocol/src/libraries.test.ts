import { describe, expect, it } from 'vitest';

import { getImageUrl, getItemImageField, getItemImageValue, getMediaLibraries } from './libraries';

const definition = {
    resources: [
        { id: 'pages' },
        { id: 'images', kind: 'media' },
        { id: 'documents', kind: 'media' },
    ],
};

describe('getMediaLibraries', () => {
    it('gives every library of the definition to a field that names none', () => {
        expect(getMediaLibraries(definition, {})).toEqual(['images', 'documents']);
        expect(getMediaLibraries(null, {})).toEqual([]);
    });

    it('gives the library a field names, or the ones it lists, in its order', () => {
        expect(getMediaLibraries(definition, { resource: 'documents' })).toEqual(['documents']);
        expect(getMediaLibraries(definition, { resource: ['documents', 'images'] })).toEqual([
            'documents',
            'images',
        ]);
    });

    it('leaves out ids that are not libraries', () => {
        expect(getMediaLibraries(definition, { resource: ['pages', 'images', 'unknown'] })).toEqual(
            ['images'],
        );
    });
});

describe('getItemImageField', () => {
    it('is the itemImage of the resource', () => {
        expect(getItemImageField({ itemImage: 'cover' })).toBe('cover');
        expect(getItemImageField({ kind: 'media', itemImage: 'poster' })).toBe('poster');
    });

    it('is the media of the items of a library without one', () => {
        expect(getItemImageField({ kind: 'media' })).toBe('media');
    });

    it('is undefined for other resources without one', () => {
        expect(getItemImageField({})).toBeUndefined();
        expect(getItemImageField({ kind: 'other' })).toBeUndefined();
    });
});

describe('getItemImageValue', () => {
    const french = { id: '1', label: 'Couverture', media: { thumbnailUrl: '/fr.jpg' } };
    const english = { id: '2', label: 'Cover', media: { thumbnailUrl: '/en.jpg' } };

    it('gives the image of the locale of a localized value', () => {
        expect(getItemImageValue({ fr: french, en: english }, 'en')).toBe(english);
        expect(getImageUrl(getItemImageValue({ fr: french, en: english }, 'fr'))).toBe('/fr.jpg');
    });

    it('gives the first locale that has an image, without one in the locale or without a locale', () => {
        expect(getItemImageValue({ fr: french, en: null }, 'en')).toBe(french);
        expect(getItemImageValue({ fr: null, en: english })).toBe(english);
        expect(getItemImageValue({ fr: null, en: null }, 'fr')).toBeNull();
    });

    it('leaves an image value that is not localized as it is', () => {
        const media = { id: '3', type: 'document', url: '/file.pdf' };
        const file = { name: 'photo.heic', mime: 'image/heic', url: '/photo.heic' };
        expect(getItemImageValue(french, 'fr')).toBe(french);
        expect(getItemImageValue(media, 'fr')).toBe(media);
        expect(getItemImageValue(file, 'fr')).toBe(file);
        expect(getItemImageValue('/image.jpg', 'fr')).toBe('/image.jpg');
        expect(getItemImageValue([french], 'fr')).toEqual([french]);
        expect(getItemImageValue(null, 'fr')).toBeNull();
    });
});
