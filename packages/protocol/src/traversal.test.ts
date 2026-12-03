import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import type { Field } from './schemas/field';
import {
    type FieldNode,
    type PathStep,
    type TraversalOptions,
    getFieldLevels,
    getFieldParts,
    getFieldSets,
    getLocaleValues,
    getPathSteps,
    walkFields,
    walkValues,
} from './traversal';

interface Visit {
    path: string;
    field: string;
    locale: string | null;
    type?: string;
}

interface Case {
    name: string;
    fields: Field[];
    values: Record<string, unknown>;
    read: Visit[];
    write: Visit[];
    fields_paths: string[];
    steps: { path: string; values?: false; steps: unknown[] | null }[];
}

/** A step as the fixture writes it: its kind and its key. */
function toKey(step: PathStep): unknown {
    switch (step.kind) {
        case 'field':
            return { kind: step.kind, key: step.name };
        case 'locale':
            return { kind: step.kind, key: step.locale };
        case 'index':
            return {
                kind: step.kind,
                key: step.index,
                ...(step.type !== undefined ? { type: step.type } : {}),
            };
        case 'part':
            return { kind: step.kind, key: step.key };
    }
}

// The fixture shared with laravel-panneau, which runs it against its own traversal
const fixture = JSON.parse(
    readFileSync(resolve(import.meta.dirname, '../schema/traversal.json'), 'utf8'),
) as { locales: string[]; cases: Case[] };
const options: TraversalOptions = { locales: fixture.locales };

function visits(fields: Field[], values: Record<string, unknown>, writes: boolean): Visit[] {
    const visited: Visit[] = [];
    walkValues(
        fields,
        values,
        {
            writes,
            enter: (node) => {
                visited.push({
                    path: node.path,
                    field: node.field.name,
                    locale: node.locale,
                    ...(node.level.type !== undefined ? { type: node.level.type } : {}),
                });
            },
        },
        options,
    );
    return visited;
}

describe.each(fixture.cases)('traversal.json: $name', ({ fields, values, ...expected }) => {
    it('visits the values that are read', () => {
        expect(visits(fields, values, false)).toEqual(expected.read);
    });

    it('visits the values that are written', () => {
        expect(visits(fields, values, true)).toEqual(expected.write);
    });

    it('visits the fields without values', () => {
        const paths: string[] = [];
        walkFields(fields, (_field, path) => paths.push(path), options);
        expect(paths).toEqual(expected.fields_paths);
    });

    it.each(expected.steps)('finds the steps to $path', (lookup) => {
        const steps = getPathSteps(
            fields,
            lookup.path,
            options,
            lookup.values === false ? undefined : values,
        );
        expect(steps?.map(toKey) ?? null).toEqual(lookup.steps);
    });
});

const quote = { id: 'quote', label: 'Quote', fields: [{ name: 'text', type: 'text' }] };
const shared: Field = { name: 'blocks', type: 'repeater', typeSet: 'content' };

describe('getFieldSets', () => {
    it('gives the fields of a group, of a list and of each block type', () => {
        const fields: Field[] = [{ name: 'title', type: 'text' }];
        expect(getFieldSets({ name: 'seo', type: 'group', fields }, options)).toEqual([
            { fields, list: false },
        ]);
        expect(getFieldSets({ name: 'rows', type: 'repeater', fields }, options)).toEqual([
            { fields, list: true },
        ]);
        // `types` win over `fields`
        expect(
            getFieldSets({ name: 'blocks', type: 'repeater', fields, types: [quote] }, options),
        ).toEqual([{ fields: quote.fields, list: true, type: 'quote' }]);
        expect(getFieldSets({ name: 'title', type: 'text' }, options)).toEqual([]);
    });

    it('reads a compound field as a group, or as a list with `multiple`', () => {
        const fields: Field[] = [{ name: 'name', type: 'text' }];
        expect(getFieldSets({ name: 'credit', type: 'credit', fields }, options)).toEqual([
            { fields, list: false },
        ]);
        expect(
            getFieldSets({ name: 'credits', type: 'credit', fields, multiple: true }, options),
        ).toEqual([{ fields, list: true }]);
    });

    it("finds the types of a `typeSet` that the definition didn't resolve", () => {
        expect(getFieldSets(shared, options)).toEqual([{ fields: [], list: true }]);
        expect(getFieldSets(shared, { ...options, blockTypeSets: { content: [quote] } })).toEqual([
            { fields: quote.fields, list: true, type: 'quote' },
        ]);
    });
});

describe('getFieldLevels', () => {
    it("gives a block the fields of its type, and none to a type it doesn't know", () => {
        const blocks: Field = { name: 'blocks', type: 'repeater', types: [quote] };
        const value = [{ type: 'quote', text: 'One' }, 'two', { type: 'gone' }];
        expect(getFieldLevels(blocks, value, options)).toEqual([
            { fields: quote.fields, values: value[0], index: 0, type: 'quote' },
            { fields: [], values: value[2], index: 2 },
        ]);
    });

    it('has no level for a value of another shape', () => {
        const group: Field = { name: 'seo', type: 'group', fields: [] };
        expect(getFieldLevels(group, null, options)).toEqual([]);
        expect(getFieldLevels(group, [], options)).toEqual([]);
        expect(getFieldLevels({ name: 'rows', type: 'repeater' }, {}, options)).toEqual([]);
        expect(getFieldLevels({ name: 'title', type: 'text' }, {}, options)).toEqual([]);
    });
});

describe('getLocaleValues', () => {
    const title = { localized: true };

    it("gives the value alone when the field isn't localized", () => {
        const value = { fr: 'Un' };
        expect(getLocaleValues({}, value, options, 'read')).toEqual([{ locale: null, value }]);
    });

    it('uses the keys of the value without configured locales', () => {
        const none = { locales: [] };
        const value = { de: 'Eins' };
        const keyed = [{ locale: 'de', value: 'Eins' }];
        expect(getLocaleValues(title, value, none, 'write')).toEqual(keyed);
        expect(getLocaleValues(title, value, none, 'read')).toEqual(keyed);
        expect(getLocaleValues(title, 'Eins', none, 'write')).toEqual([]);
    });

    it('reads an object with none of the locales as one value', () => {
        const value = { id: '3' };
        expect(getLocaleValues(title, value, options, 'read')).toEqual([{ locale: null, value }]);
        expect(getLocaleValues(title, {}, options, 'read')).toEqual([]);
    });
});

describe('walkValues', () => {
    const fields: Field[] = [
        { name: 'title', type: 'text', localized: true },
        { name: 'seo', type: 'group', fields: [{ name: 'slug', type: 'text' }] },
    ];
    const values = { title: { fr: 'Un' }, seo: { slug: 'un' } };
    const paths = (visitor: Parameters<typeof walkValues>[2], prefix?: string) => {
        const visited: string[] = [];
        walkValues(
            fields,
            values,
            {
                ...visitor,
                enter: (node) => {
                    visited.push(node.path);
                    return visitor.enter?.(node);
                },
            },
            options,
            prefix,
        );
        return visited;
    };

    it("doesn't go into a value that `enter` refuses", () => {
        expect(paths({ enter: () => false })).toEqual(['title.fr', 'seo']);
    });

    it('gives a localized field with its whole value first, and skips the one refused', () => {
        const seen: FieldNode[] = [];
        expect(
            paths({
                localized: (node) => {
                    seen.push(node);
                    return false;
                },
            }),
        ).toEqual(['seo', 'seo.slug']);
        expect(seen.map((node) => [node.path, node.value, node.locale])).toEqual([
            ['title', values.title, null],
        ]);
    });

    it('visits the fields that `fieldsOf` keeps, with the level and the value above', () => {
        const levels: unknown[] = [];
        expect(
            paths({
                fieldsOf: (level, parent) => {
                    levels.push([level.values, parent?.path ?? null]);
                    return level.fields.filter((field) => field.name !== 'title');
                },
            }),
        ).toEqual(['seo', 'seo.slug']);
        expect(levels).toEqual([
            [values, null],
            [values.seo, 'seo'],
        ]);
    });

    it('visits a group without a value when asked to', () => {
        const visited: string[] = [];
        const enter = (node: FieldNode): undefined => {
            visited.push(node.path);
        };
        walkValues(fields, {}, { enter }, options);
        expect(visited).toEqual(['title', 'seo']);
        walkValues(fields, {}, { enter, absent: true }, options);
        expect(visited).toEqual(['title', 'seo', 'title', 'seo', 'seo.slug']);
    });

    it('starts the paths at a prefix', () => {
        expect(paths({}, 'blocks.0.')).toEqual([
            'blocks.0.title.fr',
            'blocks.0.seo',
            'blocks.0.seo.slug',
        ]);
    });
});

describe('walkFields', () => {
    it('walks a set of block types that holds itself once', () => {
        const nested = { id: 'columns', label: 'Columns', fields: [shared] };
        const paths: string[] = [];
        walkFields([shared], (_field, path) => paths.push(path), {
            ...options,
            blockTypeSets: { content: [quote, nested] },
        });
        expect(paths).toEqual([
            'blocks',
            'blocks.*.text',
            'blocks.*.blocks',
            'blocks.*.blocks.*.text',
        ]);
    });
});

describe('getFieldParts', () => {
    it('gives the parts of an address and of a link', () => {
        expect(getFieldParts({ type: 'address' })).toContain('postalCode');
        expect(getFieldParts({ type: 'link' })).toContain('url');
        expect(getFieldParts({ type: 'group' })).toBeNull();
    });
});

describe('getPathSteps', () => {
    const keys = (fields: Field[], path: string, values?: Record<string, unknown>) =>
        getPathSteps(fields, path, options, values)?.map((step) =>
            step.kind === 'field' ? step.field.type : toKey(step),
        ) ?? null;
    const blocks: Field[] = [
        {
            name: 'blocks',
            type: 'repeater',
            types: [
                { id: 'quote', label: 'Quote', fields: [{ name: 'body', type: 'text' }] },
                {
                    id: 'text',
                    label: 'Text',
                    fields: [{ name: 'body', type: 'richtext', localized: true }],
                },
            ],
        },
    ];

    it('follows localized values, groups and the items of compound fields', () => {
        const fields: Field[] = [
            { name: 'title', type: 'text', localized: true },
            { name: 'seo', type: 'group', fields: [{ name: 'title', type: 'text' }] },
            {
                name: 'credits',
                type: 'credits',
                multiple: true,
                fields: [{ name: 'name', type: 'text' }],
            },
        ];
        expect(keys(fields, 'title.fr')).toEqual(['text', { kind: 'locale', key: 'fr' }]);
        expect(keys(fields, 'seo.title')).toEqual(['group', 'text']);
        expect(keys(fields, 'credits.1.name')).toEqual([
            'credits',
            { kind: 'index', key: 1 },
            'text',
        ]);
        expect(keys(fields, 'credits.1')).toEqual(['credits', { kind: 'index', key: 1 }]);
        expect(keys(fields, 'credits.name')).toBeNull();
        expect(keys(fields, 'title.fr.more')).toBeNull();
        expect(keys(fields, 'nope')).toBeNull();
    });

    it('without values, follows the field of the block type that the rest of the path fits', () => {
        expect(keys(blocks, 'blocks.2.body.fr')).toEqual([
            'repeater',
            { kind: 'index', key: 2 },
            'richtext',
            { kind: 'locale', key: 'fr' },
        ]);
        expect(keys(blocks, 'blocks.0.body')).toEqual([
            'repeater',
            { kind: 'index', key: 0 },
            'text',
        ]);
    });

    it('with values, follows the field of the type of the block, when two types share a name', () => {
        const values = { blocks: [{ type: 'text' }, { type: 'quote' }, { type: 'gone' }] };
        expect(keys(blocks, 'blocks.0.body', values)).toEqual([
            'repeater',
            { kind: 'index', key: 0, type: 'text' },
            'richtext',
        ]);
        expect(keys(blocks, 'blocks.1.body', values)).toEqual([
            'repeater',
            { kind: 'index', key: 1, type: 'quote' },
            'text',
        ]);
        expect(keys(blocks, 'blocks.1.body.fr', values)).toBeNull();
        // A block of a type that isn't one of the types has no fields
        expect(keys(blocks, 'blocks.2.body', values)).toBeNull();
        expect(keys(blocks, 'blocks.2', values)).toEqual(['repeater', { kind: 'index', key: 2 }]);
    });

    it('gives the parts of an address and of a link, below their locale', () => {
        const fields: Field[] = [
            { name: 'venue', type: 'address' },
            { name: 'cta', type: 'link', localized: true },
        ];
        expect(keys(fields, 'venue.postalCode')).toEqual([
            'address',
            { kind: 'part', key: 'postalCode' },
        ]);
        expect(keys(fields, 'cta.fr.label.en')).toEqual([
            'link',
            { kind: 'locale', key: 'fr' },
            { kind: 'part', key: 'label' },
            { kind: 'part', key: 'en' },
        ]);
        expect(keys(fields, 'venue.nope')).toBeNull();
    });
});
