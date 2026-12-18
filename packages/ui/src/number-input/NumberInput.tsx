import { ChevronDown, ChevronUp } from 'lucide-react';
import { type KeyboardEvent, type ReactNode, useContext, useMemo } from 'react';
import {
    type NumberFieldProps as AriaNumberFieldProps,
    Button,
    Group,
    Input,
    NumberField,
    NumberFieldStateContext,
    useLocale,
} from 'react-aria-components';

import {
    type FieldChromeProps,
    FieldDescription,
    FieldErrors,
    FieldLabel,
    fieldStyles,
} from '../field/FieldParts';
import { Icon } from '../icon/Icon';
import { cx } from '../utils/cx';
import styles from './NumberInput.module.css';

export interface NumberInputProps
    extends
        Omit<
            AriaNumberFieldProps,
            | 'className'
            | 'style'
            | 'children'
            | 'isInvalid'
            | 'validate'
            | 'value'
            | 'defaultValue'
            | 'onChange'
        >,
        FieldChromeProps {
    /** The number, or `null` when empty. */
    value?: number | null;
    defaultValue?: number | null;
    /** Called with the number, or `null` when the input is cleared. */
    onChange?: (value: number | null) => void;
    placeholder?: string;
    /** Content before the number, inside the control: a unit, a currency symbol. */
    prefix?: ReactNode;
    /** Content after the number, inside the control: a unit. */
    suffix?: ReactNode;
    controlClassName?: string;
    inputClassName?: string;
}

function toAria(value: number | null | undefined): number | undefined {
    return value === null ? Number.NaN : value;
}

/**
 * The decimal separator of a locale, when the `.` key should type it instead: the locale's isn't
 * `.`, and `.` doesn't group its digits either (`,` in French, but not in German, where `.` groups
 * thousands). `null` otherwise.
 */
function getDecimalForPeriod(locale: string): string | null {
    try {
        const format = new Intl.NumberFormat(locale);
        const decimal = format.formatToParts(1.5).find((part) => part.type === 'decimal')?.value;
        const group = format.formatToParts(10000).find((part) => part.type === 'group')?.value;
        return decimal !== undefined && decimal !== '.' && group !== '.' ? decimal : null;
    } catch {
        return null;
    }
}

/**
 * The input of the number field. The `.` key types the decimal separator of the locale when it
 * isn't `.`: through `execCommand`, as the keyboard would (undo, `beforeinput`, which the field
 * validates), else (jsdom) through the state of the field, if it accepts the text.
 */
function NumberFieldInput({ placeholder, className }: { placeholder?: string; className: string }) {
    const { locale } = useLocale();
    const state = useContext(NumberFieldStateContext);
    const decimal = useMemo(() => getDecimalForPeriod(locale), [locale]);
    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (
            decimal === null ||
            event.key !== '.' ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey
        ) {
            return;
        }
        event.preventDefault();
        const input = event.currentTarget;
        if (
            typeof document.execCommand === 'function' &&
            document.execCommand('insertText', false, decimal)
        ) {
            return;
        }
        const start = input.selectionStart ?? input.value.length;
        const end = input.selectionEnd ?? start;
        const next = input.value.slice(0, start) + decimal + input.value.slice(end);
        if (state !== null && state.validate(next)) {
            state.setInputValue(next);
        }
    };
    return <Input placeholder={placeholder} onKeyDown={onKeyDown} className={className} />;
}

/**
 * A number input, formatted for the locale, with steppers and arrow keys. An empty input is
 * `null`, not `NaN`. In a locale whose decimal separator isn't `.` (`,` in French), the `.` key
 * types the locale's separator, as on the number pad.
 */
export function NumberInput({
    label,
    description,
    errors = [],
    value,
    defaultValue,
    onChange,
    placeholder,
    prefix,
    suffix,
    className,
    labelClassName,
    descriptionClassName,
    errorsClassName,
    controlClassName,
    inputClassName,
    isRequired,
    isReadOnly,
    ...props
}: NumberInputProps) {
    const invalid = errors.length > 0;
    return (
        <NumberField
            {...props}
            value={toAria(value)}
            defaultValue={toAria(defaultValue)}
            onChange={(next) => onChange?.(Number.isNaN(next) ? null : next)}
            isRequired={isRequired}
            isReadOnly={isReadOnly}
            isInvalid={invalid}
            validationBehavior="aria"
            className={cx('panneau-number-input', fieldStyles.field, className)}
        >
            <FieldLabel isRequired={isRequired} className={labelClassName}>
                {label}
            </FieldLabel>
            <Group
                className={cx(fieldStyles.control, styles.control, controlClassName)}
                data-invalid={invalid || undefined}
                // The group sets `data-readonly` itself, from this prop only
                isReadOnly={isReadOnly === true}
            >
                {prefix !== undefined && prefix !== null ? (
                    <span className={fieldStyles.adornment}>{prefix}</span>
                ) : null}
                <NumberFieldInput
                    {...(placeholder !== undefined ? { placeholder } : {})}
                    className={cx(fieldStyles.bare, styles.input, inputClassName)}
                />
                {suffix !== undefined ? (
                    <span className={cx(fieldStyles.adornment, styles.suffix)}>{suffix}</span>
                ) : null}
                {isReadOnly !== true ? (
                    <span className={styles.steppers}>
                        <Button slot="increment" className={styles.stepper}>
                            <Icon icon={ChevronUp} size="xs" />
                        </Button>
                        <Button slot="decrement" className={styles.stepper}>
                            <Icon icon={ChevronDown} size="xs" />
                        </Button>
                    </span>
                ) : null}
            </Group>
            <FieldDescription className={descriptionClassName}>{description}</FieldDescription>
            <FieldErrors errors={errors} className={errorsClassName} />
        </NumberField>
    );
}
