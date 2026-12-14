import { describe, expect, it } from 'vitest';

import { createDefinition } from '../__fixtures__/definition';
import { lintDefinition } from '../lint';
import { validate, validateDefinition } from '../validate';
import {
    ActionSchema,
    AddressSettingsSchema,
    AddressValueSchema,
    BlockTypeSchema,
    DateSettingsSchema,
    DefinitionSchema,
    DurationSettingsSchema,
    FieldSchema,
    FilterSchema,
    ItemSchema,
    LinkSettingsSchema,
    LinkValueSchema,
    ListDefinitionSchema,
    ListResponseSchema,
    MediaTransformSchema,
    NumberSettingsSchema,
    ProblemSchema,
    RepeaterSettingsSchema,
    RichTextSettingsSchema,
    SelectSettingsSchema,
} from './index';

describe('Definition', () => {
    it('accepts a complete definition', () => {
        const result = validateDefinition(createDefinition());
        expect(result).toEqual({ success: true, data: expect.anything() });
    });

    it('caps the page sizes of a list at 100, as backends do', () => {
        const list = (perPage: number) => {
            const definition = createDefinition();
            const [pages] = definition.resources;
            if (pages !== undefined) {
                pages.list = {
                    perPage,
                    perPageOptions: [perPage],
                    calendar: { field: 'published_at', perPage },
                };
            }
            return DefinitionSchema.safeParse(definition);
        };
        expect(list(100).success).toBe(true);
        const issues = list(101).error?.issues.map((issue) => issue.path.join('.'));
        expect(issues?.sort()).toEqual([
            'resources.0.list.calendar.perPage',
            'resources.0.list.perPage',
            'resources.0.list.perPageOptions.0',
        ]);
    });

    it('keeps properties it does not know, so later versions can add some', () => {
        const definition = { ...createDefinition(), futureOption: { enabled: true } };
        const parsed = DefinitionSchema.parse(definition);
        expect(parsed).toHaveProperty('futureOption', { enabled: true });
    });

    it('takes the languages of the interface, each with its label and URL (decision 0083)', () => {
        const interfaceLocales = [
            { locale: 'fr', label: 'Français', url: '/panneau/api/locale/fr' },
            { locale: 'en', label: 'English', url: '/panneau/api/locale/en' },
        ];
        const parsed = DefinitionSchema.parse({ ...createDefinition(), interfaceLocales });
        expect(parsed.interfaceLocales).toEqual(interfaceLocales);
        expect(
            validateDefinition({
                ...createDefinition(),
                interfaceLocales: [{ locale: 'fr', label: 'Français' }],
            }).success,
        ).toBe(false);
    });

    it('requires version 1 of the protocol', () => {
        const result = validateDefinition({ ...createDefinition(), protocol: 2 });
        expect(result.success).toBe(false);
    });

    it('keeps the filter id `ids` for the filter of every list on ids', () => {
        expect(FilterSchema.safeParse({ id: 'ids', type: 'text' }).success).toBe(false);
        expect(FilterSchema.safeParse({ id: 'idsx', type: 'text' }).success).toBe(true);
        expect(FilterSchema.safeParse({ id: 'status', type: 'select' }).success).toBe(true);
    });

    it('says which filters show first, and the page sizes of a list', () => {
        expect(
            FilterSchema.safeParse({ id: 'status', type: 'select', primary: true }).success,
        ).toBe(true);
        expect(
            FilterSchema.safeParse({ id: 'status', type: 'select', primary: 'yes' }).success,
        ).toBe(false);
        expect(ListDefinitionSchema.safeParse({ perPageOptions: [25, 50] }).success).toBe(true);
        expect(ListDefinitionSchema.safeParse({ perPageOptions: [0] }).success).toBe(false);
    });

    it('says which column a filter filters', () => {
        expect(
            FilterSchema.safeParse({ id: 'site_id', type: 'relation', column: 'sites' }).success,
        ).toBe(true);
        expect(
            FilterSchema.safeParse({ id: 'site_id', type: 'relation', column: '' }).success,
        ).toBe(false);
    });

    it('refuses duplicate resource ids', () => {
        const definition = createDefinition();
        const first = definition.resources[0];
        if (first === undefined) {
            throw new Error('Fixture has no resources.');
        }
        definition.resources.push(first);
        const result = validateDefinition(definition);
        expect(result.success).toBe(false);
        if (!result.success) {
            expect(result.issues).toContainEqual({
                path: 'resources.4.id',
                message: 'Duplicate resource id `pages`.',
            });
        }
    });

    it('takes what opens an item, and keeps a value it does not know', () => {
        const definition = createDefinition();
        const [first, second] = definition.resources;
        if (first === undefined || second === undefined) {
            throw new Error('Fixture has no resources.');
        }
        first.open = 'edit';
        second.open = 'site';
        const parsed = DefinitionSchema.parse(definition);
        expect(parsed.resources[0]?.open).toBe('edit');
        expect(parsed.resources[1]?.open).toBe('site');
        expect(
            validateDefinition({ ...definition, resources: [{ ...first, open: '' }] }).success,
        ).toBe(false);
    });

    it('reports where a value is invalid', () => {
        const definition = createDefinition() as unknown as { resources: { fields: unknown[] }[] };
        definition.resources[0]?.fields.push({ name: '', type: 'text' });
        const result = validateDefinition(definition);
        expect(result.success).toBe(false);
        if (!result.success) {
            expect(result.issues.map((issue) => issue.path)).toContain('resources.0.fields.7.name');
        }
    });
});

describe('Field', () => {
    it('accepts plugin field types and settings', () => {
        expect(
            FieldSchema.safeParse({ name: 'slug', type: 'page-slug', settings: { prefix: '/' } })
                .success,
        ).toBe(true);
    });

    it('gives the options of a select a tone, a name of the theme', () => {
        const field = (tone: string) => ({
            name: 'status',
            type: 'select',
            options: [{ value: 'failed', label: 'Failed', tone }],
        });
        expect(FieldSchema.safeParse(field('danger')).success).toBe(true);
        expect(FieldSchema.safeParse(field('brand-signal')).success).toBe(true);
        expect(FieldSchema.safeParse(field('Danger!')).success).toBe(false);
    });

    it('describes the settings of richtext fields', () => {
        expect(
            RichTextSettingsSchema.safeParse({
                toolbar: ['heading', 'style', '|', 'bold', 'logo'],
                headings: [2, 3],
                styles: [{ label: 'Big paragraph', class: 'big', element: 'p' }],
                links: { newTab: 'external' },
            }).success,
        ).toBe(true);
        expect(RichTextSettingsSchema.safeParse({ headings: [7] }).success).toBe(false);
        expect(RichTextSettingsSchema.safeParse({ styles: [{ label: 'Big' }] }).success).toBe(
            false,
        );
        expect(
            RichTextSettingsSchema.safeParse({
                styles: [{ label: 'Box', class: 'box', element: 'div' }],
            }).success,
        ).toBe(false);
        expect(RichTextSettingsSchema.safeParse({ links: { newTab: 'always' } }).success).toBe(
            false,
        );
    });

    it('describes the settings of date and select fields', () => {
        expect(DateSettingsSchema.safeParse({}).success).toBe(true);
        expect(
            DateSettingsSchema.safeParse({
                shortcuts: [
                    'today',
                    'tomorrow',
                    { label: 'In a week', weeks: 1 },
                    { label: 'A year after the start', from: 'starts_on', years: 1, days: -1 },
                ],
            }).success,
        ).toBe(true);
        expect(DateSettingsSchema.safeParse({ shortcuts: ['next week'] }).success).toBe(false);
        expect(DateSettingsSchema.safeParse({ shortcuts: [{ days: 7 }] }).success).toBe(false);
        expect(
            DateSettingsSchema.safeParse({ shortcuts: [{ label: 'Soon', days: 1.5 }] }).success,
        ).toBe(false);
        expect(
            DateSettingsSchema.safeParse({ shortcuts: [{ label: 'Soon', hours: 1 }] }).success,
        ).toBe(false);
        expect(SelectSettingsSchema.safeParse({ search: true, widget: 'select' }).success).toBe(
            true,
        );
        expect(SelectSettingsSchema.safeParse({ search: 'yes' }).success).toBe(false);
        // A year, without a thousands separator (#693)
        expect(NumberSettingsSchema.safeParse({ grouping: false, step: 1 }).success).toBe(true);
        expect(NumberSettingsSchema.safeParse({ grouping: 'no' }).success).toBe(false);
        expect(
            RepeaterSettingsSchema.safeParse({ collapsible: false, itemTitle: '{first} {last}' })
                .success,
        ).toBe(true);
        expect(RepeaterSettingsSchema.safeParse({ itemTitle: 3 }).success).toBe(false);
        expect(RepeaterSettingsSchema.safeParse({ itemTitle: '' }).success).toBe(false);
        expect(RepeaterSettingsSchema.safeParse({ collapsible: 'no' }).success).toBe(false);
    });

    it('accepts block types with an icon, a description and a title', () => {
        const type = {
            id: 'quote',
            label: 'Quote',
            icon: 'quote',
            description: 'A quote and its author',
            itemTitle: '{author}',
            fields: [{ name: 'author', type: 'text' }],
        };
        expect(BlockTypeSchema.safeParse(type).success).toBe(true);
        expect(BlockTypeSchema.safeParse({ ...type, itemTitle: '' }).success).toBe(false);
        expect(BlockTypeSchema.safeParse({ ...type, description: 1 }).success).toBe(false);
    });

    it('describes the settings of duration fields', () => {
        expect(DurationSettingsSchema.safeParse({}).success).toBe(true);
        expect(
            DurationSettingsSchema.safeParse({
                unit: 'minutes',
                precision: 'hours',
                largestUnit: 'days',
            }).success,
        ).toBe(true);
        expect(DurationSettingsSchema.safeParse({ unit: 'weeks' }).success).toBe(false);
        expect(DurationSettingsSchema.safeParse({ precision: 'milliseconds' }).success).toBe(false);
        expect(DurationSettingsSchema.safeParse({ largestUnit: 'months' }).success).toBe(false);
    });

    it('describes the settings of link and address fields', () => {
        expect(
            LinkSettingsSchema.safeParse({
                types: ['page', 'url', { id: 'anchor', label: 'Anchor', pattern: '^#' }],
                newTab: 'external',
                label: 'required',
            }).success,
        ).toBe(true);
        expect(LinkSettingsSchema.safeParse({ types: ['ftp'] }).success).toBe(false);
        expect(LinkSettingsSchema.safeParse({ types: [{ id: 'url', label: 'URL' }] }).success).toBe(
            false,
        );
        expect(LinkSettingsSchema.safeParse({ label: 'yes' }).success).toBe(false);
        expect(
            AddressSettingsSchema.safeParse({
                country: 'CA',
                countries: ['CA', 'US'],
                required: ['street', 'postalCode'],
                point: true,
            }).success,
        ).toBe(true);
        expect(AddressSettingsSchema.safeParse({ country: 'ca' }).success).toBe(false);
        expect(AddressSettingsSchema.safeParse({ required: ['zip'] }).success).toBe(false);
    });

    it('describes address and link values', () => {
        expect(
            AddressValueSchema.safeParse({
                street: '1234 Rue Saint-Denis',
                city: 'Montréal',
                region: 'QC',
                postalCode: 'H2X 1Y4',
                country: 'CA',
                point: { lat: 45.5, lng: -73.6 },
            }).success,
        ).toBe(true);
        expect(AddressValueSchema.safeParse({ country: 'Canada' }).success).toBe(false);
        expect(
            LinkValueSchema.safeParse({
                type: 'page',
                page: { id: '12', resource: 'pages', label: 'About' },
                url: 'https://example.com/about',
                label: { fr: 'À propos', en: 'About' },
                newTab: false,
            }).success,
        ).toBe(true);
        expect(LinkValueSchema.safeParse({ url: 'https://example.com' }).success).toBe(false);
    });

    it('checks the parameters of known rules', () => {
        expect(
            FieldSchema.safeParse({
                name: 'title',
                type: 'text',
                rules: [{ rule: 'max', value: '12' }],
            }).success,
        ).toBe(false);
        expect(
            FieldSchema.safeParse({
                name: 'title',
                type: 'text',
                rules: [{ rule: 'max', value: 12 }],
            }).success,
        ).toBe(true);
        const postal = (value: unknown) =>
            FieldSchema.safeParse({
                name: 'zip',
                type: 'text',
                rules: [{ rule: 'postalCode', value }],
            }).success;
        expect(postal('CA')).toBe(true);
        expect(postal({ field: 'country' })).toBe(true);
        expect(postal(undefined)).toBe(true);
        expect(postal('Canada')).toBe(false);
    });

    it('checks the providers of a providers rule', () => {
        const embed = (value: unknown) =>
            FieldSchema.safeParse({
                name: 'video',
                type: 'embed',
                rules: [{ rule: 'providers', value }],
            }).success;
        expect(embed(['YouTube', 'Vimeo'])).toBe(true);
        expect(embed([])).toBe(false);
        expect(embed('YouTube')).toBe(false);
    });

    it('accepts rules added by later versions', () => {
        expect(
            FieldSchema.safeParse({ name: 'code', type: 'text', rules: [{ rule: 'luhn' }] })
                .success,
        ).toBe(true);
    });
});

describe('Action', () => {
    it('defaults to a server action', () => {
        expect(ActionSchema.parse({ id: 'publish', label: 'Publish', scope: ['item'] }).kind).toBe(
            'server',
        );
    });

    it('opens a link in a new tab with `newTab`, a boolean', () => {
        const link = { id: 'site', label: 'View on site', kind: 'link', scope: ['item'] };
        expect(ActionSchema.parse({ ...link, url: '/posts/{id}', newTab: true }).newTab).toBe(true);
        expect(ActionSchema.safeParse({ ...link, route: 'site', newTab: 'yes' }).success).toBe(
            false,
        );
    });

    it('needs a url or a route for a link, and a component for a client action', () => {
        expect(
            ActionSchema.safeParse({ id: 'open', label: 'Open', kind: 'link', scope: ['item'] })
                .success,
        ).toBe(false);
        expect(
            ActionSchema.safeParse({ id: 'copy', label: 'Copy', kind: 'client', scope: ['item'] })
                .success,
        ).toBe(false);
        expect(
            ActionSchema.safeParse({
                id: 'copy',
                label: 'Copy',
                kind: 'client',
                component: 'copy',
                scope: ['item'],
            }).success,
        ).toBe(true);
    });

    it('needs a label, except for the built-in item actions', () => {
        expect(ActionSchema.safeParse({ id: 'delete', scope: ['item'] }).success).toBe(true);
        expect(ActionSchema.safeParse({ id: 'duplicate', scope: ['item'] }).success).toBe(true);
        expect(ActionSchema.safeParse({ id: 'publish', scope: ['item'] }).success).toBe(false);
        expect(ActionSchema.safeParse({ id: 'edit', kind: 'link', scope: ['item'] }).success).toBe(
            true,
        );
        expect(ActionSchema.safeParse({ id: 'show', kind: 'link', scope: ['item'] }).success).toBe(
            true,
        );
    });

    it('resolves the built-in links without a url or a route', () => {
        expect(ActionSchema.parse({ id: 'edit', kind: 'link', scope: ['item'] })).toEqual({
            id: 'edit',
            kind: 'link',
            scope: ['item'],
        });
        expect(
            ActionSchema.safeParse({
                id: 'edit',
                label: 'Edit',
                kind: 'link',
                url: '/e/{id}',
                scope: ['item'],
            }).success,
        ).toBe(true);
    });

    it('reserves the ids of the built-in links for links', () => {
        const result = ActionSchema.safeParse({ id: 'edit', label: 'Edit', scope: ['item'] });
        expect(result.success).toBe(false);
        expect(result.error?.issues[0]?.path).toEqual(['kind']);
    });

    it('has a built-in `visit` link, without a label, a url or a route (decision 0131)', () => {
        expect(ActionSchema.safeParse({ id: 'visit', kind: 'link', scope: ['item'] }).success).toBe(
            true,
        );
        const result = ActionSchema.safeParse({ id: 'visit', label: 'Open', scope: ['item'] });
        expect(result.success).toBe(false);
        expect(result.error?.issues[0]?.path).toEqual(['kind']);
    });

    it('needs at least one scope', () => {
        expect(ActionSchema.safeParse({ id: 'publish', label: 'Publish', scope: [] }).success).toBe(
            false,
        );
    });
});

describe('API payloads', () => {
    it('takes the URL of the page of an item on the site, or null (decision 0131)', () => {
        const item = { id: '1', version: '1', abilities: {} };
        expect(ItemSchema.safeParse({ ...item, siteUrl: 'https://example.com/a' }).success).toBe(
            true,
        );
        expect(ItemSchema.safeParse({ ...item, siteUrl: null }).success).toBe(true);
        expect(ItemSchema.safeParse({ ...item, siteUrl: 12 }).success).toBe(false);
    });

    it('requires id, version and abilities on items', () => {
        expect(ItemSchema.safeParse({ id: '1', title: 'Hello' }).success).toBe(false);
        expect(
            ItemSchema.safeParse({ id: '1', version: null, abilities: {}, title: 'Hello' }).success,
        ).toBe(true);
    });

    it('validates lists', () => {
        const list = { data: [], meta: { page: 1, perPage: 20, total: 0, lastPage: 1 } };
        expect(validate(ListResponseSchema, list).success).toBe(true);
    });

    it('validates problems', () => {
        expect(
            ProblemSchema.safeParse({
                type: 'urn:panneau:problem:validation',
                title: 'Invalid',
                status: 422,
                errors: { 'title.fr': ['Required.'] },
            }).success,
        ).toBe(true);
        expect(ProblemSchema.safeParse({ title: 'Invalid', status: 200 }).success).toBe(false);
    });
});

describe('validateDefinition', () => {
    it('checks the settings of richtext fields, nested ones included', () => {
        const definition = createDefinition();
        const resource = definition.resources[0];
        if (resource === undefined) {
            throw new Error('Fixture has no resource.');
        }
        const count = resource.fields.length;
        resource.fields.push(
            { name: 'lead', type: 'richtext', settings: { headings: [2], toolbar: ['bold'] } },
            { name: 'notes', type: 'richtext', settings: { headings: [7] } },
            {
                name: 'aside',
                type: 'group',
                fields: [
                    {
                        name: 'text',
                        type: 'richtext',
                        settings: { styles: [{ label: 'Big' }], links: { newTab: 'always' } },
                    },
                ],
            },
        );
        const result = validateDefinition(definition);
        expect(result.success).toBe(false);
        expect(result.success ? [] : result.issues.map((issue) => issue.path)).toEqual([
            `resources.0.fields.${String(count + 1)}.settings.headings.0`,
            `resources.0.fields.${String(count + 2)}.fields.0.settings.styles.0.class`,
            `resources.0.fields.${String(count + 2)}.fields.0.settings.links.newTab`,
        ]);
    });

    it('checks the settings of duration fields', () => {
        const definition = createDefinition();
        const resource = definition.resources[0];
        if (resource === undefined) {
            throw new Error('Fixture has no resource.');
        }
        const count = resource.fields.length;
        resource.fields.push(
            { name: 'running_time', type: 'duration', settings: { unit: 'minutes' } },
            { name: 'window', type: 'duration', settings: { unit: 'days', largestUnit: 'weeks' } },
        );
        const result = validateDefinition(definition);
        expect(result.success ? [] : result.issues.map((issue) => issue.path)).toEqual([
            `resources.0.fields.${String(count + 1)}.settings.largestUnit`,
        ]);
    });
});

describe('validateDefinition of links and addresses', () => {
    it('checks the settings of link and address fields', () => {
        const definition = createDefinition();
        const resource = definition.resources[0];
        if (resource === undefined) {
            throw new Error('Fixture has no resource.');
        }
        const count = resource.fields.length;
        resource.fields.push(
            { name: 'cta', type: 'link', settings: { types: ['url', 'ftp'] } },
            { name: 'address', type: 'address', settings: { country: 'Canada' } },
        );
        const result = validateDefinition(definition);
        expect(result.success ? [] : result.issues.map((issue) => issue.path)).toEqual([
            `resources.0.fields.${String(count)}.settings.types.1`,
            `resources.0.fields.${String(count + 1)}.settings.country`,
        ]);
    });
});

describe('lintDefinition', () => {
    it('reserves `siteUrl`, the URL of the page of an item on the site (decision 0131)', () => {
        const definition = createDefinition();
        const authors = definition.resources.find((resource) => resource.id === 'authors');
        authors?.fields.push({ name: 'siteUrl', type: 'url' });
        const index = (authors?.fields.length ?? 0) - 1;
        expect(lintDefinition(definition)).toEqual([
            {
                path: `resources.1.fields.${String(index)}.name`,
                message: '`siteUrl` is reserved for the URL of the page of an item on the site.',
            },
        ]);
    });

    it('checks the file field of media resources, and the library of media fields', () => {
        const definition = createDefinition();
        expect(lintDefinition(definition)).toEqual([]);
        const library = definition.resources.find((resource) => resource.id === 'media');
        if (library === undefined) {
            throw new Error('Fixture has no media resource.');
        }
        const libraryIndex = definition.resources.indexOf(library);
        definition.resources.push({ ...library, id: 'documents' });
        library.fields = library.fields.map((field) =>
            field.name === 'file' ? { ...field, multiple: true } : field,
        );
        const authors = definition.resources.find((resource) => resource.id === 'authors');
        // Without a `resource`, the field allows every library (decision 0027): its `photo`
        // field is fine with two libraries.
        authors?.fields.push({ name: 'cv', type: 'media', resource: 'pages' });
        authors?.fields.push({ name: 'files', type: 'media', resource: ['documents', 'pages'] });
        authors?.fields.push({ name: 'mentor', type: 'relation', resource: ['authors'] });

        expect(lintDefinition(definition)).toEqual([
            {
                path: 'resources.1.fields.4.resource',
                message: 'A `relation` field names one resource.',
            },
            {
                path: 'resources.1.fields.2.resource',
                message: 'No resource of kind `media` named `pages`.',
            },
            {
                path: 'resources.1.fields.3.resource.1',
                message: 'No resource of kind `media` named `pages`.',
            },
            {
                path: `resources.${String(libraryIndex)}.fields.0`,
                message: 'The `file` field of a `media` resource must be a single `file`.',
            },
        ]);
    });

    it('checks the field and the filter of a calendar', () => {
        const definition = createDefinition();
        const pages = definition.resources[0];
        if (pages === undefined) {
            throw new Error('Fixture has no resource.');
        }
        pages.list = {
            ...pages.list,
            filters: [{ id: 'published_at', type: 'date-range' }],
            calendar: { field: 'published_at' },
        };
        expect(lintDefinition(definition)).toEqual([]);
        pages.list.calendar = { field: 'title', filter: 'day' };
        expect(lintDefinition(definition)).toEqual([
            {
                path: 'resources.0.list.calendar.field',
                message: 'The field of a calendar must be a `date`, a `datetime` or a `daterange`.',
            },
            {
                path: 'resources.0.list.calendar',
                message: 'The calendar needs a `date-range` filter `day` in the list.',
            },
        ]);
        pages.list.calendar = { field: 'missing' };
        expect(lintDefinition(definition)[0]?.message).toBe('No field named `missing`.');
    });

    it('finds no issue in a consistent definition', () => {
        expect(lintDefinition(createDefinition())).toEqual([]);
    });

    it('reports layout nodes, columns and relations that reference nothing', () => {
        const definition = createDefinition();
        const pages = definition.resources[0];
        if (pages === undefined) {
            throw new Error('Fixture has no resources.');
        }
        pages.form = {
            layout: [
                { type: 'field', name: 'subtitle' },
                { type: 'tabs', children: [{ type: 'row' }] },
            ],
        };
        pages.list = { columns: [{ field: 'missing' }] };
        pages.fields.push({ name: 'editor', type: 'relation', resource: 'editors' });
        expect(lintDefinition(definition)).toEqual([
            { path: 'resources.0.form.layout.0.name', message: 'No field named `subtitle`.' },
            {
                path: 'resources.0.form.layout.1.children',
                message: 'The children of `tabs` must be `tab` nodes.',
            },
            { path: 'resources.0.list.columns.0.field', message: 'No field named `missing`.' },
            { path: 'resources.0.fields.7.resource', message: 'No resource `editors`.' },
        ]);
    });

    it('is part of validateDefinition()', () => {
        const definition = createDefinition();
        definition.resources[0]?.fields.push({ name: 'title', type: 'text' });
        const result = validateDefinition(definition);
        expect(result.success).toBe(false);
    });
});

describe('MediaTransform', () => {
    it('accepts the shared shape of image edits', () => {
        const transform = {
            crop: { x: 120, y: 0, width: 1600, height: 900 },
            rotate: 90,
            flipX: true,
            focalPoint: { x: 0.42, y: 0.35 },
        };
        expect(MediaTransformSchema.safeParse(transform).success).toBe(true);
    });

    it('refuses a crop in fractional or negative pixels, or empty', () => {
        const crop = (values: Record<string, number>) =>
            MediaTransformSchema.safeParse({
                crop: { x: 0, y: 0, width: 10, height: 10, ...values },
            }).success;
        expect(crop({ x: 1.5 })).toBe(false);
        expect(crop({ y: -1 })).toBe(false);
        expect(crop({ width: 0 })).toBe(false);
        expect(crop({})).toBe(true);
    });

    it('says its base, with the media transform it was made on (decision 0031)', () => {
        expect(
            MediaTransformSchema.safeParse({
                base: 'media',
                baseTransform: { rotate: 90 },
                crop: { x: 0, y: 900, width: 3024, height: 1701 },
            }).success,
        ).toBe(true);
        expect(MediaTransformSchema.safeParse({ base: 'library' }).success).toBe(false);
        expect(MediaTransformSchema.safeParse({ baseTransform: { rotate: 45 } }).success).toBe(
            false,
        );
    });

    it('keeps the keys that editor tools add', () => {
        expect(MediaTransformSchema.parse({ rotate: 90, filter: 'sepia' })).toEqual({
            rotate: 90,
            filter: 'sepia',
        });
    });
});

describe('the tel rule', () => {
    it('can allow an extension', () => {
        const field = (rule: Record<string, unknown>) =>
            FieldSchema.safeParse({ name: 'phone', type: 'tel', rules: [rule] }).success;
        expect(field({ rule: 'tel' })).toBe(true);
        expect(field({ rule: 'tel', extension: true })).toBe(true);
        expect(field({ rule: 'tel', extension: 'yes' })).toBe(false);
    });
});

describe('the image field', () => {
    it('accepts its options and the crop rule', () => {
        const field = {
            name: 'cover',
            type: 'image',
            ratios: ['16:9', '4:3'],
            rotate: false,
            focalPoint: true,
            transformBase: 'choose',
            rules: [{ rule: 'crop', value: { ratios: ['16:9', '1:1'], required: true } }],
        };
        expect(FieldSchema.safeParse(field).success).toBe(true);
    });

    it('refuses ratios it cannot read, and an unknown base', () => {
        expect(
            FieldSchema.safeParse({ name: 'cover', type: 'image', ratios: ['16/9'] }).success,
        ).toBe(false);
        expect(
            FieldSchema.safeParse({
                name: 'cover',
                type: 'image',
                rules: [{ rule: 'crop', value: { ratios: ['wide'] } }],
            }).success,
        ).toBe(false);
        expect(
            FieldSchema.safeParse({ name: 'cover', type: 'image', transformBase: 'library' })
                .success,
        ).toBe(false);
    });

    it('names libraries, as a media field does', () => {
        const definition = createDefinition();
        const authors = definition.resources.find((resource) => resource.id === 'authors');
        authors?.fields.push({ name: 'cover', type: 'image' });
        authors?.fields.push({ name: 'banner', type: 'image', resource: 'pages' });
        expect(lintDefinition(definition)).toEqual([
            {
                path: 'resources.1.fields.3.resource',
                message: 'No resource of kind `media` named `pages`.',
            },
        ]);
        definition.resources = definition.resources.filter((resource) => resource.kind !== 'media');
        const fields = definition.resources[1]?.fields ?? [];
        expect(
            lintDefinition(definition).find(
                (issue) =>
                    issue.path === `resources.1.fields.${String(fields.length - 2)}.resource`,
            ),
        ).toEqual({
            path: `resources.1.fields.${String(fields.length - 2)}.resource`,
            message: 'An `image` field needs a resource of kind `media`.',
        });
    });

    it('can keep no transform, without ratios or the crop rule', () => {
        expect(
            FieldSchema.safeParse({ name: 'cover', type: 'image', transforms: false }).success,
        ).toBe(true);
        expect(
            FieldSchema.safeParse({ name: 'cover', type: 'image', transforms: 'no' }).success,
        ).toBe(false);

        const definition = createDefinition();
        const authors = definition.resources.find((resource) => resource.id === 'authors');
        authors?.fields.push({ name: 'portrait', type: 'image', transforms: false });
        authors?.fields.push({
            name: 'banner',
            type: 'image',
            transforms: false,
            ratios: ['16:9'],
            rules: [{ rule: 'crop', value: { required: true } }],
        });
        const index = (authors?.fields.length ?? 0) - 1;
        expect(lintDefinition(definition)).toEqual([
            {
                path: `resources.1.fields.${String(index)}.ratios`,
                message: 'A field without transforms has no editor to suggest ratios.',
            },
            {
                path: `resources.1.fields.${String(index)}.rules.0`,
                message: 'A field without transforms keeps no crop for the `crop` rule.',
            },
        ]);
    });

    it('checks the shortcuts of date fields and the search of selects', () => {
        const definition = createDefinition();
        const resource = definition.resources[0];
        if (resource === undefined) {
            throw new Error('Fixture has no resource.');
        }
        const count = resource.fields.length;
        resource.fields.push(
            {
                name: 'ends_on',
                type: 'date',
                settings: { shortcuts: ['today', { label: 'A year later', years: 1 }] },
            },
            { name: 'starts_on', type: 'date', settings: { shortcuts: ['soon'] } },
            { name: 'country', type: 'select', options: [], settings: { search: 'always' } },
        );
        const result = validateDefinition(definition);
        expect(result.success ? [] : result.issues.map((issue) => issue.path)).toEqual([
            `resources.0.fields.${String(count + 1)}.settings.shortcuts.0`,
            `resources.0.fields.${String(count + 2)}.settings.search`,
        ]);
    });
});
