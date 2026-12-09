import { useQueries } from '@tanstack/react-query';
import { use, useId } from 'react';
import { Link } from 'react-aria-components';

import { can, usePanneau } from '@panneau/core';
import { resourceListQueryOptions, useDataAdapter } from '@panneau/data/query';
import type { FormPanelProps } from '@panneau/forms';
import { appMessages } from '@panneau/intl/internal';
import type { Definition, Filter, ListQuery, ListResponse, Resource } from '@panneau/protocol';
import {
    Alert,
    Badge,
    Button,
    EmptyState,
    Heading,
    LoadingRegion,
    Skeleton,
    Tile,
    TileGroup,
    useAsidePanelShown,
    usePanneauIntl,
} from '@panneau/ui';

import { listHref } from '../dashboard/widgetHelpers';
import styles from './UsagesPanel.module.css';
import { FormPageContext, useFormPage } from './formPage';
import { getItemPath } from './itemLinks';
import { getItemTitle } from './itemTitle';

/** How many items of each source the panel shows. */
export const USAGES_PER_SOURCE = 5;

/**
 * A place where an item can be used: a `relation` filter of another resource, on the resource of
 * the item. Its list, filtered on the item, holds the items that use it.
 */
export interface UsageSource {
    resource: Resource;
    filter: Filter;
}

/** The id of a source in the `sources` prop: `articles`, or `articles:author_id` for one filter. */
function matches(source: UsageSource, id: string): boolean {
    const [resource, filter] = id.split(':');
    return source.resource.id === resource && (filter === undefined || source.filter.id === filter);
}

/**
 * The sources of the usages of the items of a resource, from the definition: the `relation`
 * filters of the other resources that the user can list whose `resource` is this one. With
 * `only`, the sources it names, in its order (`articles`, or `articles:author_id`); a name that
 * matches none is ignored.
 */
export function getUsageSources(
    definition: Pick<Definition, 'resources'>,
    resource: string,
    only?: readonly string[],
): UsageSource[] {
    const sources = definition.resources
        .filter((candidate) => candidate.id !== resource && can(candidate.abilities, 'viewAny'))
        .flatMap((candidate) =>
            (candidate.list?.filters ?? [])
                .filter((filter) => filter.type === 'relation' && filter.resource === resource)
                .map((filter) => ({ resource: candidate, filter })),
        );
    if (only === undefined) {
        return sources;
    }
    return only
        .flatMap((id) => sources.filter((source) => matches(source, id)))
        .filter((source, index, list) => list.indexOf(source) === index);
}

/** The query of a source for an item: the items filtered on it, with their titles only. */
export function getUsageQuery(source: UsageSource, id: string): ListQuery {
    const { resource, filter } = source;
    return {
        filter: { [filter.id]: filter.multiple === true ? [id] : id },
        perPage: USAGES_PER_SOURCE,
        ...(resource.itemTitle !== undefined ? { fields: [resource.itemTitle] } : {}),
    };
}

/** The `sources` prop of the node, when it is a list of names. */
function readSources(value: unknown): string[] | undefined {
    return Array.isArray(value) && value.every((entry) => typeof entry === 'string')
        ? value
        : undefined;
}

interface UsagesPanelProps extends FormPanelProps {
    /** The sources to show, in their order: `articles`, or `articles:author_id`. */
    sources?: unknown;
}

/**
 * The `usages` panel of a form's sidebar: where its item is used. Its sources are the `relation`
 * filters of the other resources on the item's resource; each shows its count, its first items, and
 * a link to its list filtered on the item. Nothing is asked for until the panel shows, and nothing
 * for an item that isn't created yet.
 */
export function UsagesPanel({ form, sources }: UsagesPanelProps) {
    const intl = usePanneauIntl();
    const page = useFormPage();
    const newTab = use(FormPageContext)?.linksInNewTab === true;
    const { definition } = usePanneau();
    const shown = useAsidePanelShown();
    const adapter = useDataAdapter();
    const id = page?.item?.id;
    const list =
        page !== null && definition !== null
            ? getUsageSources(definition, page.resource.resource.id, readSources(sources))
            : [];
    const active = shown && id !== undefined;
    const results = useQueries({
        queries: list.map((source) => ({
            ...resourceListQueryOptions(
                adapter,
                source.resource.id,
                getUsageQuery(source, id ?? ''),
            ),
            enabled: active,
        })),
    });
    if (page === null) {
        return null;
    }
    if (form.mode === 'create') {
        return <p className={styles.note}>{intl.formatMessage(appMessages.usagesNotCreated)}</p>;
    }
    if (!shown) {
        return null;
    }
    if (list.length === 0) {
        return <EmptyState size="sm" title={intl.formatMessage(appMessages.usagesNone)} />;
    }
    if (id === undefined) {
        return <UsagesSkeleton count={list.length} />;
    }
    // One skeleton until every source has answered, or failed: the panel doesn't move under the
    // pointer while sources come in
    if (results.some((result) => result.data === undefined && result.error === null)) {
        return <UsagesSkeleton count={list.length} />;
    }
    if (results.every((result) => result.data !== undefined && result.data.data.length === 0)) {
        return <EmptyState size="sm" title={intl.formatMessage(appMessages.usagesNone)} />;
    }
    // Two sources of one resource are told apart by the labels of their filters
    const repeated = (source: UsageSource) =>
        list.filter((other) => other.resource.id === source.resource.id).length > 1;
    return (
        <div className={styles.sources}>
            {list.map((source, index) => {
                const result = results[index];
                // Its title, and its name in the middle of a sentence ("See all 12 articles")
                const name = (resource: string) =>
                    repeated(source)
                        ? intl.formatMessage(appMessages.usagesSourceWithFilter, {
                              resource,
                              filter: source.filter.label ?? source.filter.id,
                          })
                        : resource;
                const label = name(capitalize(source.resource.label.plural));
                const inline = name(source.resource.label.plural);
                if (result === undefined) {
                    return null;
                }
                return (
                    <UsageSourceBlock
                        key={`${source.resource.id}:${source.filter.id}`}
                        source={source}
                        label={label}
                        inline={inline}
                        itemId={id}
                        data={result.data}
                        error={result.error}
                        onRetry={() => void result.refetch()}
                        basePath={page.basePath}
                        locale={page.locale}
                        definition={definition ?? undefined}
                        newTab={newTab}
                    />
                );
            })}
        </div>
    );
}

function capitalize(text: string): string {
    return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}

interface UsageSourceBlockProps {
    source: UsageSource;
    label: string;
    /** Its name in a sentence, in lowercase. */
    inline: string;
    itemId: string;
    data: ListResponse | undefined;
    error: Error | null;
    onRetry: () => void;
    basePath: string;
    locale: string;
    definition: Definition | undefined;
    /** Links open in a new tab: in the panel over a page (decision 0110). */
    newTab: boolean;
}

/** One source: its label and count, its first items, and "See all" to its filtered list. */
function UsageSourceBlock({
    source,
    label,
    inline,
    itemId,
    data,
    error,
    onRetry,
    basePath,
    locale,
    definition,
    newTab,
}: UsageSourceBlockProps) {
    const intl = usePanneauIntl();
    const headingId = useId();
    if (data === undefined && error !== null) {
        return (
            <Alert
                tone="danger"
                title={intl.formatMessage(appMessages.usagesFailed, { source: label })}
                actions={
                    <Button size="sm" onPress={onRetry}>
                        {intl.formatMessage(appMessages.usagesRetry)}
                    </Button>
                }
            />
        );
    }
    if (data === undefined) {
        return null;
    }
    const items = data.data;
    if (items.length === 0) {
        return null;
    }
    const { meta } = data;
    const total = 'total' in meta && typeof meta.total === 'number' ? meta.total : undefined;
    const more =
        total !== undefined
            ? total > items.length
            : 'nextCursor' in meta && typeof meta.nextCursor === 'string';
    const href = listHref(
        source.resource.id,
        { filter: { [source.filter.id]: source.filter.multiple === true ? [itemId] : itemId } },
        basePath,
    );
    return (
        <section className={styles.source} aria-labelledby={headingId}>
            <Heading level={4} className={styles.heading}>
                <span id={headingId}>{label}</span>
                {total !== undefined ? (
                    <Badge
                        label={intl.formatMessage(appMessages.usagesCount, {
                            count: total,
                            singular: source.resource.label.singular,
                            plural: source.resource.label.plural,
                        })}
                    >
                        {total}
                    </Badge>
                ) : null}
            </Heading>
            <TileGroup className={styles.items}>
                {items.map((item) => (
                    <Tile
                        key={item.id}
                        size="sm"
                        title={
                            getItemTitle(item, source.resource.itemTitle, locale) ??
                            intl.formatMessage(appMessages.widgetUntitled, { id: item.id })
                        }
                        href={getItemPath(source.resource, item, basePath, '', definition)}
                        external={newTab}
                    />
                ))}
            </TileGroup>
            {more ? (
                <Link
                    href={href}
                    className={styles.seeAll}
                    {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                    {total !== undefined
                        ? intl.formatMessage(appMessages.usagesSeeAll, {
                              count: total,
                              source: inline,
                          })
                        : intl.formatMessage(appMessages.usagesSeeAllUncounted, { source: inline })}
                </Link>
            ) : null}
        </section>
    );
}

/** The shape of sources that load: a title and a few lines each. */
function UsagesSkeleton({ count }: { count: number }) {
    const intl = usePanneauIntl();
    return (
        <LoadingRegion
            label={intl.formatMessage(appMessages.usagesLoading)}
            className={styles.sources}
        >
            {Array.from({ length: count }, (_, index) => (
                <div key={index} className={styles.source}>
                    <Skeleton width="40%" />
                    <Skeleton width="90%" />
                    <Skeleton width="75%" />
                </div>
            ))}
        </LoadingRegion>
    );
}
