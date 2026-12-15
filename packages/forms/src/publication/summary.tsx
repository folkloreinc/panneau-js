import { useEffect, useState } from 'react';

import { type Form, useFormSelector } from '@panneau/core';
import { isEqual } from '@panneau/core/internal';
import type { Field, Option } from '@panneau/protocol';
import { getValue } from '@panneau/protocol/runtime';
import { Badge, type Tone, usePanneauIntl } from '@panneau/ui';

import { messages } from '../messages';

/*
 * The state of the publication of a form's item: in the `publication` component and panel, and on
 * the closed sidebar of a narrow form (#543), which shows it without the rest of the panel.
 */

export interface PublicationState {
    label: string;
    tone: Tone;
    /** "Published on Nov 3, 2026", or `null` without a date. */
    detail: string | null;
}

export function toDate(value: unknown): Date | null {
    if (typeof value !== 'string' || value === '') {
        return null;
    }
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

export interface PublicationNames {
    published: string;
    publishedAt: string;
    status: string;
}

/** The longest delay of `setTimeout()`: a later date sets a timer again when it ends. */
const MAX_DELAY = 2 ** 31 - 1;

/**
 * Now, which changes when `date` passes: a scheduled item becomes published while the form is
 * open. A timer set for the date, cleared when the date changes or the component goes away.
 */
function useNow(date: Date | null): number {
    const [now, setNow] = useState(() => Date.now());
    const time = date?.getTime() ?? null;
    useEffect(() => {
        if (time === null || time <= now) {
            return undefined;
        }
        const timer = setTimeout(
            () => setNow(Date.now()),
            Math.min(Math.max(time - Date.now(), 0), MAX_DELAY),
        );
        return () => clearTimeout(timer);
    }, [time, now]);
    return now;
}

/**
 * The state of the publication of the form's item, as it is saved: from the initial values of
 * the form, which follow the saved version. `unsaved` says that the publication fields have
 * changes, but not while the form saves them: Publish and Unpublish set them just before the
 * submit, which they don't leave to save. It renders again when these values change only.
 */
export function usePublicationSummary(
    form: Form,
    fields: ReadonlyMap<string, Field>,
    { published, publishedAt, status }: PublicationNames,
): {
    summary: PublicationState;
    live: boolean;
    unsaved: boolean;
    isPublished: unknown;
    statusValue: unknown;
} {
    const intl = usePanneauIntl();
    const isPublished = useFormSelector(form, (state) => getValue(state.initialValues, published));
    const date = toDate(
        useFormSelector(form, (state) => getValue(state.initialValues, publishedAt)),
    );
    const statusValue = useFormSelector(form, (state) => getValue(state.initialValues, status));
    const unsaved = useFormSelector(
        form,
        (state) =>
            state.status !== 'submitting' &&
            [published, publishedAt, status].some(
                (path) =>
                    !isEqual(getValue(state.values, path), getValue(state.initialValues, path)),
            ),
    );
    const now = useNow(date);
    const option: Option | undefined = fields
        .get(status)
        ?.options?.find((candidate) => String(candidate.value) === String(statusValue));
    const formatted = date !== null ? intl.formatDate(date, { dateStyle: 'medium' }) : null;
    const scheduled = date !== null && date.getTime() > now;
    const live = isPublished === true || (isPublished === undefined && date !== null);
    let summary: PublicationState;
    if (live && scheduled) {
        summary = {
            label: intl.formatMessage(messages.publication.scheduled),
            tone: 'info',
            detail:
                formatted !== null
                    ? intl.formatMessage(messages.publication.scheduledFor, { date: formatted })
                    : null,
        };
    } else if (live) {
        summary = {
            label: intl.formatMessage(messages.publication.published),
            tone: 'success',
            detail:
                formatted !== null
                    ? intl.formatMessage(messages.publication.publishedOn, { date: formatted })
                    : null,
        };
    } else {
        summary = {
            label: intl.formatMessage(messages.publication.unpublished),
            tone: 'neutral',
            detail: null,
        };
    }
    if (option !== undefined) {
        // The status of the site says more than the published flag: "Draft", "In review".
        summary = {
            ...summary,
            label: option.label,
            tone: (option.tone as Tone | undefined) ?? 'neutral',
        };
    }
    return { summary, live, unsaved, isPublished, statusValue };
}

/** The saved state, and apart from it, in the `warning` tone, that its fields have changes. */
export function PublicationBadges({
    summary,
    unsaved,
}: {
    summary: PublicationState;
    unsaved: boolean;
}) {
    const intl = usePanneauIntl();
    return (
        <>
            <Badge tone={summary.tone}>{summary.label}</Badge>
            {unsaved ? (
                <>
                    {' '}
                    <Badge tone="warning">{intl.formatMessage(messages.publication.unsaved)}</Badge>
                </>
            ) : null}
        </>
    );
}
