import { X } from 'lucide-react';
import { type MouseEvent, type ReactNode, useRef, useState } from 'react';

import { resolveEntry, usePlugins } from '@panneau/core';
import type { Field, Filter, FilterValue } from '@panneau/protocol';
import { IDS_FILTER } from '@panneau/protocol/runtime';
import { Button, IconButton, usePanneauIntl } from '@panneau/ui';

import { cx } from '../cx';
import { messages } from '../messages';
import type { FilterEntry, ListColumn } from '../types';
import styles from './Filters.module.css';
import { builtInFilters } from './controls';
import { formatFilterValue, getFilterLabel, getFilterOptions } from './format';

/** Labels of filter values (relation ids), by filter id, for the chips. */
export type FilterLabels = Readonly<Record<string, Readonly<Record<string, string>>>>;

/** Remembers the labels of filter values, for the chips of active filters. */
export function useFilterLabels(): {
    labels: FilterLabels;
    remember: (filter: string, value: string, label: string) => void;
} {
    const [labels, setLabels] = useState<FilterLabels>({});
    return {
        labels,
        remember: (filter, value, label) =>
            setLabels((current) =>
                current[filter]?.[value] === label
                    ? current
                    : { ...current, [filter]: { ...current[filter], [value]: label } },
            ),
    };
}

interface FilterContext {
    columns: readonly ListColumn[];
    fields: readonly Field[];
    labels: FilterLabels;
}

export interface FilterControlsProps extends FilterContext {
    filters: readonly Filter[];
    /** The current filter values, by filter id. */
    values: Readonly<Record<string, FilterValue>>;
    onChange: (id: string, value: FilterValue | undefined) => void;
    onLabel: (filter: string, value: string, label: string) => void;
    /**
     * Controls by filter type, over the built-in ones and those of the plugins (the `filters`
     * kind, decision 0097).
     */
    controls?: Readonly<Record<string, FilterEntry>> | undefined;
    /** One control under the other, each as wide as the group: in a popover or a sheet. */
    stacked?: boolean;
    /** The accessible name of the group. Defaults to "Filters". */
    'aria-label'?: string;
}

/** Whether a filter has a value: the list is filtered by it. */
export function isFilterActive(
    values: Readonly<Record<string, FilterValue>>,
    filter: Pick<Filter, 'id'>,
): boolean {
    return values[filter.id] !== undefined;
}

/**
 * A control for each filter of the list. A filter with a value is marked as active, in the tones
 * of what is selected (`--panneau-selected-*`), with a button that clears it.
 */
export function FilterControls({
    filters,
    values,
    onChange,
    onLabel,
    controls,
    columns,
    fields,
    labels,
    stacked = false,
    'aria-label': ariaLabel,
}: FilterControlsProps) {
    const intl = usePanneauIntl();
    const plugins = usePlugins();
    return (
        <div
            role="group"
            aria-label={ariaLabel ?? intl.formatMessage(messages.filters)}
            className={cx(styles.filters, stacked ? styles.stacked : styles.inline)}
        >
            {filters.map((filter) => {
                // A type that nothing gives is a text filter, with a warning in development
                const Control =
                    resolveEntry(plugins, 'filters', filter.type, {
                        builtIn: builtInFilters,
                        overrides: controls,
                    }) ?? builtInFilters.text;
                if (Control === undefined) {
                    return null;
                }
                const label = getFilterLabel(filter, columns, fields);
                const clear = () => onChange(filter.id, undefined);
                const clearLabel = intl.formatMessage(messages.clearFilter, { filter: label });
                return (
                    <FilterItem
                        key={filter.id}
                        clearLabel={clearLabel}
                        // A switch says itself whether it is on, and the built-in select clears
                        // in its box, in place of its arrow
                        clearable={filter.type !== 'toggle' && Control !== builtInFilters.select}
                        isActive={isFilterActive(values, filter)}
                        isChip={!stacked}
                        onClear={clear}
                    >
                        <Control
                            onClear={clear}
                            clearLabel={clearLabel}
                            inline={!stacked}
                            filter={filter}
                            label={label}
                            options={getFilterOptions(filter, columns, fields)}
                            value={values[filter.id]}
                            onChange={(value) => onChange(filter.id, value)}
                            onLabel={(value, label) => onLabel(filter.id, value, label)}
                            getValueLabel={(value) => labels[filter.id]?.[value] ?? null}
                        />
                    </FilterItem>
                );
            })}
        </div>
    );
}

interface FilterItemProps {
    /** The name of the button that clears the filter. */
    clearLabel: string;
    isActive: boolean;
    /** In the toolbar: one box, with the label and the clear button inside (#519). */
    isChip: boolean;
    clearable: boolean;
    onClear: () => void;
    children: ReactNode;
}

/** What a press on the box of a filter goes to: its first control. */
const CONTROLS = 'input:not([type="hidden"]), button, [role="spinbutton"], [tabindex="0"]';

/** Whether an element takes presses itself: a press on it stays its own. */
function isInteractive(element: Element, item: HTMLElement): boolean {
    const control = element.closest(`${CONTROLS}, a, [role="switch"], label:has(input)`);
    return control !== null && item.contains(control);
}

/**
 * A press on the box of a filter in the toolbar, outside its controls (its label, its edges): the
 * box is one control, so the press goes to the first one. A choice opens, as its button would;
 * another control takes the focus. Mouse and touch only: the keyboard reaches the controls
 * themselves.
 */
function pressBox(event: MouseEvent<HTMLDivElement>) {
    const item = event.currentTarget;
    const target = event.target;
    // A press in a popover of the filter bubbles here through React's tree, not the document's
    if (!(target instanceof Element) || !item.contains(target) || isInteractive(target, item)) {
        return;
    }
    const control = item.querySelector<HTMLElement>(CONTROLS);
    if (control === null) {
        return;
    }
    if (control instanceof HTMLButtonElement && control.getAttribute('aria-haspopup') !== null) {
        control.click();
    } else {
        control.focus();
    }
}

/** A filter control, marked when it has a value, with a button that clears it. */
function FilterItem({
    clearLabel,
    isActive,
    isChip,
    clearable,
    onClear,
    children,
}: FilterItemProps) {
    const item = useRef<HTMLDivElement>(null);
    return (
        <div
            ref={item}
            className={cx(styles.item, isActive && styles.active)}
            data-active={isActive ? 'true' : undefined}
            data-toolbar-filter={isChip ? '' : undefined}
            onClick={isChip ? pressBox : undefined}
        >
            {children}
            {isActive && clearable ? (
                <IconButton
                    icon={X}
                    label={clearLabel}
                    size={isChip ? 'sm' : 'md'}
                    className={styles.clear}
                    onPress={() => {
                        onClear();
                        // The button goes away with the value: focus stays on the filter.
                        item.current
                            ?.querySelector<HTMLElement>('input, button, [tabindex="0"]')
                            ?.focus();
                    }}
                />
            ) : null}
        </div>
    );
}

export interface FilterChipsProps extends FilterContext {
    filters: readonly Filter[];
    values: Readonly<Record<string, FilterValue>>;
    /** The search, shown as a chip too. */
    q?: string | undefined;
    onRemove: (id: string) => void;
    onClearSearch: () => void;
    onClear: () => void;
}

/** An active filter, as its chip says it: its label, and its value unless the label says it all. */
export interface ActiveFilter {
    id: string;
    label: string;
    text: string | null;
    /** "Label: value", or the label alone. */
    name: string;
    /** The column of the list it filters (`column` of the filter, or its id). */
    column: string;
}

/** The filters that have a value, with the texts of their chips. */
export function describeActiveFilters(
    filters: readonly Filter[],
    values: Readonly<Record<string, FilterValue>>,
    { columns, fields, labels }: FilterContext,
    intl: ReturnType<typeof usePanneauIntl>,
): ActiveFilter[] {
    return Object.entries(values).map(([id, value]) => {
        // The filter of every list on ids (decision 0069): the count of its items, set by a link.
        if (id === IDS_FILTER) {
            const count = (Array.isArray(value) ? value : [value]).length;
            const label = intl.formatMessage(messages.idsChip, { count });
            return { id, label, text: null, name: label, column: id };
        }
        const filter: Filter = filters.find((candidate) => candidate.id === id) ?? {
            id,
            type: 'text',
        };
        const label = getFilterLabel(filter, columns, fields);
        const text =
            filter.type === 'toggle'
                ? null
                : formatFilterValue(filter, value, {
                      intl,
                      options: getFilterOptions(filter, columns, fields),
                      getValueLabel: (entry) => labels[id]?.[entry] ?? null,
                  });
        return {
            id,
            label,
            text,
            name: text !== null ? `${label}: ${text}` : label,
            column: filter.column ?? id,
        };
    });
}

/** The active filters and the search, as chips that remove them, and a button to clear them all. */
export function FilterChips({
    filters,
    values,
    q,
    onRemove,
    onClearSearch,
    onClear,
    columns,
    fields,
    labels,
}: FilterChipsProps) {
    const intl = usePanneauIntl();
    const chips = describeActiveFilters(filters, values, { columns, fields, labels }, intl);
    const search = q !== undefined && q !== '' ? q : null;
    if (chips.length === 0 && search === null) {
        return null;
    }
    return (
        <div className={styles.chips}>
            <ul aria-label={intl.formatMessage(messages.activeFilters)} className={styles.chips}>
                {search !== null ? (
                    <li className={styles.chip}>
                        <span className={styles.chipText}>
                            {intl.formatMessage(messages.searchChip, { q: search })}
                        </span>
                        <IconButton
                            icon={X}
                            size="sm"
                            showTooltip={false}
                            label={intl.formatMessage(messages.removeFilter, {
                                filter: intl.formatMessage(messages.searchChip, { q: search }),
                            })}
                            onPress={onClearSearch}
                        />
                    </li>
                ) : null}
                {chips.map(({ id, label, text, name }) => {
                    return (
                        <li key={id} className={styles.chip}>
                            <span className={styles.chipText}>
                                {text !== null ? (
                                    <>
                                        <span className={styles.chipLabel}>{label}:</span> {text}
                                    </>
                                ) : (
                                    label
                                )}
                            </span>
                            <IconButton
                                icon={X}
                                size="sm"
                                showTooltip={false}
                                label={intl.formatMessage(messages.removeFilter, { filter: name })}
                                onPress={() => onRemove(id)}
                            />
                        </li>
                    );
                })}
            </ul>
            <Button appearance="ghost" size="sm" onPress={onClear}>
                {intl.formatMessage(messages.clearFilters)}
            </Button>
        </div>
    );
}
