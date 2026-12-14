import { useEffect } from 'react';

import { useFieldsContext } from '@panneau/fields';
import { DateField } from '@panneau/fields/date';
import { RelationField, useRelationReferences } from '@panneau/fields/relation';
import type { FilterValue } from '@panneau/protocol';
import { isFilterRange } from '@panneau/protocol/runtime';
import { Fieldset, type OptionValue, Select, Switch, TextInput, usePanneauIntl } from '@panneau/ui';

import { messages } from '../messages';
import type { FilterControlProps, FilterEntry } from '../types';
import { useDraft } from '../useDraft';
import styles from './Filters.module.css';
import { isToggleOn } from './format';

function asStrings(value: unknown): string[] {
    if (isFilterRange(value)) {
        return [];
    }
    if (Array.isArray(value)) {
        return value.map(String);
    }
    return value === undefined || value === null || value === '' ? [] : [String(value)];
}

/** A text filter: the list changes once the user stops typing. */
export function TextFilter({ label, value, onChange }: FilterControlProps) {
    const current = typeof value === 'string' || typeof value === 'number' ? String(value) : '';
    const { draft, setDraft, flush } = useDraft(current, (next) =>
        onChange(next !== '' ? next : undefined),
    );
    return (
        <TextInput
            label={label}
            value={draft}
            onChange={setDraft}
            onKeyDown={(event) => {
                if (event.key === 'Enter') {
                    flush();
                }
            }}
            onBlur={flush}
            className={styles.control}
        />
    );
}

/** A choice among the options, or several with `multiple`. */
export function SelectFilter({
    filter,
    label,
    options,
    value,
    onChange,
    onClear,
    clearLabel,
    inline = false,
}: FilterControlProps) {
    const intl = usePanneauIntl();
    const selected = asStrings(value);
    // Values from the URL are strings: match them to the options' values.
    const toOptions = (values: readonly string[]): OptionValue[] =>
        options
            .filter((option) => values.includes(String(option.value)))
            .map((option) => option.value);
    const placeholder = intl.formatMessage(messages.any);
    if (filter.multiple === true) {
        return (
            <Select
                multiple
                label={label}
                options={options}
                placeholder={placeholder}
                value={toOptions(selected)}
                onChange={(next) => onChange(next.length > 0 ? next : undefined)}
                onClear={onClear}
                clearLabel={clearLabel}
                labelInside={inline}
                className={styles.control}
            />
        );
    }
    return (
        <Select
            label={label}
            options={options}
            placeholder={placeholder}
            value={toOptions(selected)[0] ?? null}
            onChange={(next) => onChange(next ?? undefined)}
            onClear={onClear}
            clearLabel={clearLabel}
            labelInside={inline}
            className={styles.control}
        />
    );
}

/** On or off: on filters with `true`, off removes the filter. `1`, `on` and `yes` read as on. */
export function ToggleFilter({ label, value, onChange }: FilterControlProps) {
    return (
        <Switch
            isSelected={isToggleOn(value)}
            onChange={(checked) => onChange(checked ? true : undefined)}
            className={styles.toggle}
        >
            {label}
        </Switch>
    );
}

/** A day (`2026-10-15`). */
export function DateFilter({ label, value, onChange }: FilterControlProps) {
    return (
        <DateField
            label={label}
            value={typeof value === 'string' && value !== '' ? value : null}
            onChange={(next) => onChange(next ?? undefined)}
            className={styles.control}
        />
    );
}

/**
 * A range of days, sent as its bounds (`filter[published_at][from]=2026-01-01&…[to]=…`). Either end
 * can be open: it is left out.
 */
export function DateRangeFilter({ label, value, onChange }: FilterControlProps) {
    const intl = usePanneauIntl();
    const range = isFilterRange(value) ? value : {};
    const from = range.from !== undefined ? String(range.from) : '';
    const to = range.to !== undefined ? String(range.to) : '';
    const set = (nextFrom: string, nextTo: string) =>
        onChange(
            nextFrom === '' && nextTo === ''
                ? undefined
                : {
                      ...(nextFrom !== '' ? { from: nextFrom } : {}),
                      ...(nextTo !== '' ? { to: nextTo } : {}),
                  },
        );
    return (
        <Fieldset legend={label} className={styles.range}>
            {/* One row, like the other filters: the legend names the range, and each end is named
                for assistive technologies only. */}
            <div className={styles.rangeInputs}>
                <DateField
                    aria-label={intl.formatMessage(messages.from)}
                    value={from !== '' ? from : null}
                    onChange={(next) => set(next ?? '', to)}
                />
                <span className={styles.rangeDash} aria-hidden="true">
                    –
                </span>
                <DateField
                    aria-label={intl.formatMessage(messages.to)}
                    value={to !== '' ? to : null}
                    onChange={(next) => set(from, next ?? '')}
                />
            </div>
        </Fieldset>
    );
}

type RelationLabelsProps = Pick<
    FilterControlProps,
    'filter' | 'value' | 'onLabel' | 'getValueLabel'
>;

/**
 * The references of the ids of a relation filter. Ids from the URL have no label: the relation
 * source resolves them, for the picker and the chips, and their labels are remembered.
 */
function useRelationFilterReferences({
    filter,
    value,
    onLabel,
    getValueLabel,
}: RelationLabelsProps) {
    const references = useRelationReferences(
        useFieldsContext().relationSource,
        filter.resource ?? filter.id,
        asStrings(value).map((id) => ({ id, label: getValueLabel(id) ?? id })),
    );
    useEffect(() => {
        references
            .filter((reference) => reference.label !== reference.id)
            .forEach((reference) => onLabel(reference.id, reference.label));
    }, [references, onLabel]);
    return references;
}

/**
 * Resolves the labels of the ids of a relation filter that has no control (`"control": false`),
 * for its chip. It renders nothing.
 */
export function RelationFilterLabels(props: RelationLabelsProps) {
    useRelationFilterReferences(props);
    return null;
}

/**
 * An item of another resource (`resource`), or several with `multiple`, picked with the relation
 * source of the fields context. The filter keeps their ids; their labels are remembered for the
 * chips. In the toolbar (`inline`), it is one picker with its label inside, as a select is.
 */
export function RelationFilter({
    filter,
    label,
    value,
    onChange,
    onLabel,
    getValueLabel,
    inline = false,
}: FilterControlProps) {
    const resource = filter.resource ?? filter.id;
    const references = useRelationFilterReferences({ filter, value, onLabel, getValueLabel });
    const remember = (next: readonly { id: string; label: string }[]) =>
        next.forEach((reference) => onLabel(reference.id, reference.label));
    if (filter.multiple === true) {
        return (
            <RelationField
                multiple
                label={label}
                resource={resource}
                value={references}
                onChange={(next) => {
                    remember(next ?? []);
                    const ids: FilterValue | undefined =
                        next !== null && next.length > 0
                            ? next.map((reference) => reference.id)
                            : undefined;
                    onChange(ids);
                }}
                className={styles.control}
                compact
                inline={inline}
            />
        );
    }
    return (
        <RelationField
            compact
            inline={inline}
            label={label}
            resource={resource}
            value={references[0] ?? null}
            onChange={(next) => {
                remember(next !== null ? [next] : []);
                onChange(next?.id);
            }}
            className={styles.control}
        />
    );
}

/** The built-in filter controls, by filter type. Unknown types are text filters. */
export const builtInFilters: Readonly<Record<string, FilterEntry>> = {
    text: TextFilter,
    select: SelectFilter,
    toggle: ToggleFilter,
    date: DateFilter,
    'date-range': DateRangeFilter,
    relation: RelationFilter,
};
