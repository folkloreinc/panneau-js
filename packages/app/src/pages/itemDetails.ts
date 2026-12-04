import type { ItemDetailsColumn } from '@panneau/lists';
import type { Field } from '@panneau/protocol';
import { getFieldLabel } from '@panneau/protocol/runtime';

/**
 * The value of a field in the details: a group with the values of its fields, under its label.
 * Repeaters hold lists of fields, which only the form shows. A compound field (decision 0065) is
 * one value, shown by its display.
 */
export function toDetailsColumns(fields: readonly Field[]): ItemDetailsColumn[] {
    return fields
        .filter((field) => field.type !== 'repeater')
        .map((field) => ({
            id: field.name,
            field,
            label: getFieldLabel(field),
            display: field.display ?? field.type,
            ...(field.type === 'group' ? { columns: toDetailsColumns(field.fields ?? []) } : {}),
        }));
}
