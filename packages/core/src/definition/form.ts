import type { Condition, Field, LayoutNode, Resource, Rule } from '@panneau/protocol';
import { getTypeFields } from '@panneau/protocol/runtime';

import { canUpdateField, canViewField } from './abilities';

/** Whether a form creates an item or updates one. */
export type FormMode = 'create' | 'update';

/** A form ready to render: its fields and a layout that references every one of them. */
export interface ResolvedForm {
    /** The fields of the form, in definition order. */
    fields: Field[];
    /** The fields, by name. */
    fieldsByName: ReadonlyMap<string, Field>;
    /**
     * The layout tree. Field nodes that name an unknown field, or a field left out of the form,
     * are removed, and fields that no node references are appended at the end, as `field` nodes.
     */
    layout: LayoutNode[];
}

export interface ResolveFormOptions {
    /**
     * `create` removes `updateOnly` fields; `update` makes `createOnly` fields read-only. Rules
     * limited to a mode (`{ "rule": "required", "mode": "create" }`) are kept, without their
     * `mode`, in that mode only, in nested fields too. Without a mode, every field is kept as is.
     */
    mode?: FormMode;
    /**
     * The type of the item, among the resource's `types` (decision 0077): its fields come after
     * those of the resource. The layout's nodes that name the fields of other types are removed.
     */
    type?: string | undefined;
}

function referencedNames(nodes: readonly LayoutNode[], names = new Set<string>()): Set<string> {
    nodes.forEach((node) => {
        if (node.type === 'field' && node.name !== undefined) {
            names.add(node.name);
        }
        referencedNames(node.children ?? [], names);
    });
    return names;
}

function pruneLayout(
    nodes: readonly LayoutNode[],
    fields: ReadonlyMap<string, Field>,
): LayoutNode[] {
    return nodes.flatMap((node) => {
        if (node.type === 'field' && (node.name === undefined || !fields.has(node.name))) {
            return [];
        }
        if (node.children === undefined) {
            return [node];
        }
        return [{ ...node, children: pruneLayout(node.children, fields) }];
    });
}

/**
 * The conditions of the nodes around each field of a layout, from the root, the field's own node
 * included: one list for each place of the field.
 */
function nodeConditions(
    nodes: readonly LayoutNode[],
    around: readonly Condition[] = [],
    places = new Map<string, Condition[][]>(),
): Map<string, Condition[][]> {
    nodes.forEach((node) => {
        const conditions =
            node.visibleWhen !== undefined ? [...around, node.visibleWhen] : [...around];
        if (node.type === 'field' && node.name !== undefined) {
            places.set(node.name, [...(places.get(node.name) ?? []), conditions]);
        }
        nodeConditions(node.children ?? [], conditions, places);
    });
    return places;
}

function allOf(conditions: readonly Condition[]): Condition {
    return conditions.length === 1 && conditions[0] !== undefined
        ? conditions[0]
        : { all: [...conditions] };
}

/**
 * A field with the conditions of the layout nodes that hold it (decision 0098): hidden in a node
 * that is hidden, as if it had the condition itself, so that forms neither show nor validate it.
 * A field in several places shows when one of them does.
 */
function withNodeConditions(
    field: Field,
    places: ReadonlyMap<string, readonly Condition[][]>,
): Field {
    const placed = places.get(field.name);
    if (placed === undefined || placed.some((conditions) => conditions.length === 0)) {
        return field;
    }
    const ofNodes = placed.length === 1 ? allOf(placed[0] ?? []) : { any: placed.map(allOf) };
    return {
        ...field,
        visibleWhen:
            field.visibleWhen !== undefined ? { all: [ofNodes, field.visibleWhen] } : ofNodes,
    };
}

/** The rules that apply in the mode, without their `mode`. */
function resolveRules(rules: readonly Rule[], mode: FormMode): Rule[] {
    return rules.flatMap((rule) => {
        if (rule.mode === undefined) {
            return [rule];
        }
        if (rule.mode !== mode) {
            return [];
        }
        const { mode: _mode, ...resolved } = rule;
        return [resolved as Rule];
    });
}

/** A field with the rules of the mode, and those of its nested fields and block types. */
function resolveFieldRules(field: Field, mode: FormMode): Field {
    const resolved: Field = { ...field };
    if (field.rules !== undefined) {
        resolved.rules = resolveRules(field.rules, mode);
    }
    if (field.fields !== undefined) {
        resolved.fields = field.fields.map((nested) => resolveFieldRules(nested, mode));
    }
    if (field.types !== undefined) {
        resolved.types = field.types.map((type) => ({
            ...type,
            fields: type.fields.map((nested) => resolveFieldRules(nested, mode)),
        }));
    }
    return resolved;
}

/**
 * The field that the button of a `publication` panel sets, which the panel doesn't need to show
 * (decision 0075): `published` when the form has it, or else the status when one of its options is
 * the published status (the `published`, `status` and `publishedStatus` props of the panel).
 * Without either, the panel has no button and leaves nothing out. A panel that doesn't list the
 * field has no checkbox next to its button: it isn't appended to the layout. It stays a field of
 * the form, and its value is submitted.
 */
function publicationNames(
    layout: readonly LayoutNode[],
    fieldsByName: ReadonlyMap<string, Field>,
): Set<string> {
    const names = new Set<string>();
    for (const node of layout) {
        if (node.type === 'sidebar' && node.panel === 'publication') {
            const { published, status, publishedStatus } = node.props ?? {};
            const flag = typeof published === 'string' ? published : 'published';
            const statusName = typeof status === 'string' ? status : 'status';
            const statusValue = typeof publishedStatus === 'string' ? publishedStatus : 'published';
            if (fieldsByName.has(flag)) {
                names.add(flag);
            } else if (
                fieldsByName
                    .get(statusName)
                    ?.options?.some((option) => String(option.value) === statusValue) === true
            ) {
                names.add(statusName);
            }
        }
    }
    return names;
}

/**
 * Resolves fields and a layout into a form. Fields the current user can't see
 * (`abilities.view: false`) are left out, and those they can't edit (`abilities.update: false`)
 * are read-only (decision 0046). Fields that only items give (`notInForm`) are left out too, even
 * when the layout names them (decision 0071). A field inside layout nodes with `visibleWhen` gets
 * their conditions in its own (decision 0098): forms hide it and don't validate it when one of
 * them is false. Fields that no node references are appended, except the one that the button of
 * a `publication` panel sets. The definition itself doesn't change.
 */
export function resolveFields(
    fields: readonly Field[],
    layout: readonly LayoutNode[] = [],
    { mode }: Pick<ResolveFormOptions, 'mode'> = {},
): ResolvedForm {
    const resolved = fields.flatMap((declared): Field[] => {
        if (!canViewField(declared) || declared.notInForm === true) {
            return [];
        }
        const field = canUpdateField(declared) ? declared : { ...declared, readOnly: true };
        if (mode === undefined) {
            return [field];
        }
        if (mode === 'create' && field.updateOnly === true) {
            return [];
        }
        const withRules = resolveFieldRules(field, mode);
        if (mode === 'update' && field.createOnly === true) {
            return [{ ...withRules, readOnly: true }];
        }
        return [withRules];
    });
    const pruned = pruneLayout(layout, new Map(resolved.map((field) => [field.name, field])));
    const places = nodeConditions(pruned);
    const placed = resolved.map((field) => withNodeConditions(field, places));
    const fieldsByName = new Map(placed.map((field) => [field.name, field]));
    const referenced = referencedNames(pruned);
    const published = publicationNames(pruned, fieldsByName);
    const appended: LayoutNode[] = placed
        .filter((field) => !referenced.has(field.name) && !published.has(field.name))
        .map((field) => ({ type: 'field', name: field.name }));
    return { fields: placed, fieldsByName, layout: [...pruned, ...appended] };
}

/** Resolves the form of a resource: its fields (plus those of the item's type) and its layout. */
export function resolveForm(resource: Resource, options: ResolveFormOptions = {}): ResolvedForm {
    return resolveFields(
        getTypeFields(resource, options.type),
        resource.form?.layout ?? [],
        options,
    );
}

/** The field names a layout references, in order. */
export function getLayoutFieldNames(layout: readonly LayoutNode[]): string[] {
    return [...referencedNames(layout)];
}
