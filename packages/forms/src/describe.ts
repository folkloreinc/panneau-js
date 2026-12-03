import type { Field } from '@panneau/protocol';
import { getFieldLabel, getPathSteps, humanizeKey } from '@panneau/protocol/runtime';

export interface DescribePathOptions {
    /** The values of the form: a block is then named by the fields of its own type. */
    values?: Record<string, unknown>;
    /** The label of a part of an address or of a link. Defaults to its key, made readable. */
    partLabel?: (field: Field, part: string) => string | undefined;
}

/**
 * A readable name for the value at a path, from the labels of its fields: `Blocks › 3 › Body`,
 * `Title (fr)`, `Venue › Postal code`. Unknown paths are returned as is.
 */
export function describePath(
    fields: readonly Field[],
    path: string,
    { values, partLabel }: DescribePathOptions = {},
): string {
    const steps = getPathSteps(fields, path, { locales: [] }, values);
    if (steps === null) {
        return path;
    }
    let owner: Field | undefined;
    return steps
        .reduce<string[]>((names, step, index) => {
            if (step.kind === 'field') {
                owner = step.field;
                return [...names, getFieldLabel(step.field)];
            }
            // The part of an address or of a link, then what is inside it: `Link › Label (fr)`
            if (step.kind === 'part' && owner !== undefined && steps[index - 1]?.kind !== 'part') {
                return [...names, partLabel?.(owner, step.key) ?? humanizeKey(step.key)];
            }
            const suffix =
                step.kind === 'index'
                    ? step.index === '*'
                        ? ''
                        : ` › ${String(step.index + 1)}`
                    : ` (${step.kind === 'locale' ? step.locale : step.key})`;
            return [...names.slice(0, -1), `${names.at(-1) ?? ''}${suffix}`];
        }, [])
        .join(' › ');
}
