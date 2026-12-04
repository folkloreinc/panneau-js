import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { type ResolvedResource, usePanneau } from '@panneau/core';
import { getItemActions, getVisibleFields } from '@panneau/core/internal';
import { NotFoundError } from '@panneau/data';
import { queryKeys, useItemHeader, useResourceItem } from '@panneau/data/query';
import { appMessages } from '@panneau/intl/internal';
import { ItemDetails } from '@panneau/lists';
import type { Definition, RouteReference } from '@panneau/protocol';
import {
    ITEM_TYPE_KEY,
    PERIOD_PARAM,
    followsPeriod,
    getTypeFields,
} from '@panneau/protocol/runtime';
import { Alert, Button, Card, usePanneauIntl } from '@panneau/ui';

import { usePublishPage } from '../currentPage';
import { PeriodControl } from '../dashboard/PeriodControl';
import { useDashboardPeriod } from '../dashboard/period';
import { WidgetAvailabilityContext } from '../dashboard/widgetAvailability';
import { useDocumentTitle } from '../documentTitle';
import { DashboardGrid } from '../lazyPages';
import { getListPathBack } from '../listLocation';
import { navigate } from '../location';
import { capitalize } from '../navigation';
import { usePageParents } from '../pageRoute';
import { useRecordRecentItem } from '../recentItems';
import { routePath } from '../routes';
import { ErrorPage, getErrorPageKind } from './ErrorPage';
import { ItemActions } from './ItemActions';
import { PageHeader, PageLayout } from './PageHeader';
import { useItemActionRunner } from './itemActionRunner';
import { toDetailsColumns } from './itemDetails';
import { createLinkResolver } from './itemLinks';
import { getItemTitle } from './itemTitle';

export interface ResourceShowPageProps {
    definition: Definition;
    resolved: ResolvedResource;
    basePath: string;
    id: string;
    /** The path of a route reference of the definition, for `link` actions with a `route`. */
    resolveRoute?: (reference: RouteReference) => string | null;
}

/** A link with the `period` of the URL set to an option, or as it is without one. */
function withPeriod(href: string, option: string | null): string {
    if (option === null) {
        return href;
    }
    const [path = '', search = ''] = href.split('?');
    const params = new URLSearchParams(search);
    params.set(PERIOD_PARAM, option);
    return `${path}?${params.toString()}`;
}

/**
 * The page of an item, at its show route, for a resource with `"open": "show"` (decision 0123):
 * full width, in place of its list. Its header has the item's title, the way back to the list, the
 * item's actions and the period of the page; its body, the widgets of `show` in the grid of a
 * dashboard, then the item's fields, unless `show.fields` is `false`. While the item loads, the
 * title, the widgets and the fields draw their skeletons; an item that is missing or forbidden is
 * the not-found or the forbidden page. Widgets with data of their own ask for it under the item: a
 * widget refused for the item is hidden, and when a source fails, the page says once that the
 * numbers are unavailable.
 */
export function ResourceShowPage({
    definition,
    resolved,
    basePath,
    id,
    resolveRoute,
}: ResourceShowPageProps) {
    const intl = usePanneauIntl();
    const client = useQueryClient();
    const { router } = usePanneau();
    const { resource } = resolved;
    const locale = definition.locale;
    const show = resource.show ?? {};
    const widgets = show.widgets ?? [];
    // Without its fields, the page reads the header of the item alone: what its title and its
    // actions need, for an item that is costly to read whole
    const light = show.fields === false;
    const headerQuery = useItemHeader(resource.id, id, { enabled: light });
    const wholeQuery = useResourceItem(resource.id, light ? null : id);
    const itemQuery = light ? headerQuery : wholeQuery;
    const item = itemQuery.data;
    const title = getItemTitle(item, resource.itemTitle, locale) ?? item?.id ?? id;
    const plural = capitalize(resource.label.plural, locale);
    useDocumentTitle([item !== undefined ? title : null, plural]);
    // For the palette: its commands act on the item of the page (decision 0116)
    usePublishPage({ resource, item });
    useRecordRecentItem(
        basePath,
        item !== undefined ? { resource: resource.id, id, title, abilities: item.abilities } : null,
    );
    const period = useDashboardPeriod(show.period, router);
    // The way back to the list, with the period of the page when its summary offers it, so the
    // list and its item stay on the same days. Without the right to list the resource, none.
    const listPeriods = resource.summary?.period?.options ?? [];
    const routeParents = usePageParents();
    const parents = resolved.abilities.viewAny
        ? routeParents.map((parent, index) =>
              index === routeParents.length - 1
                  ? {
                        ...parent,
                        href: withPeriod(
                            parent.href,
                            period.option !== null && listPeriods.includes(period.option)
                                ? period.option
                                : null,
                        ),
                    }
                  : parent,
          )
        : [];
    const listHrefBack = getListPathBack(basePath, definition.user?.id, resource.id);
    // The widgets whose source is unavailable right now (a `503`)
    const [unavailable, setUnavailable] = useState<ReadonlySet<string>>(() => new Set());
    const [availability] = useState(() => ({
        report: (widget: string, isUnavailable: boolean) =>
            setUnavailable((current) => {
                if (current.has(widget) === isUnavailable) {
                    return current;
                }
                const next = new Set(current);
                if (isUnavailable) {
                    next.add(widget);
                } else {
                    next.delete(widget);
                }
                return next;
            }),
    }));
    // The actions of the item, as its panel and its form show them, but `show`: this page
    const { run, isSupported } = useItemActionRunner(resource, { basePath, locale });
    const actions =
        item !== undefined
            ? getItemActions(resource, item, 'panel', {
                  getLinkHref: createLinkResolver(resource, basePath, { resolveRoute }),
                  filter: isSupported,
              })
            : [];

    if (item === undefined && itemQuery.isError) {
        // In place of the page: the item is missing or forbidden, or the server failed
        return (
            <ErrorPage
                kind={getErrorPageKind(itemQuery.error)}
                homeHref={routePath({ name: 'home' }, basePath)}
                onRetry={() => void itemQuery.refetch()}
            />
        );
    }
    const fields =
        show.fields !== false
            ? toDetailsColumns(getVisibleFields(getTypeFields(resource, item?.[ITEM_TYPE_KEY])))
            : [];
    const header = (
        <PageHeader
            title={title}
            isLoading={item === undefined}
            parents={parents}
            actions={
                <>
                    {show.period !== undefined && widgets.length > 0 ? (
                        <PeriodControl
                            options={show.period.options}
                            value={period.option}
                            onChange={period.choose}
                            widgets={widgets}
                            following={widgets.filter((widget) => followsPeriod(widget))}
                        />
                    ) : null}
                    {item !== undefined && actions.length > 0 ? (
                        <ItemActions
                            resource={resource.id}
                            actions={actions}
                            item={item}
                            runAction={run}
                            onRun={(_action, outcome) => {
                                // An action that removed the item (`delete`) leaves its page:
                                // back to the list, unless its result went somewhere already.
                                if (
                                    outcome.status !== 'done' ||
                                    (outcome.result.redirect ?? null) !== null
                                ) {
                                    return;
                                }
                                void itemQuery.refetch().then(({ error }) => {
                                    if (error instanceof NotFoundError) {
                                        navigate(listHrefBack, { replace: true });
                                    }
                                });
                            }}
                        />
                    ) : null}
                </>
            }
        />
    );
    return (
        <PageLayout>
            {/* While the item loads, the skeleton of its title, in its heading, which says it loads:
                the heading stays mounted, so that the focus of a new route stays on it */}
            {header}
            {unavailable.size > 0 ? (
                <Alert tone="warning">
                    <p>{intl.formatMessage(appMessages.widgetsUnavailable)}</p>
                    <Button
                        size="sm"
                        onPress={() =>
                            void client.refetchQueries({
                                queryKey: [...queryKeys.item(resource.id, id), 'widgets'],
                                // Those of the period shown, not those of others in the cache
                                type: 'active',
                            })
                        }
                    >
                        {intl.formatMessage(appMessages.retry)}
                    </Button>
                </Alert>
            ) : null}
            {widgets.length > 0 ? (
                <WidgetAvailabilityContext value={availability}>
                    <DashboardGrid
                        widgets={widgets}
                        item={{ resource: resource.id, id }}
                        period={period.period}
                        definition={definition}
                        basePath={basePath}
                    />
                </WidgetAvailabilityContext>
            ) : null}
            {fields.length > 0 ? (
                // Under the widgets, the item's fields as its panel shows them
                <Card
                    {...(widgets.length > 0 && {
                        title: intl.formatMessage(appMessages.details),
                        headingLevel: 2,
                    })}
                >
                    <ItemDetails item={item} columns={fields} />
                </Card>
            ) : null}
        </PageLayout>
    );
}
