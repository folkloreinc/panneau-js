import type { Field } from '@panneau/protocol';
import { getNestedShape } from '@panneau/protocol/runtime';

/** A step from a field to the value at a path: the field, and a locale or an item index. */
export interface PathStep {
    field: Field;
    locale?: string;
    index?: number;
}

function nested(field: Field): Field[] {
    return [...(field.fields ?? []), ...(field.types ?? []).flatMap((type) => type.fields)];
}

/** The steps from `start`, through the first of the candidates the rest of the path fits. */
function walk(
    candidates: readonly Field[],
    segments: readonly string[],
    start: number,
): PathStep[] | null {
    if (start >= segments.length) {
        return [];
    }
    // Block types can each have a field of the same name
    for (const field of candidates.filter((candidate) => candidate.name === segments[start])) {
        const step: PathStep = { field };
        let index = start;
        const next = segments[index + 1];
        if (field.localized === true && next !== undefined) {
            step.locale = next;
            index += 1;
        }
        if (
            getNestedShape(field) === 'repeater' &&
            next !== undefined &&
            /^\d+$/.test(segments[index + 1] ?? '')
        ) {
            step.index = Number(segments[index + 1]);
            index += 1;
        }
        const rest = walk(nested(field), segments, index + 1);
        if (rest !== null) {
            return [step, ...rest];
        }
    }
    return null;
}

/**
 * The fields that a dot path goes through (`blocks.2.body.fr`: `blocks`, item 3, `body` in
 * French). Typed blocks are searched in all their types: when several types have a field of the
 * same name, the first one that the rest of the path fits. Returns `[]` for an unknown path.
 */
export function getPathSteps(fields: readonly Field[], path: string): PathStep[] {
    return walk(fields, path.split('.'), 0) ?? [];
}

/** The field a path ends on, if the path is known. */
export function getFieldAtPath(fields: readonly Field[], path: string): Field | undefined {
    return getPathSteps(fields, path).at(-1)?.field;
}
