import type { Field } from '@panneau/protocol';
import { getFieldLabel, getPathSteps } from '@panneau/protocol/runtime';

/**
 * A readable name for the value at a path, from the labels of its fields: `Blocks › 3 › Body`,
 * `Title (fr)`. Unknown paths are returned as is.
 */
export function describePath(fields: readonly Field[], path: string): string {
    const steps = getPathSteps(fields, path, { locales: [] });
    // The parts of an address or of a link have no label
    if (steps === null || steps.some((step) => step.kind === 'part')) {
        return path;
    }
    return steps
        .reduce<string[]>((names, step) => {
            if (step.kind === 'field') {
                return [...names, getFieldLabel(step.field)];
            }
            const suffix =
                step.kind === 'locale'
                    ? ` (${step.locale})`
                    : step.kind === 'index' && step.index !== '*'
                      ? ` › ${String(step.index + 1)}`
                      : '';
            return [...names.slice(0, -1), `${names.at(-1) ?? ''}${suffix}`];
        }, [])
        .join(' › ');
}
