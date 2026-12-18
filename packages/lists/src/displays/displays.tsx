import { Check, File, FileText, Globe, Hash, Mail, Phone, X } from 'lucide-react';
import { Component, type ReactNode, useEffect, useState } from 'react';

import { useFieldsContext, useRelationReferences } from '@panneau/fields';
import { formatAddress } from '@panneau/fields/address';
import { getColorPalette } from '@panneau/fields/color';
import { getCountryName } from '@panneau/fields/country';
import { formatDateRange } from '@panneau/fields/daterange';
import { formatDuration } from '@panneau/fields/duration';
import {
    RegionFlag,
    getCountryFlag,
    getDateRangeSettings,
    getDurationUnits,
    getRegionCountry,
    getRegionName,
    getSwatchColor,
    isAddress,
    isCountryCode,
    isLink,
    toReferences,
} from '@panneau/fields/internal';
import { getLinkText } from '@panneau/fields/link';
import { formatMoney } from '@panneau/fields/money';
import { fieldsMessages } from '@panneau/intl/internal';
import { getImageUrl } from '@panneau/protocol/runtime';
import { Badge, Icon, type Tone, usePanneauIntl } from '@panneau/ui';
import { CodeLoadError, lazyComponent } from '@panneau/ui/internal';

import { messages } from '../messages';
import type { DisplayEntry, DisplayProps } from '../types';
import { findOption, getFieldOptions, isRecord, toText } from '../values';
import styles from './Displays.module.css';

/** What a cell shows without a value. Hidden from assistive technologies, which skip the cell. */
export function EmptyValue() {
    return (
        <span className={styles.empty} aria-hidden="true">
            —
        </span>
    );
}

function isEmpty(value: unknown): boolean {
    return (
        value === null ||
        value === undefined ||
        value === '' ||
        (Array.isArray(value) && value.length === 0)
    );
}

/**
 * Text, on two lines at most in a cell, in full with its line breaks in details. The default
 * display. The value of a `secret` text field (`settings.secret`) shows as dots, never in clear.
 */
export function TextDisplay({ value, field, variant }: DisplayProps) {
    const intl = usePanneauIntl();
    const text = toText(value, intl.locale);
    if (text === '') {
        return <EmptyValue />;
    }
    if (field?.settings?.secret === true) {
        return (
            <span role="img" aria-label={intl.formatMessage(messages.secretValue)}>
                ••••••••
            </span>
        );
    }
    if (variant === 'details') {
        return <span className={styles.fullText}>{text}</span>;
    }
    return (
        <span className={styles.text} data-clamp="">
            {text}
        </span>
    );
}

/** HTML as plain text. */
function toPlainText(value: unknown): string {
    return typeof value === 'string'
        ? value
              .replace(/<[^>]*>/g, ' ')
              .replace(/\s+/g, ' ')
              .trim()
        : '';
}

type Sanitize = (html: string) => string;

/** The sanitizer of rich text, once loaded, and its loading. */
let sanitizer: Sanitize | null = null;
let loadingSanitizer: Promise<Sanitize> | null = null;

/** Loads the sanitizer of rich text (DOMPurify), with the first rich text shown in details. */
function loadSanitizer(): Promise<Sanitize> {
    loadingSanitizer ??= import('./sanitize').then(({ sanitizeRichText }) => {
        sanitizer = sanitizeRichText;
        return sanitizeRichText;
    });
    return loadingSanitizer;
}

/**
 * Rich text with its formatting, sanitized (`sanitizeRichText()`). Until the sanitizer loads, its
 * plain text in full.
 */
function RichTextDetails({ html, text }: { html: string; text: string }) {
    const [sanitize, setSanitize] = useState<Sanitize | null>(() => sanitizer);
    useEffect(() => {
        if (sanitize !== null) {
            return undefined;
        }
        let active = true;
        void loadSanitizer().then((loaded) => {
            if (active) {
                setSanitize(() => loaded);
            }
        });
        return () => {
            active = false;
        };
    }, [sanitize]);
    if (sanitize === null) {
        return <span className={styles.fullText}>{text}</span>;
    }
    return (
        <div
            className={styles.richText}
            // Sanitized by DOMPurify: HTML only, without scripts, handlers, styles or script URLs
            dangerouslySetInnerHTML={{ __html: sanitize(html) }}
        />
    );
}

/**
 * Rich text: as plain text on two lines in a cell. In details, with its formatting, sanitized by
 * DOMPurify, which loads with the first one: until then, as plain text in full, never as HTML that
 * isn't sanitized.
 */
export function RichTextDisplay({ value, variant }: DisplayProps) {
    const text = toPlainText(value);
    if (text === '') {
        return <EmptyValue />;
    }
    if (variant === 'details' && typeof value === 'string') {
        return <RichTextDetails html={value} text={text} />;
    }
    return (
        <span className={styles.text} data-clamp="">
            {text}
        </span>
    );
}

/**
 * A number, in the format of the locale. Without the thousands separator when its field says
 * `settings.grouping: false`, as for a year.
 */
export function NumberDisplay({ value, field }: DisplayProps) {
    const intl = usePanneauIntl();
    const number =
        typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
    if (Number.isNaN(number) || isEmpty(value)) {
        return <EmptyValue />;
    }
    const grouping = field?.settings?.grouping !== false;
    return (
        <span className={styles.number}>
            {intl.formatNumber(number, grouping ? {} : { useGrouping: false })}
        </span>
    );
}

/** Yes or no, as a mark with its label. */
export function BooleanDisplay({ value }: DisplayProps) {
    const intl = usePanneauIntl();
    if (value === null || value === undefined) {
        return <EmptyValue />;
    }
    const checked = value === true || value === 1 || value === 'true' || value === '1';
    // Yes is a check in a gray disc, no a lighter cross in a fainter one: the two line up in a column,
    // and the eye goes to the yeses without being pulled to them.
    return checked ? (
        <span className={`${styles.boolean} ${styles.true}`}>
            <Icon icon={Check} label={intl.formatMessage(messages.yes)} />
        </span>
    ) : (
        <span className={`${styles.boolean} ${styles.false}`}>
            <Icon icon={X} label={intl.formatMessage(messages.no)} />
        </span>
    );
}

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_ONLY = /^(\d{2}):(\d{2})(?::(\d{2}))?$/;

/** A date (`2026-10-15`) as a local date, so that it doesn't move with the time zone. */
function parseDate(value: unknown): Date | null {
    if (typeof value !== 'string' || value === '') {
        return null;
    }
    const day = DATE_ONLY.exec(value);
    const date =
        day !== null
            ? new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3]))
            : new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

/** A date, in the format of the locale. */
export function DateDisplay({ value }: DisplayProps) {
    const intl = usePanneauIntl();
    const date = parseDate(value);
    if (date === null) {
        return <EmptyValue />;
    }
    return <time dateTime={String(value)}>{intl.formatDate(date, { dateStyle: 'medium' })}</time>;
}

/** A date and a time, in the format and the time zone of the user. */
export function DateTimeDisplay({ value }: DisplayProps) {
    const intl = usePanneauIntl();
    const date = parseDate(value);
    if (date === null) {
        return <EmptyValue />;
    }
    return (
        <time dateTime={String(value)}>
            {intl.formatDate(date, { dateStyle: 'medium', timeStyle: 'short' })}
        </time>
    );
}

/**
 * A range of dates (decision 0053), in the format of the locale: `Nov 4 – 6, 2026`. Date-times show
 * in the zone of the value or the field, with its short name when it isn't the user's. A range open
 * at one end shows `From Nov 4, 2026` or `Until Dec 1, 2026`.
 */
export function DateRangeDisplay({ value, field }: DisplayProps) {
    const intl = usePanneauIntl();
    const range = formatDateRange(
        value,
        intl.locale,
        getDateRangeSettings(field?.settings).timeZone,
    );
    if (range === null) {
        return <EmptyValue />;
    }
    const text =
        range.kind === 'from'
            ? intl.formatMessage(messages.rangeFrom, { start: range.text })
            : range.kind === 'until'
              ? intl.formatMessage(messages.rangeUntil, { end: range.text })
              : range.text;
    return (
        <span className={styles.text} data-clamp="">
            {text}
        </span>
    );
}

/** An amount of money (decision 0053), in the currency format of the locale: `1 250,00 $`. */
export function MoneyDisplay({ value }: DisplayProps) {
    const intl = usePanneauIntl();
    const text = formatMoney(value, intl.locale);
    if (text === null) {
        return <EmptyValue />;
    }
    return <span className={styles.number}>{text}</span>;
}

/** A time of day (`14:30`), in the format of the locale. */
export function TimeDisplay({ value }: DisplayProps) {
    const intl = usePanneauIntl();
    const match = typeof value === 'string' ? TIME_ONLY.exec(value) : null;
    if (match === null) {
        return <EmptyValue />;
    }
    const date = new Date(2000, 0, 1, Number(match[1]), Number(match[2]), Number(match[3] ?? 0));
    return <time dateTime={String(value)}>{intl.formatTime(date, { timeStyle: 'short' })}</time>;
}

/** The labels of the selected options, as badges. */
export function SelectDisplay({ value, field }: DisplayProps) {
    const options = getFieldOptions(field);
    const values: unknown[] = Array.isArray(value) ? value : isEmpty(value) ? [] : [value];
    if (values.length === 0) {
        return <EmptyValue />;
    }
    return (
        <span className={styles.badges}>
            {values.map((entry) => {
                const option = findOption(options, entry);
                return (
                    <Badge key={String(entry)} tone={(option?.tone ?? 'neutral') as Tone}>
                        {option?.label ?? String(entry)}
                    </Badge>
                );
            })}
        </span>
    );
}

/**
 * Related items, in details: a list of their labels, linked to the items where the relation source
 * of the fields (`getItemHref()`) says they open, with their image and their description when the
 * source knows them, and the labels of plain ids.
 */
function RelationItems({ value, field }: DisplayProps) {
    const { relationSource } = useFieldsContext();
    const resource = typeof field?.resource === 'string' ? field.resource : '';
    const references = useRelationReferences(relationSource, resource, toReferences(value));
    if (references.length === 0) {
        return <EmptyValue />;
    }
    return (
        <ul className={styles.relations}>
            {references.map((reference) => {
                const href =
                    resource !== ''
                        ? (relationSource?.getItemHref?.(resource, reference.id) ?? null)
                        : null;
                const content = (
                    <>
                        {reference.imageUrl !== undefined ? (
                            <img
                                className={styles.thumbnail}
                                src={reference.imageUrl}
                                alt=""
                                loading="lazy"
                            />
                        ) : null}
                        <span className={styles.relationText}>
                            <span className={styles.relationLabel}>{reference.label}</span>
                            {reference.description !== undefined ? (
                                <span className={styles.relationDescription}>
                                    {reference.description}
                                </span>
                            ) : null}
                        </span>
                    </>
                );
                return (
                    <li key={reference.id}>
                        {href !== null ? (
                            <a className={`${styles.link} ${styles.relation}`} href={href}>
                                {content}
                            </a>
                        ) : (
                            <span className={styles.relation}>{content}</span>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}

/**
 * The labels of related items: as text in a cell, as a list of links to the items in details
 * (`RelationItems`).
 */
export function RelationDisplay(props: DisplayProps) {
    const references = toReferences(props.value);
    if (references.length === 0) {
        return <EmptyValue />;
    }
    if (props.variant === 'details') {
        return <RelationItems {...props} />;
    }
    return (
        <span className={styles.text} data-clamp="">
            {references.map((reference) => reference.label).join(', ')}
        </span>
    );
}

/** A link that opens the URL. */
export function UrlDisplay({ value }: DisplayProps) {
    if (typeof value !== 'string' || value === '') {
        return <EmptyValue />;
    }
    return (
        <a className={styles.link} href={value} target="_blank" rel="noreferrer">
            {value.replace(/^https?:\/\//, '')}
        </a>
    );
}

/** A link that writes an email. */
export function EmailDisplay({ value }: DisplayProps) {
    if (typeof value !== 'string' || value === '') {
        return <EmptyValue />;
    }
    return (
        <a className={styles.link} href={`mailto:${value}`}>
            {value}
        </a>
    );
}

/** A country: its flag and its name in the user's locale. */
function Country({ code }: { code: string }) {
    const intl = usePanneauIntl();
    if (!isCountryCode(code)) {
        return (
            <span className={styles.text} data-clamp="">
                {code}
            </span>
        );
    }
    return (
        <span className={styles.flagged}>
            <span className={styles.flag} aria-hidden="true">
                {getCountryFlag(code)}
            </span>
            <span className={styles.text} data-clamp="">
                {getCountryName(code, intl.locale)}
            </span>
        </span>
    );
}

/** A country, or several (`multiple`): their flags and their names in the user's locale. */
export function CountryDisplay({ value }: DisplayProps) {
    const codes = (Array.isArray(value) ? value : [value]).filter(
        (code): code is string => typeof code === 'string' && code !== '',
    );
    if (codes.length === 0) {
        return <EmptyValue />;
    }
    if (codes.length === 1) {
        return <Country code={codes[0] as string} />;
    }
    return (
        <span className={styles.countries}>
            {codes.map((code) => (
                <Country key={code} code={code} />
            ))}
        </span>
    );
}

/**
 * A region: its flag, when it has one, and its name in the user's locale, from its country in the
 * item (the field's `from`) or the field's settings. A region that Panneau doesn't know shows as it
 * is.
 */
export function RegionDisplay({ value, field, item }: DisplayProps) {
    const intl = usePanneauIntl();
    if (typeof value !== 'string' || value === '') {
        return <EmptyValue />;
    }
    const country = field !== null ? getRegionCountry(field, item) : null;
    const name = getRegionName(country, value, intl.locale);
    if (name === null) {
        return (
            <span className={styles.text} data-clamp="">
                {value}
            </span>
        );
    }
    return (
        <span className={styles.flagged}>
            <RegionFlag country={country} code={value} className={styles.regionFlag} />
            <span className={styles.text} data-clamp="">
                {name}
            </span>
        </span>
    );
}

/**
 * A duration with its units, `1 h 5 min` or `2 d 4 h`: in the unit of its field (seconds by
 * default), from its largest unit to its precision.
 */
export function DurationDisplay({ value, field }: DisplayProps) {
    const intl = usePanneauIntl();
    if (typeof value !== 'number' || Number.isNaN(value)) {
        return <EmptyValue />;
    }
    const labels = {
        days: intl.formatMessage(fieldsMessages.daysUnit),
        hours: intl.formatMessage(fieldsMessages.hoursUnit),
        minutes: intl.formatMessage(fieldsMessages.minutesUnit),
        seconds: intl.formatMessage(fieldsMessages.secondsUnit),
    };
    const units = field !== null ? getDurationUnits(field) : {};
    return <span className={styles.number}>{formatDuration(value, { ...units, labels })}</span>;
}

/** JSON on one line, shortened, in a cell; indented and in full in details. */
export function JsonDisplay({ value, variant }: DisplayProps) {
    if (value === null || value === undefined || typeof value !== 'object') {
        return <EmptyValue />;
    }
    if (variant === 'details') {
        return <pre className={styles.json}>{JSON.stringify(value, null, 2)}</pre>;
    }
    const json = JSON.stringify(value);
    return (
        <code className={styles.code} title={json.length > 80 ? json : undefined}>
            {json.length > 80 ? `${json.slice(0, 79)}…` : json}
        </code>
    );
}

/** Tags, as badges, with the labels of their options. */
export function TagsDisplay({ value, field }: DisplayProps) {
    const tags = Array.isArray(value) ? value.filter((tag) => typeof tag === 'string') : [];
    if (tags.length === 0) {
        return <EmptyValue />;
    }
    const options = field?.options ?? [];
    return (
        <span className={styles.tags}>
            {tags.map((tag) => (
                <Badge key={tag}>
                    {options.find((option) => String(option.value) === tag)?.label ?? tag}
                </Badge>
            ))}
        </span>
    );
}

/** What a URL embeds: its thumbnail and title, linked to it. */
export function EmbedDisplay({ value }: DisplayProps) {
    if (
        value === null ||
        typeof value !== 'object' ||
        typeof (value as { url?: unknown }).url !== 'string'
    ) {
        return <EmptyValue />;
    }
    const { url, title, thumbnailUrl } = value as {
        url: string;
        title?: unknown;
        thumbnailUrl?: unknown;
    };
    return (
        <a className={`${styles.link} ${styles.media}`} href={url} target="_blank" rel="noreferrer">
            {typeof thumbnailUrl === 'string' ? (
                <img className={styles.thumbnail} src={thumbnailUrl} alt="" loading="lazy" />
            ) : null}
            <span className={styles.text} data-clamp="">
                {typeof title === 'string' ? title : url.replace(/^https?:\/\//, '')}
            </span>
        </a>
    );
}

/** A place: its address, or its coordinates. */
export function LocationDisplay({ value }: DisplayProps) {
    const intl = usePanneauIntl();
    if (value === null || typeof value !== 'object') {
        return <EmptyValue />;
    }
    const { lat, lng, address } = value as { lat?: unknown; lng?: unknown; address?: unknown };
    if (typeof address === 'string' && address !== '') {
        return (
            <span className={styles.text} data-clamp="">
                {address}
            </span>
        );
    }
    if (typeof lat !== 'number' || typeof lng !== 'number') {
        return <EmptyValue />;
    }
    const format = (number: number) => intl.formatNumber(number, { maximumFractionDigits: 5 });
    return (
        <span className={styles.number}>
            {format(lat)}, {format(lng)}
        </span>
    );
}

/** An address on one line, in the order of its country, after the flag of its country. */
export function AddressDisplay({ value }: DisplayProps) {
    const intl = usePanneauIntl();
    if (!isAddress(value)) {
        return <EmptyValue />;
    }
    const text = formatAddress(value, intl.locale);
    const country = typeof value.country === 'string' ? value.country : '';
    if (text === '' && !isCountryCode(country)) {
        return <EmptyValue />;
    }
    return (
        <span className={styles.flagged}>
            {isCountryCode(country) ? (
                <span className={styles.flag} title={getCountryName(country, intl.locale)}>
                    {getCountryFlag(country)}
                </span>
            ) : null}
            <span className={styles.text} data-clamp="">
                {text !== '' ? text : getCountryName(country, intl.locale)}
            </span>
        </span>
    );
}

const LINK_ICONS = { url: Globe, page: FileText, email: Mail, tel: Phone, file: File };

/**
 * A link: the icon of its type, and its label in the user's locale, or its page or its URL. It
 * opens its URL when it has one, in a new tab when the link does.
 */
export function LinkDisplay({ value }: DisplayProps) {
    const intl = usePanneauIntl();
    if (!isLink(value)) {
        return <EmptyValue />;
    }
    const text = getLinkText(value, intl.locale);
    if (text === null) {
        return <EmptyValue />;
    }
    const icon = (
        <Icon icon={LINK_ICONS[value.type as keyof typeof LINK_ICONS] ?? Hash} size="sm" />
    );
    const url = typeof value.url === 'string' && value.url !== '' ? value.url : null;
    if (url === null) {
        return (
            <span className={styles.flagged}>
                {icon}
                <span className={styles.text} data-clamp="">
                    {text}
                </span>
            </span>
        );
    }
    return (
        <a
            className={`${styles.link} ${styles.flagged}`}
            href={url}
            {...(value.newTab === true ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
            {icon}
            {text}
        </a>
    );
}

/**
 * A swatch, with the color's code. A color of the field's palette (`settings.palette`) shows its
 * swatch and its label.
 */
export function ColorDisplay({ value, field }: DisplayProps) {
    if (typeof value !== 'string' || value === '') {
        return <EmptyValue />;
    }
    const entry = getColorPalette(field)?.find((candidate) => candidate.value === value);
    if (entry !== undefined) {
        const swatch = getSwatchColor(entry);
        return (
            <span className={styles.paletteColor}>
                <span
                    className={styles.swatch}
                    style={swatch !== null ? { backgroundColor: swatch } : undefined}
                    aria-hidden="true"
                />
                <span className={styles.text} data-clamp="">
                    {entry.label ?? entry.value}
                </span>
            </span>
        );
    }
    return (
        <span className={styles.color}>
            <span className={styles.swatch} style={{ backgroundColor: value }} aria-hidden="true" />
            {value}
        </span>
    );
}

/** The text of a media, a reference or a file: its label, name or file name. */
function mediaLabel(value: Record<string, unknown>): string {
    for (const key of ['label', 'name', 'filename']) {
        const text = value[key];
        if (typeof text === 'string' && text !== '') {
            return text;
        }
    }
    return '';
}

/** The thumbnail and the name of a media. */
function MediaEntry({ media }: { media: Record<string, unknown> }) {
    const source = getImageUrl(media);
    const label = mediaLabel(media);
    return (
        <span className={styles.media}>
            {source !== null ? (
                <img className={styles.thumbnail} src={source} alt="" loading="lazy" />
            ) : null}
            {label !== '' ? (
                <span className={styles.text} data-clamp="">
                    {label}
                </span>
            ) : null}
        </span>
    );
}

/**
 * A thumbnail and the name of a media, for `media` and `image` values: a media reference
 * (`{ id, label, media }`), or a media with its URLs. A cell shows the first one, details show
 * each of them.
 */
export function MediaDisplay({ value, variant }: DisplayProps) {
    if (variant === 'details') {
        const medias = (Array.isArray(value) ? value : [value]).filter(isRecord);
        if (medias.length === 0) {
            return <EmptyValue />;
        }
        if (medias.length === 1) {
            return <MediaEntry media={medias[0] as Record<string, unknown>} />;
        }
        return (
            <ul className={styles.medias}>
                {medias.map((media, index) => (
                    <li key={typeof media.id === 'string' ? media.id : index}>
                        <MediaEntry media={media} />
                    </li>
                ))}
            </ul>
        );
    }
    const media: unknown = Array.isArray(value) ? value[0] : value;
    if (!isRecord(media)) {
        return <EmptyValue />;
    }
    return <MediaEntry media={media} />;
}

/**
 * Stored files (`file` values): the thumbnail of an image, or an icon, and the name of each file,
 * linked to its URL.
 */
export function FileDisplay({ value }: DisplayProps) {
    const files = (Array.isArray(value) ? value : [value]).filter(isRecord);
    if (files.length === 0) {
        return <EmptyValue />;
    }
    return (
        <span className={styles.files}>
            {files.map((file, index) => {
                const image = getImageUrl(file);
                const name = mediaLabel(file);
                const content = (
                    <>
                        {image !== null ? (
                            <img className={styles.thumbnail} src={image} alt="" loading="lazy" />
                        ) : (
                            <Icon icon={File} size="sm" />
                        )}
                        <span className={styles.text} data-clamp="">
                            {name !== '' ? name : typeof file.url === 'string' ? file.url : ''}
                        </span>
                    </>
                );
                return typeof file.url === 'string' && file.url !== '' ? (
                    <a
                        key={index}
                        className={`${styles.link} ${styles.media}`}
                        href={file.url}
                        target="_blank"
                        rel="noreferrer"
                    >
                        {content}
                    </a>
                ) : (
                    <span key={index} className={styles.media}>
                        {content}
                    </span>
                );
            })}
        </span>
    );
}

const LoadedTelDisplay = lazyComponent(async () => (await import('./TelDisplay')).TelDisplay);

/**
 * Shows `fallback` in place of a display whose code didn't load, instead of taking the list down:
 * the display loads again the next time the list shows it. Other errors go up.
 */
class DisplayLoadBoundary extends Component<
    { fallback: ReactNode; children?: ReactNode },
    { failed: boolean }
> {
    override state = { failed: false };

    static getDerivedStateFromError(error: unknown) {
        if (error instanceof CodeLoadError) {
            return { failed: true };
        }
        throw error;
    }

    override render() {
        return this.state.failed ? this.props.fallback : this.props.children;
    }
}

/**
 * `tel` in the registry: the metadata of phone numbers loads with the first number shown (#346).
 * Until then, and if it doesn't load, the number shows as it is.
 */
function LazyTelDisplay(props: DisplayProps) {
    const text = <TextDisplay {...props} />;
    return (
        <DisplayLoadBoundary fallback={text}>
            <LoadedTelDisplay fallback={text} {...props} />
        </DisplayLoadBoundary>
    );
}

/**
 * The built-in displays, by name. A column's display is its `display`, its field's `display`, or
 * its field's type: field types are display names. Values without a known display are shown as
 * text.
 */
export const builtInDisplays: Readonly<Record<string, DisplayEntry>> = {
    text: TextDisplay,
    textarea: TextDisplay,
    slug: TextDisplay,
    richtext: RichTextDisplay,
    number: NumberDisplay,
    boolean: BooleanDisplay,
    date: DateDisplay,
    datetime: DateTimeDisplay,
    time: TimeDisplay,
    select: SelectDisplay,
    relation: RelationDisplay,
    url: UrlDisplay,
    email: EmailDisplay,
    color: ColorDisplay,
    media: MediaDisplay,
    image: MediaDisplay,
    file: FileDisplay,
    tel: LazyTelDisplay,
    range: NumberDisplay,
    duration: DurationDisplay,
    json: JsonDisplay,
    tags: TagsDisplay,
    embed: EmbedDisplay,
    location: LocationDisplay,
    country: CountryDisplay,
    region: RegionDisplay,
    address: AddressDisplay,
    link: LinkDisplay,
    daterange: DateRangeDisplay,
    money: MoneyDisplay,
};
