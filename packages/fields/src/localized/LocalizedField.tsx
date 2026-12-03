import { Plus } from 'lucide-react';
import { type ReactNode, Suspense, lazy } from 'react';

import { isFilled } from '@panneau/protocol/runtime';
import { Fieldset, Icon, SegmentedControl, usePanneauIntl } from '@panneau/ui';

import { NestedField } from '../shared/DefinitionField';
import { useFieldLocale } from '../shared/contentLocale';
import { useFieldsContext } from '../shared/context';
import { cx } from '../shared/cx';
import { getFieldProps, isRequired } from '../shared/entry';
import { messages } from '../shared/messages';
import { useRevealer } from '../shared/reveal';
import type { FieldEntryProps, FieldProps } from '../shared/types';
import styles from './LocalizedField.module.css';
import { useLocaleName } from './localeName';

export { useLocaleName } from './localeName';

// "Copy from …" loads with its first empty locale: the first page of an app doesn't need it.
const CopyFromLocale = lazy(async () => ({
    default: (await import('./CopyFromLocale')).CopyFromLocale,
}));

/** A localized value: a value per locale (`{ fr: 'Été', en: 'Summer' }`). */
export type LocalizedValue<V> = Partial<Record<string, V | null>>;

/** What `LocalizedField` gives the input of each locale. */
export interface LocalizedInputProps<V> {
    locale: string;
    /**
     * Name of the locale in the UI's language. The field shows the locales: give it to the input
     * as its `aria-label`, not as a visible label.
     */
    label: string;
    value: V | null;
    onChange: (value: V | null) => void;
    onBlur?: () => void;
    disabled?: boolean;
    readOnly?: boolean;
    required?: boolean;
}

export interface LocalizedFieldProps<V> extends FieldProps<LocalizedValue<V>> {
    /** Locales, in order. The first one shows first. */
    locales: readonly string[];
    /** Renders the input of a locale. */
    children: (props: LocalizedInputProps<V>) => ReactNode;
    /**
     * The locale shown. Controlled with `onLocaleChange`. Uncontrolled, it is the locale of the
     * form (`ContentLocaleContext`) until the field is switched on its own, or else the first one.
     */
    locale?: string;
    onLocaleChange?: (locale: string) => void;
    /** Locales whose value has errors: their switch shows it. */
    invalidLocales?: readonly string[];
    /**
     * The locales a `required` field must be filled in (a `required` rule with `locales`). The
     * others are optional: no required mark, and an empty one is a translation to add. Without
     * it, every locale is required.
     */
    requiredLocales?: readonly string[];
    localeClassName?: string;
}

/**
 * A value per locale: one locale at a time, under the field's label, with a switch at the end of
 * the label's line for the others. The switch marks the locales in error, and the empty ones: to
 * fill in when the field is required, to add otherwise. An empty locale can be copied from a
 * filled one ("Copy from …"). A value without any locale filled is `null`.
 *
 * In a form with a language switch, the field shows the form's locale. Switched on its own, it
 * keeps its locale until the form's switch changes again.
 */
export function LocalizedField<V>({
    locales,
    children,
    value,
    onChange,
    onBlur,
    label,
    description,
    errors,
    disabled,
    readOnly,
    required,
    locale,
    onLocaleChange,
    invalidLocales = [],
    requiredLocales,
    className,
    labelClassName,
    descriptionClassName,
    errorsClassName,
    localeClassName,
}: LocalizedFieldProps<V>) {
    const intl = usePanneauIntl();
    const localeName = useLocaleName();
    const fieldLocale = useFieldLocale(locales);
    const current = locale !== undefined && locales.includes(locale) ? locale : fieldLocale.locale;
    const change = (next: LocalizedValue<V>) => {
        const filled = Object.values(next).some(
            (entry) => entry !== null && entry !== undefined && entry !== '',
        );
        onChange?.(filled ? next : null);
    };
    // The filled locales an empty one can be copied from
    const sources =
        current !== undefined &&
        !isFilled(value?.[current]) &&
        disabled !== true &&
        readOnly !== true
            ? locales.filter((option) => option !== current && isFilled(value?.[option]))
            : [];
    const isRequiredIn = (option: string) =>
        required === true && (requiredLocales === undefined || requiredLocales.includes(option));
    const copyFrom = (source: string) => {
        if (current !== undefined) {
            change({ ...value, [current]: value?.[source] ?? null });
        }
    };

    const options = locales.map((option, index) => {
        const name = localeName(option);
        const invalid = invalidLocales.includes(option);
        const empty = !isFilled(value?.[option]);
        const requiredHere = isRequiredIn(option);
        // An empty locale after the first is a translation to add, unless it is required.
        const addable = !invalid && empty && !requiredHere && index > 0;
        let textValue = name;
        if (invalid) {
            textValue = intl.formatMessage(messages.localeInvalid, { locale: name });
        } else if (addable) {
            textValue = intl.formatMessage(messages.addLocale, { locale: name });
        } else if (empty) {
            textValue = intl.formatMessage(messages.localeEmpty, { locale: name });
        }
        return {
            value: option,
            textValue,
            label: (
                <span className={styles.option}>
                    {addable ? <Icon icon={Plus} size="sm" /> : null}
                    {option.toUpperCase()}
                    {invalid ? <span className={cx(styles.marker, styles.invalid)} /> : null}
                    {!invalid && empty && requiredHere ? (
                        <span className={cx(styles.marker, styles.empty)} />
                    ) : null}
                </span>
            ),
        };
    });

    return (
        <Fieldset
            descriptionPlacement="below"
            legend={label}
            legendEnd={
                locales.length > 1 ? (
                    <span className={styles.end}>
                        {sources.length > 0 ? (
                            <Suspense fallback={null}>
                                <CopyFromLocale sources={sources} onCopy={copyFrom} />
                            </Suspense>
                        ) : null}
                        <SegmentedControl
                            size="sm"
                            aria-label={intl.formatMessage(messages.locales)}
                            options={options}
                            {...(current !== undefined ? { value: current } : {})}
                            onChange={(next) => {
                                fieldLocale.select(next);
                                onLocaleChange?.(next);
                            }}
                        />
                    </span>
                ) : undefined
            }
            description={description}
            errors={errors}
            isRequired={required}
            className={className}
            legendClassName={labelClassName}
            descriptionClassName={descriptionClassName}
            errorsClassName={errorsClassName}
        >
            {locales.map((option) => (
                // Every locale stays mounted: inputs keep their state, and errors can be revealed.
                <div
                    key={option}
                    className={cx(styles.locale, localeClassName)}
                    hidden={option !== current}
                >
                    {children({
                        locale: option,
                        label: localeName(option),
                        value: value?.[option] ?? null,
                        onChange: (next) => change({ ...value, [option]: next }),
                        ...(onBlur !== undefined ? { onBlur } : {}),
                        ...(disabled !== undefined ? { disabled } : {}),
                        ...(readOnly !== undefined ? { readOnly } : {}),
                        ...(required !== undefined ? { required: isRequiredIn(option) } : {}),
                    })}
                </div>
            ))}
        </Fieldset>
    );
}

/** The locale of a path inside a localized field (`title.en`, `body.en.0` in `title`), if any. */
function localeOf(path: string, fieldPath: string, locales: readonly string[]) {
    return locales.find(
        (locale) => path === `${fieldPath}.${locale}` || path.startsWith(`${fieldPath}.${locale}.`),
    );
}

/**
 * A field of the definition with `localized: true`: the field of its type for each locale of the
 * fields context, each at its own path (`title.fr`). It shows the locale of a path the form
 * reveals, such as the first error on submit: in a form with a language switch, the switch moves
 * to it, and every localized field with it.
 */
export function LocalizedFieldEntry(props: FieldEntryProps) {
    const { locales: contextLocales } = useFieldsContext();
    const { field, path, value } = props;
    const record =
        value !== null && typeof value === 'object' && !Array.isArray(value)
            ? (value as Record<string, unknown>)
            : {};
    const locales = contextLocales.length > 0 ? contextLocales : Object.keys(record);
    const { locale, select, reveal } = useFieldLocale(locales);
    useRevealer((revealed) => {
        const found = localeOf(revealed, path, locales);
        if (found !== undefined) {
            reveal(found);
        }
    });
    const invalidLocales = locales.filter((candidate) =>
        (props.invalidPaths ?? []).some(
            (invalid) => localeOf(invalid, path, [candidate]) !== undefined,
        ),
    );
    const { name: _name, onBlur: _onBlur, ...chrome } = getFieldProps(props);
    return (
        <LocalizedField<unknown>
            {...chrome}
            locales={locales}
            value={record}
            onChange={props.onChange}
            {...(locale !== undefined ? { locale } : {})}
            onLocaleChange={select}
            invalidLocales={invalidLocales}
            requiredLocales={locales.filter((option) => isRequired(field, option))}
        >
            {(input) => (
                <NestedField
                    // Visibility belongs to the localized field as a whole: its binding checked it
                    field={{
                        ...field,
                        localized: false,
                        visibleWhen: undefined,
                        label: input.label,
                        help: undefined,
                    }}
                    path={`${path}.${input.locale}`}
                    value={input.value}
                    onChange={input.onChange}
                    {...(props.onBlur !== undefined ? { onBlur: props.onBlur } : {})}
                    parentValue={props.parentValue}
                    locale={input.locale}
                    hideLabel
                    {...(props.disabled !== undefined ? { disabled: props.disabled } : {})}
                    {...(props.readOnly !== undefined ? { readOnly: props.readOnly } : {})}
                />
            )}
        </LocalizedField>
    );
}
