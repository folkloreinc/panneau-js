import { ExternalLink, WandSparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import type { FieldCheckResponse } from '@panneau/protocol';
import { Button, IconButton, LinkButton, Tooltip, usePanneauIntl } from '@panneau/ui';

import { useFieldsContext } from '../shared/context';
import { cx } from '../shared/cx';
import { getFieldProps, getSetting, isString } from '../shared/entry';
import { messages } from '../shared/messages';
import type { FieldEntryProps } from '../shared/types';
import { TextField, type TextFieldProps } from '../text/TextField';
import styles from './SlugField.module.css';

// Read outside the component: the React Compiler takes any `use…` name for a hook.
const suggestionMessage = messages.useSuggestion;

/**
 * Turns a text into a slug: lowercase ASCII letters and digits separated by dashes, without
 * accents (`Été à Montréal` gives `ete-a-montreal`).
 */
export function slugify(text: string): string {
    return text
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

/** Checks a slug with the backend: whether it is available, and its URL. */
export type SlugCheck = (
    value: string,
    options: { signal: AbortSignal },
) => Promise<FieldCheckResponse>;

export interface SlugFieldProps extends Omit<TextFieldProps, 'type' | 'suffix'> {
    /**
     * The text the slug is made from (a title). A slug that was empty when the field showed (a
     * new item) follows it while it is empty or still matches it. A slug that was already there
     * (a saved item, whose URL it is) stays as it is: the button generates it on demand.
     */
    source?: string | null;
    /** Name of the source, for the button that generates the slug from it. */
    sourceLabel?: string;
    /**
     * Checks the slug as it is typed, and once when the field shows: the field then shows the
     * URL the backend gives, and says when the slug is taken, with a free one to use instead.
     */
    onCheck?: SlugCheck | null;
    /** How long typing must pause before a check, in milliseconds. Defaults to 300. */
    checkDelay?: number;
    /**
     * What the check depends on besides the slug, such as the form's values: the slug is checked
     * again when it changes. `onCheck` itself can change on every render.
     */
    checkKey?: string;
}

/**
 * Checks a slug after a pause in typing, and keeps the latest answer: `check` is the answer for
 * the value, and `latest` the last answer, for what doesn't change as the slug is typed (the
 * prefix). A check that fails leaves the field as it is: saving still validates the slug.
 */
function useSlugCheck(
    value: string,
    onCheck: SlugCheck | null | undefined,
    delay: number,
    key: string,
): { check: FieldCheckResponse | null; latest: FieldCheckResponse | null } {
    const [result, setResult] = useState<{ value: string; check: FieldCheckResponse } | null>(null);
    const latest = useRef(onCheck);
    useEffect(() => {
        latest.current = onCheck;
    });
    const enabled = onCheck !== null && onCheck !== undefined;
    useEffect(() => {
        if (!enabled || value === '') {
            return undefined;
        }
        const controller = new AbortController();
        const timer = setTimeout(() => {
            const check = latest.current;
            if (check === null || check === undefined) {
                return;
            }
            check(value, { signal: controller.signal })
                .then((check) => {
                    if (!controller.signal.aborted) {
                        setResult({ value, check });
                    }
                })
                .catch(() => undefined);
        }, delay);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [value, enabled, delay, key]);
    return {
        check: result !== null && result.value === value ? result.check : null,
        latest: result?.check ?? null,
    };
}

/**
 * The prefix as the field shows it: a URL without its scheme (`example.com/fr/`), the whole of it
 * in a tooltip. It reads as the start of the text: a click on it puts the caret at the start of
 * the slug.
 */
function SlugPrefix({ prefix, disabled }: { prefix: string; disabled: boolean }) {
    return (
        // Disabled with its field, faded as an inactive control is.
        <span
            className={styles.prefix}
            title={prefix}
            aria-disabled={disabled || undefined}
            onMouseDown={(event) => {
                const input = event.currentTarget
                    .closest('.panneau-text-input')
                    ?.querySelector('input');
                if (disabled || input === null || input === undefined) {
                    return;
                }
                // Keeps the focus from leaving the input when it is already there.
                event.preventDefault();
                input.focus();
                input.setSelectionRange(0, 0);
                // Chrome keeps a long slug scrolled to its end.
                input.scrollLeft = 0;
            }}
        >
            {/* A long prefix is cut at its start, not its end (see the CSS). */}
            <span className={styles.cut}>
                <bdi dir="ltr">{prefix.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '')}</bdi>
            </span>
        </span>
    );
}

/**
 * A slug for URLs, as a permalink: the start of the URL in front of the slug, and a button that
 * opens the page. Typed text is cleaned up on blur. With a `source`, a slug that starts empty
 * follows it until it is edited, and a button generates it again; the slug of a saved item
 * doesn't follow, since a new slug breaks its URL. With `onCheck`, the backend says whether the slug
 * is taken, and gives the start of the URL and the URL itself.
 */
export function SlugField({
    value,
    onChange,
    onBlur,
    source,
    sourceLabel,
    onCheck,
    checkDelay = 300,
    checkKey = '',
    disabled,
    readOnly,
    prefix,
    errors,
    description,
    ...props
}: SlugFieldProps) {
    const intl = usePanneauIntl();
    const previousSource = useRef(source);
    // The slug of a saved item is its URL: only a slug that starts empty follows its source.
    const follows = useRef((value ?? '') === '');
    const { check, latest } = useSlugCheck(value ?? '', onCheck, checkDelay, checkKey);
    const checked = onCheck !== null && onCheck !== undefined;
    const disabledByBackend = check?.disabled === true;
    const editable = disabled !== true && readOnly !== true && !disabledByBackend;

    useEffect(() => {
        const previous = previousSource.current;
        previousSource.current = source;
        if (!follows.current || !editable || source === previous || source === undefined) {
            return;
        }
        const current = value ?? '';
        if (current === '' || current === slugify(previous ?? '')) {
            const next = slugify(source ?? '');
            if (next !== current) {
                onChange?.(next === '' ? null : next);
            }
        }
    }, [source, value, onChange, editable]);

    const generated = slugify(source ?? '');
    const taken = check !== null && !check.available;
    const suggestion = taken && isString(check.suggestion) ? check.suggestion : null;
    const url = check !== null && isString(check.url) && !taken ? check.url : null;
    // The prefix of the latest check stays while the slug is typed, until the next one answers.
    const shownPrefix =
        check !== null && isString(check.prefix)
            ? check.prefix
            : check === null && latest !== null && isString(latest.prefix)
              ? latest.prefix
              : prefix;
    const generate =
        source !== undefined && editable ? (
            <IconButton
                icon={WandSparkles}
                size="sm"
                label={intl.formatMessage(messages.generateSlug, {
                    field: sourceLabel ?? '',
                })}
                isDisabled={generated === '' || generated === value}
                onPress={() => onChange?.(generated === '' ? null : generated)}
            />
        ) : null;
    const openLabel = intl.formatMessage(messages.openPage);
    const open =
        url !== null ? (
            <Tooltip content={openLabel}>
                <LinkButton
                    href={url}
                    external
                    size="sm"
                    appearance="ghost"
                    icon={ExternalLink}
                    aria-label={openLabel}
                    className={styles.open}
                />
            </Tooltip>
        ) : null;
    return (
        <TextField
            autoComplete="off"
            {...props}
            value={value}
            onChange={onChange}
            disabled={disabled}
            readOnly={readOnly === true || disabledByBackend}
            // With a check, the prefix and the buttons come and go in the same control (`null`),
            // so that the input keeps the focus.
            {...(typeof shownPrefix === 'string'
                ? { prefix: <SlugPrefix prefix={shownPrefix} disabled={disabled === true} /> }
                : shownPrefix !== undefined
                  ? { prefix: shownPrefix }
                  : checked
                    ? { prefix: null }
                    : {})}
            controlClassName={cx(
                typeof shownPrefix === 'string' && styles.withPrefix,
                props.controlClassName,
            )}
            {...(errors !== undefined ? { errors } : {})}
            // With a check, the description is there from the start, empty: the input is described
            // by what the check says later.
            descriptionClassName={cx(styles.descriptionSlot, props.descriptionClassName)}
            description={
                checked || taken || description !== undefined ? (
                    <span className={styles.description}>
                        {description !== undefined ? <span>{description}</span> : null}
                        {disabledByBackend ? (
                            <span>{intl.formatMessage(messages.slugLocked)}</span>
                        ) : null}
                        {taken ? (
                            <span className={styles.taken} role="status">
                                {intl.formatMessage(messages.slugTaken)}
                                {suggestion !== null && editable ? (
                                    <Button
                                        size="sm"
                                        appearance="ghost"
                                        onPress={() => onChange?.(suggestion)}
                                    >
                                        {intl.formatMessage(suggestionMessage, {
                                            suggestion,
                                        })}
                                    </Button>
                                ) : null}
                            </span>
                        ) : null}
                    </span>
                ) : undefined
            }
            onBlur={() => {
                if (value !== null && value !== undefined) {
                    const next = slugify(value);
                    if (next !== value) {
                        onChange?.(next === '' ? null : next);
                    }
                }
                onBlur?.();
            }}
            suffix={
                generate !== null || open !== null ? (
                    <>
                        {generate}
                        {open}
                    </>
                ) : checked || source !== undefined ? null : undefined
            }
        />
    );
}

/**
 * The text of a source value: the value itself, or for a localized value, its value in `locale`.
 * Without a locale, the first locale that has a value.
 */
export function sourceText(value: unknown, locale?: string): string | null {
    if (typeof value === 'string') {
        return value;
    }
    if (value !== null && typeof value === 'object') {
        const record = value as Record<string, unknown>;
        if (locale !== undefined) {
            const text = record[locale];
            return isString(text) ? text : null;
        }
        return Object.values(record).find(isString) ?? null;
    }
    return null;
}

/** The form's values that a check depends on: all but the slug itself. */
function checkKeyOf(values: Record<string, unknown> | null, name: string): string {
    if (values === null) {
        return '';
    }
    const { [name]: _slug, ...others } = values;
    try {
        return JSON.stringify(others);
    } catch {
        return '';
    }
}

/**
 * The `slug` type: `from` names the field it follows, in the slug's own locale, or in the default
 * locale (the first of the fields context) for a slug that isn't localized. Setting `prefix`
 * shows a URL prefix. With `check`, the fields context's check source checks the slug of a field
 * at the top of the resource, with the form's values.
 */
export function SlugFieldEntry(props: FieldEntryProps) {
    const { field, parentValue, locale, path } = props;
    const { locales, checkSource } = useFieldsContext();
    const prefix = getSetting(field, 'prefix', isString);
    const values =
        parentValue !== null && typeof parentValue === 'object'
            ? (parentValue as Record<string, unknown>)
            : null;
    const source =
        field.from !== undefined && values !== null
            ? sourceText(values[field.from], locale ?? locales[0])
            : undefined;
    const topLevel = path === field.name || path === `${field.name}.${locale ?? ''}`;
    const onCheck: SlugCheck | null =
        field.check === true && checkSource !== null && topLevel
            ? (value, { signal }) =>
                  checkSource.check(
                      field.name,
                      {
                          value,
                          ...(locale !== undefined ? { locale } : {}),
                          values: values ?? {},
                      },
                      { signal },
                  )
            : null;
    return (
        <SlugField
            {...getFieldProps(props)}
            value={isString(props.value) ? props.value : null}
            onChange={props.onChange}
            onCheck={onCheck}
            checkKey={onCheck !== null ? checkKeyOf(values, field.name) : ''}
            {...(source !== undefined ? { source, sourceLabel: field.from ?? '' } : {})}
            {...(prefix !== undefined ? { prefix } : {})}
        />
    );
}
