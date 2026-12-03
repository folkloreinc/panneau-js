// One traversal of nested fields (decision 0122), with the steps and the paths of the server's:
// a localized field has a value per locale, a group has fields, a list has items with the fields
// of the list or of their block type. This module doesn't import zod.
import { getNestedShape } from './compound';
import { ADDRESS_PARTS } from './constants';
import type { BlockType, Field } from './schemas/field';
import { isRecord } from './values';

export interface TraversalOptions {
    /** The locales of the panel. */
    locales: readonly string[];
    /** The shared block types, for a definition whose `typeSet` isn't resolved into `types`. */
    blockTypeSets?: Readonly<Record<string, readonly BlockType[]>>;
}

/** A set of fields that a field can hold. */
export interface FieldSet {
    fields: readonly Field[];
    /** The value is a list of levels: paths have an index before the fields. */
    list: boolean;
    /** The id of the block type, in a list with types. */
    type?: string;
}

/** The fields of one group, or of one item of a list, with their values. */
export interface FieldLevel {
    fields: readonly Field[];
    values: Record<string, unknown>;
    /** The index of the level in a list. Null: the value is the level. */
    index: number | null;
    /** The block type of the item, when it is one of the types. */
    type?: string;
}

/** One value of a field: one locale of a localized field. */
export interface FieldNode {
    field: Field;
    value: unknown;
    /** `blocks.fr.2.image` */
    path: string;
    /** The locale of this value, or of the nearest localized field above. */
    locale: string | null;
    /** The level the field is in: its siblings. */
    level: FieldLevel;
}

export interface ValuesVisitor {
    /**
     * The locale rule. Writing visits the configured locales of a localized field, whether its
     * value has them or not. Reading, the default, visits the locales of the value.
     */
    writes?: boolean;
    /** Whether a group without a value is visited, as a level without values. */
    absent?: boolean;
    /** The fields of a level to visit. Default: all. */
    fieldsOf?(level: FieldLevel, parent: FieldNode | null): readonly Field[];
    /** A localized field, before its locales, with its whole value. False: don't go in. */
    localized?(node: FieldNode): boolean | undefined;
    /** One value, before its levels. False: don't go in. */
    enter?(node: FieldNode): boolean | undefined;
}

const LINK_PARTS = ['type', 'url', 'page', 'file', 'label', 'newTab'] as const;

/**
 * The parts of a leaf value that have their own paths (`venue.postalCode`, `cta.url`): those of
 * `address` and `link`. `null`: none.
 */
export function getFieldParts(field: Pick<Field, 'type'>): readonly string[] | null {
    if (field.type === 'address') {
        return ADDRESS_PARTS;
    }
    return field.type === 'link' ? LINK_PARTS : null;
}

/**
 * Every set of fields a field can hold, whatever its value: the `fields` of a group, those of
 * each item of a list, or those of each of its block types. `types` win over `fields`.
 */
export function getFieldSets(field: Field, options: TraversalOptions): FieldSet[] {
    const shape = getNestedShape(field);
    if (shape === null) {
        return [];
    }
    const types =
        shape === 'repeater'
            ? (field.types ??
              (field.typeSet !== undefined ? options.blockTypeSets?.[field.typeSet] : undefined))
            : undefined;
    return types !== undefined
        ? types.map((type) => ({ fields: type.fields, list: true, type: type.id }))
        : [{ fields: field.fields ?? [], list: shape === 'repeater' }];
}

/**
 * The levels of one value (one locale of a localized field): the value of a group is one level,
 * each item of a list is one, with the fields of its type. An item whose `type` isn't one of the
 * types has no fields.
 */
export function getFieldLevels(
    field: Field,
    value: unknown,
    options: TraversalOptions,
): FieldLevel[] {
    const shape = getNestedShape(field);
    const sets = getFieldSets(field, options);
    const [only] = sets;
    if (shape === 'group') {
        return isRecord(value) ? [{ fields: only?.fields ?? [], values: value, index: null }] : [];
    }
    if (shape === null || !Array.isArray(value)) {
        return [];
    }
    return value.flatMap((item: unknown, index): FieldLevel[] => {
        if (!isRecord(item)) {
            return [];
        }
        if (only !== undefined && only.type === undefined) {
            return [{ fields: only.fields, values: item, index }];
        }
        const set = sets.find((candidate) => candidate.type === item.type);
        return [
            set?.type !== undefined
                ? { fields: set.fields, values: item, index, type: set.type }
                : { fields: [], values: item, index },
        ];
    });
}

/**
 * The locale rule: the values of a localized field with their locales, or the value alone with a
 * `null` locale.
 *
 * - `write`: the configured locales, whether the value has them or not; without configured
 *   locales, the keys of the value.
 * - `read`: every key of an object that is empty or has a configured locale among its keys. Any
 *   other value (a scalar, a list, an object with none of the locales) once, without a locale: a
 *   value stored before the field was localized stays readable.
 */
export function getLocaleValues(
    field: Pick<Field, 'localized'>,
    value: unknown,
    options: TraversalOptions,
    mode: 'read' | 'write',
): { locale: string | null; value: unknown }[] {
    if (field.localized !== true) {
        return [{ locale: null, value }];
    }
    const keys = isRecord(value) ? Object.keys(value) : [];
    const configured = options.locales;
    if (mode === 'read') {
        const keyed =
            isRecord(value) &&
            (keys.length === 0 ||
                configured.length === 0 ||
                keys.some((key) => configured.includes(key)));
        if (!keyed) {
            return [{ locale: null, value }];
        }
    }
    const locales = mode === 'write' && configured.length > 0 ? configured : keys;
    return locales.map((locale) => ({
        locale,
        value: isRecord(value) ? value[locale] : undefined,
    }));
}

function walkLevel(
    level: FieldLevel,
    parent: FieldNode | null,
    prefix: string,
    visitor: ValuesVisitor,
    options: TraversalOptions,
): void {
    const fields = visitor.fieldsOf?.(level, parent) ?? level.fields;
    fields.forEach((field) => {
        const path = `${prefix}${field.name}`;
        const value = level.values[field.name];
        const above = parent?.locale ?? null;
        if (
            field.localized === true &&
            visitor.localized?.({ field, value, path, locale: above, level }) === false
        ) {
            return;
        }
        const mode = visitor.writes === true ? 'write' : 'read';
        getLocaleValues(field, value, options, mode).forEach((own) => {
            const node: FieldNode = {
                field,
                value: own.value,
                path: own.locale === null ? path : `${path}.${own.locale}`,
                locale: own.locale ?? above,
                level,
            };
            if (visitor.enter?.(node) === false) {
                return;
            }
            const levels = getFieldLevels(field, node.value, options);
            if (visitor.absent === true && levels.length === 0) {
                const [set] = getFieldSets(field, options);
                if (set?.list === false) {
                    levels.push({ fields: set.fields, values: {}, index: null });
                }
            }
            levels.forEach((nested) => {
                const index = nested.index === null ? '' : `${String(nested.index)}.`;
                walkLevel(nested, node, `${node.path}.${index}`, visitor, options);
            });
        });
    });
}

/**
 * Visits each value of each field, depth first: a localized field once per locale, then the
 * levels of a field that holds fields. `prefix` is the path of the values, with its dot.
 */
export function walkValues(
    fields: readonly Field[],
    values: Record<string, unknown>,
    visitor: ValuesVisitor,
    options: TraversalOptions,
    prefix = '',
): void {
    walkLevel({ fields, values, index: null }, null, prefix, visitor, options);
}

function walkSet(
    fields: readonly Field[],
    visit: (field: Field, path: string) => void,
    options: TraversalOptions,
    prefix: string,
    above: readonly (readonly Field[])[],
): void {
    // A set of block types whose blocks hold the set itself is walked once
    if (above.includes(fields)) {
        return;
    }
    fields.forEach((field) => {
        const path = `${prefix}${field.name}`;
        visit(field, path);
        getFieldSets(field, options).forEach((set) => {
            const locale = field.localized === true ? '.*' : '';
            const index = set.list ? '.*' : '';
            walkSet(set.fields, visit, options, `${path}${locale}${index}.`, [...above, fields]);
        });
    });
}

/**
 * Visits every field of the tree without values, with `*` for a locale or an index in its path
 * (`blocks.*.*.image`). A field that several block types have is visited once per type.
 */
export function walkFields(
    fields: readonly Field[],
    visit: (field: Field, path: string) => void,
    options: TraversalOptions,
    prefix = '',
): void {
    walkSet(fields, visit, options, prefix, []);
}

/** A step of a path: one per segment. */
export type PathStep =
    | { kind: 'field'; name: string; field: Field }
    | { kind: 'locale'; locale: string }
    | { kind: 'index'; index: number | '*'; type?: string }
    | { kind: 'part'; key: string };

/** The steps below a field, through the first of its sets that the rest of the path fits. */
function stepsBelow(
    field: Field,
    segments: readonly string[],
    options: TraversalOptions,
    value: unknown,
): PathStep[] | null {
    const [next, ...rest] = segments;
    if (next === undefined) {
        return [];
    }
    if (field.localized === true) {
        const below = stepsBelow(
            { ...field, localized: false },
            rest,
            options,
            isRecord(value) ? value[next] : undefined,
        );
        return below !== null ? [{ kind: 'locale', locale: next }, ...below] : null;
    }
    if (getFieldParts(field)?.includes(next) === true) {
        return segments.map((key) => ({ kind: 'part', key }));
    }
    const sets = getFieldSets(field, options);
    if (sets[0]?.list !== true) {
        const values = isRecord(value) ? value : undefined;
        return sets[0] !== undefined ? stepsOf(sets[0].fields, segments, options, values) : null;
    }
    if (!/^(\d+|\*)$/.test(next)) {
        return null;
    }
    const index = next === '*' ? next : Number(next);
    const item: unknown = Array.isArray(value) && index !== '*' ? value[index] : undefined;
    // With its value, a block gives the fields of its type; without, a field found in any type
    const [level] = isRecord(item) ? getFieldLevels(field, [item], options) : [];
    const candidates =
        level !== undefined
            ? [{ fields: level.fields, type: level.type }]
            : sets.map((set) => ({ fields: set.fields, type: undefined }));
    for (const { fields, type } of candidates) {
        const below = stepsOf(fields, rest, options, level?.values);
        if (below !== null) {
            return [{ kind: 'index', index, ...(type !== undefined ? { type } : {}) }, ...below];
        }
    }
    return rest.length === 0 ? [{ kind: 'index', index }] : null;
}

function stepsOf(
    fields: readonly Field[],
    segments: readonly string[],
    options: TraversalOptions,
    values: Record<string, unknown> | undefined,
): PathStep[] | null {
    const [name, ...rest] = segments;
    if (name === undefined) {
        return [];
    }
    for (const field of fields.filter((candidate) => candidate.name === name)) {
        const below = stepsBelow(field, rest, options, values?.[name]);
        if (below !== null) {
            return [{ kind: 'field', name, field }, ...below];
        }
    }
    return null;
}

/**
 * The steps from the fields to a path, one per segment (`blocks.fr.2.image`: the field `blocks`,
 * the locale `fr`, the index 2, the field `image`), or `null` when the path names no field. With
 * the values, a block gives the fields of its type; without them, or with `*` for its index, the
 * field is searched in every type, and the first that the rest of the path fits is kept. The
 * segments below an `address` or a `link` are its parts (see `getFieldParts()`).
 */
export function getPathSteps(
    fields: readonly Field[],
    path: string,
    options: TraversalOptions,
    values?: Record<string, unknown>,
): PathStep[] | null {
    return stepsOf(fields, path.split('.'), options, values);
}
