import { useEffect, useId, useRef } from 'react';

import { type Form, definePlugin, useFormSelector } from '@panneau/core';
import { isEqual } from '@panneau/core/internal';
import type { Field } from '@panneau/protocol';
import { getValue } from '@panneau/protocol/runtime';
import { Button, usePanneauIntl } from '@panneau/ui';

import styles from '../Form.module.css';
import type { LayoutComponentProps } from '../layout/Layout';
import { messages } from '../messages';
import type { FormPanelProps } from '../panels/panels';
import { PublicationBadges, toDate, usePublicationSummary } from './summary';

export interface PublicationProps extends LayoutComponentProps {
    /** The field that says whether the item is published, a `boolean`. Defaults to `published`. */
    published?: string;
    /** The field of the publication date, a `date` or a `datetime`. Defaults to `published_at`. */
    publishedAt?: string;
    /** The field of the status, a `select` whose options have tones. Defaults to `status`. */
    status?: string;
}

/**
 * The publication of an item (decision 0065): a `component` node of the form layout that frames
 * the fields of its children (whether it is published, its date, its status) under a summary of
 * the state, `Published`, `Scheduled` or `Not published`, with its date. A status with an option
 * gives the state its label and tone. The fields stay at the top of the resource, where lists can
 * filter and sort them.
 *
 * ```jsonc
 * { "type": "component", "component": "publication", "children": [
 *     { "type": "field", "name": "published" },
 *     { "type": "field", "name": "published_at" },
 *     { "type": "field", "name": "status" }
 * ] }
 * ```
 */
export function Publication({
    node,
    form,
    fields,
    children,
    published = 'published',
    publishedAt = 'published_at',
    status = 'status',
}: PublicationProps) {
    const intl = usePanneauIntl();
    const titleId = useId();
    const { summary, unsaved } = usePublicationSummary(form, fields, {
        published,
        publishedAt,
        status,
    });
    return (
        <section className={styles.section} aria-labelledby={titleId}>
            <div className={styles.sectionHeader}>
                <h3 id={titleId} className={styles.sectionTitle}>
                    {node.label ?? intl.formatMessage(messages.publication.title)}
                    <PublicationBadges summary={summary} unsaved={unsaved} />
                </h3>
                {summary.detail !== null ? (
                    <p className={styles.sectionDescription}>{summary.detail}</p>
                ) : null}
            </div>
            {children}
        </section>
    );
}

export interface PublicationPanelProps extends FormPanelProps {
    /** The field that says whether the item is published, a `boolean`. Defaults to `published`. */
    published?: string;
    /** The field of the publication date, a `date` or a `datetime`. Defaults to `published_at`. */
    publishedAt?: string;
    /** The field of the status, a `select`. Defaults to `status`. */
    status?: string;
    /** The status that Publish sets, without a `published` field. Defaults to `published`. */
    publishedStatus?: string;
    /** The status that Unpublish sets, without a `published` field. Defaults to `draft`. */
    draftStatus?: string;
}

/** Now, as the value of a `date` field (`2026-11-09`, local) or of a `datetime` one (ISO). */
function nowValue(field: Field): string {
    const date = new Date();
    if (field.type === 'date') {
        const pad = (value: number) => String(value).padStart(2, '0');
        return `${String(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    }
    return date.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

/**
 * Follows the submit that the press of Publish or Unpublish starts (the button submits the form):
 * when it doesn't succeed (invalid values, a `422`, a conflict, an error), the publication values
 * go back to what they were before the press, and the other edits stay. A change of these values
 * before the submit starts ends the follow, as does the next press or the unmount.
 */
function followSubmit(
    form: Form,
    paths: readonly string[],
    before: readonly unknown[],
    pending: { current: (() => void) | null },
) {
    const pressed = paths.map((path) => form.getValue(path));
    const { submitCount } = form.getState();
    let started = false;
    const stop = form.subscribe(() => {
        const state = form.getState();
        const values = paths.map((path) => getValue(state.values, path));
        // A submit starts by counting itself, and a successful one counts from 0 again
        started ||= state.status === 'submitting' || state.submitCount !== submitCount;
        if (!started) {
            if (!isEqual(values, pressed)) {
                end();
            }
            return;
        }
        if (state.status === 'submitting') {
            return;
        }
        end();
        if (state.status !== 'submitted' && isEqual(values, pressed)) {
            // Only what the press changed: a field the form doesn't have stays without a value
            paths.forEach((path, index) => {
                if (!isEqual(pressed[index], before[index])) {
                    form.setValue(path, before[index]);
                }
            });
        }
    });
    function end() {
        stop();
        if (pending.current === end) {
            pending.current = null;
        }
    }
    pending.current = end;
}

/**
 * The `publication` panel of a form's sidebar (decision 0075): the state of the item, as the
 * `publication` component shows it, its fields, and a Publish button, or Unpublish once it is
 * published, which sets the publication and saves. Publishing sets `published` to `true`, or else
 * the status to `publishedStatus`, and the date to now when it is empty. Without a `published`
 * field nor a status with the option, the panel has no button.
 */
export function PublicationPanel({
    form,
    fields,
    children,
    published = 'published',
    publishedAt = 'published_at',
    status = 'status',
    publishedStatus = 'published',
    draftStatus = 'draft',
}: PublicationPanelProps) {
    const intl = usePanneauIntl();
    const { summary, live, unsaved, isPublished, statusValue } = usePublicationSummary(
        form,
        fields,
        { published, publishedAt, status },
    );
    const isSubmitting = useFormSelector(form, (state) => state.status === 'submitting');
    const publishedField = fields.get(published);
    const statusField = fields.get(status);
    const dateField = fields.get(publishedAt);
    const hasStatus = (value: string) =>
        statusField?.options?.some((option) => String(option.value) === value) === true;
    const byFlag = publishedField !== undefined;
    const byStatus = !byFlag && hasStatus(publishedStatus);
    const isLive = byFlag
        ? isPublished === true
        : byStatus
          ? String(statusValue) === publishedStatus
          : live;
    // The submit of the last press, followed until it ends
    const pending = useRef<(() => void) | null>(null);
    useEffect(() => () => pending.current?.(), []);
    // Publish and Unpublish act on the saved state: the values they set differ from it, so the form
    // has changes to save, even without other edits.
    const toggle = () => {
        pending.current?.();
        const paths = [byFlag ? published : status, publishedAt];
        const before = paths.map((path) => form.getValue(path));
        if (byFlag) {
            form.setValue(published, !isLive);
        } else if (byStatus) {
            form.setValue(status, isLive ? draftStatus : publishedStatus);
        }
        if (!isLive && dateField !== undefined && toDate(form.getValue(publishedAt)) === null) {
            form.setValue(publishedAt, nowValue(dateField));
        }
        followSubmit(form, paths, before, pending);
    };
    return (
        <div className={styles.stack}>
            <div className={styles.publicationState}>
                <PublicationBadges summary={summary} unsaved={unsaved} />
                {summary.detail !== null ? (
                    <span className={styles.sectionDescription}>{summary.detail}</span>
                ) : null}
            </div>
            {children}
            {byFlag || byStatus ? (
                // A submit button: the form saves with the publication it just set
                <Button
                    type="submit"
                    tone={isLive ? 'neutral' : 'accent'}
                    appearance={isLive ? 'outline' : 'solid'}
                    isPending={isSubmitting}
                    onPress={toggle}
                >
                    {intl.formatMessage(
                        isLive ? messages.publication.unpublish : messages.publication.publish,
                    )}
                </Button>
            ) : null}
        </div>
    );
}

/** The `publication` layout component and panel, as a `@panneau/core` plugin. */
export const publicationPlugin = definePlugin({
    id: 'panneau.publication',
    components: { publication: Publication },
    panels: { publication: PublicationPanel },
});
