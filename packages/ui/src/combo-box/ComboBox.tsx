import { Check, ChevronDown } from 'lucide-react';
import { type ReactNode, use, useRef } from 'react';
import {
    ComboBox as AriaComboBox,
    type ComboBoxProps as AriaComboBoxProps,
    Button,
    Collection,
    ComboBoxStateContext,
    Group,
    Input,
    type InputProps,
    ListBox,
    ListBoxItem,
    ListBoxLoadMoreItem,
    Text,
} from 'react-aria-components';

import { Badge } from '../badge/Badge';
import {
    type FieldChromeProps,
    FieldDescription,
    FieldErrors,
    FieldLabel,
    fieldStyles,
} from '../field/FieldParts';
import { Icon } from '../icon/Icon';
import { messages } from '../intl/messages';
import { usePanneauIntl } from '../intl/usePanneauIntl';
import { PopoverSurface } from '../popover/Popover';
import listStyles from '../select/ListBox.module.css';
import { Spinner } from '../spinner/Spinner';
import type { Tone } from '../theme/tones';
import { cx } from '../utils/cx';
import styles from './ComboBox.module.css';

/** An item that a combo box can pick. */
export interface ComboBoxItem {
    id: string;
    label: string;
    description?: string;
    disabled?: boolean;
    /** Decorative content before the label, such as a flag. Assistive technologies skip it. */
    prefix?: ReactNode;
    /**
     * A short state after the text, as a badge in its tone (Draft, Archived). Assistive
     * technologies read it with the description.
     */
    badge?: { label: string; tone?: Tone | undefined } | undefined;
    /** Several states, a badge each, in their order: in place of `badge`. */
    badges?: readonly { label: string; tone?: Tone | undefined }[] | undefined;
}

/** The badges of an item: its `badges`, or its one `badge`. */
function badgesOf(item: ComboBoxItem) {
    return item.badges ?? (item.badge !== undefined ? [item.badge] : []);
}

export interface ComboBoxProps
    extends
        Omit<
            AriaComboBoxProps<ComboBoxItem>,
            | 'className'
            | 'style'
            | 'children'
            | 'items'
            | 'defaultItems'
            | 'isInvalid'
            | 'validate'
            | 'selectedKey'
            | 'defaultSelectedKey'
            | 'onSelectionChange'
            | 'value'
            | 'defaultValue'
            | 'onChange'
        >,
        FieldChromeProps {
    /** The items to show. For a local list, filter them with `inputValue`; for a search, fetch them. */
    items: readonly ComboBoxItem[];
    /** Id of the selected item, or `null`. */
    value?: string | null;
    onChange?: (id: string | null) => void;
    placeholder?: string;
    /** Decorative content before the text, inside the control: the flag of the chosen country. */
    prefix?: ReactNode;
    /** Shows a spinner while items load. */
    isLoading?: boolean;
    /** Text shown without items. Defaults to "No results". */
    emptyMessage?: string;
    /**
     * Called when the list of items scrolls to its end, to load the next items: without it, the list
     * has all of them.
     */
    onLoadMore?: (() => void) | undefined;
    /** Shows a spinner at the end of the list while the next items load. */
    isLoadingMore?: boolean | undefined;
    /** Under the list of items, such as how many there are. */
    footer?: ReactNode;
    controlClassName?: string;
    inputClassName?: string;
    popoverClassName?: string;
}

/**
 * The input of a combo box that opens on focus (`menuTrigger="focus"`), as a select does: a press
 * on it shows the options even when it already has the focus (after a choice, or Escape), where
 * React Aria opens them only when the focus comes. The press also selects its text, wherever it
 * lands, so that typing searches from scratch; a press while the options show places the caret, as
 * in any text.
 */
function PressToOpenInput({ isReadOnly, ...props }: InputProps & { isReadOnly?: boolean }) {
    const state = use(ComboBoxStateContext);
    const press = useRef<{ focused: boolean; open: boolean } | null>(null);
    return (
        <Input
            {...props}
            onPointerDown={(event) => {
                press.current = {
                    focused:
                        event.currentTarget.ownerDocument.activeElement === event.currentTarget,
                    open: state?.isOpen ?? false,
                };
            }}
            onClick={(event) => {
                const before = press.current;
                press.current = null;
                if (state === null || isReadOnly === true || before === null) {
                    return;
                }
                if (before.focused && before.open) {
                    return;
                }
                if (!state.isOpen) {
                    state.open(null, 'manual');
                }
                event.currentTarget.select();
            }}
        />
    );
}

/**
 * A text input with a list of suggestions, to pick one item. Items can be filtered locally or come
 * from a search (`inputValue`, `onInputChange` and `isLoading`).
 */
export function ComboBox({
    items,
    value,
    onChange,
    label,
    description,
    errors = [],
    placeholder,
    prefix,
    isLoading = false,
    emptyMessage,
    onLoadMore,
    isLoadingMore = false,
    footer,
    isRequired,
    isReadOnly,
    menuTrigger = 'focus',
    className,
    labelClassName,
    descriptionClassName,
    errorsClassName,
    controlClassName,
    inputClassName,
    popoverClassName,
    ...props
}: ComboBoxProps) {
    const intl = usePanneauIntl();
    const invalid = errors.length > 0;
    const hasFooter = footer !== undefined && footer !== null;
    return (
        <AriaComboBox
            {...props}
            items={items}
            selectedKey={value}
            onSelectionChange={
                onChange !== undefined
                    ? (key) => onChange(key === null ? null : String(key))
                    : undefined
            }
            disabledKeys={items.filter((item) => item.disabled === true).map((item) => item.id)}
            menuTrigger={menuTrigger}
            allowsEmptyCollection
            isRequired={isRequired}
            isReadOnly={isReadOnly}
            isInvalid={invalid}
            validationBehavior="aria"
            className={cx('panneau-combo-box', fieldStyles.field, className)}
        >
            <FieldLabel isRequired={isRequired} className={labelClassName}>
                {label}
            </FieldLabel>
            <Group
                className={cx(fieldStyles.control, styles.control, controlClassName)}
                data-invalid={invalid || undefined}
                isReadOnly={isReadOnly}
            >
                {prefix !== undefined && prefix !== null ? (
                    <span className={cx(fieldStyles.adornment, styles.prefix)} aria-hidden="true">
                        {prefix}
                    </span>
                ) : null}
                {menuTrigger === 'focus' ? (
                    <PressToOpenInput
                        placeholder={placeholder}
                        className={cx(fieldStyles.bare, inputClassName)}
                        isReadOnly={isReadOnly}
                    />
                ) : (
                    <Input
                        placeholder={placeholder}
                        className={cx(fieldStyles.bare, inputClassName)}
                    />
                )}
                {isLoading ? (
                    <span className={styles.status}>
                        <Spinner size="sm" />
                    </span>
                ) : null}
                {isReadOnly === true ? null : (
                    <Button
                        className={styles.button}
                        aria-label={intl.formatMessage(messages.showOptions)}
                    >
                        <Icon icon={ChevronDown} />
                    </Button>
                )}
            </Group>
            <FieldDescription className={descriptionClassName}>{description}</FieldDescription>
            <FieldErrors errors={errors} className={errorsClassName} />
            <PopoverSurface className={cx(hasFooter && styles.popover, popoverClassName)}>
                <ListBox<ComboBoxItem>
                    className={cx(listStyles.listBox, hasFooter && styles.listBox)}
                    renderEmptyState={() => (
                        <div className={listStyles.empty}>
                            {isLoading
                                ? intl.formatMessage(messages.loading)
                                : (emptyMessage ?? intl.formatMessage(messages.noResults))}
                        </div>
                    )}
                >
                    <Collection items={items}>
                        {(item) => (
                            <ListBoxItem
                                id={item.id}
                                textValue={item.label}
                                className={listStyles.item}
                            >
                                {({ isSelected }) => (
                                    <>
                                        {item.prefix !== undefined ? (
                                            <span className={listStyles.prefix} aria-hidden="true">
                                                {item.prefix}
                                            </span>
                                        ) : null}
                                        <span className={listStyles.itemText}>
                                            <Text slot="label" className={listStyles.itemLabel}>
                                                {item.label}
                                            </Text>
                                            {item.description !== undefined ||
                                            badgesOf(item).length > 0 ? (
                                                <Text
                                                    slot="description"
                                                    className={listStyles.itemDescription}
                                                >
                                                    {item.description}
                                                    {badgesOf(item).length > 0 ? (
                                                        // The badges show at the end of the row
                                                        <span className={styles.hidden}>
                                                            {item.description !== undefined
                                                                ? ', '
                                                                : null}
                                                            {badgesOf(item)
                                                                .map((badge) => badge.label)
                                                                .join(', ')}
                                                        </span>
                                                    ) : null}
                                                </Text>
                                            ) : null}
                                        </span>
                                        {badgesOf(item).map((badge, index) => (
                                            // Two values can have the same label
                                            <span
                                                key={index}
                                                className={styles.badge}
                                                aria-hidden="true"
                                            >
                                                <Badge tone={badge.tone ?? 'neutral'}>
                                                    {badge.label}
                                                </Badge>
                                            </span>
                                        ))}
                                        <span className={listStyles.check}>
                                            {isSelected ? <Icon icon={Check} size="sm" /> : null}
                                        </span>
                                    </>
                                )}
                            </ListBoxItem>
                        )}
                    </Collection>
                    {/* Without IntersectionObserver (jsdom), the list has the items it got */}
                    {onLoadMore !== undefined && typeof IntersectionObserver !== 'undefined' ? (
                        <ListBoxLoadMoreItem
                            onLoadMore={onLoadMore}
                            isLoading={isLoadingMore}
                            className={styles.loadMore}
                        >
                            <Spinner size="sm" />
                        </ListBoxLoadMoreItem>
                    ) : null}
                </ListBox>
                {hasFooter ? <div className={styles.footer}>{footer}</div> : null}
            </PopoverSurface>
        </AriaComboBox>
    );
}
