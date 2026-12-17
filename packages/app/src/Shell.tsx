import { useQueryClient } from '@tanstack/react-query';
import { type ComponentType, createElement, useEffect, useState } from 'react';
import { RouterProvider } from 'react-aria-components';

import { ActionRunnerProvider } from '@panneau/actions';
import {
    type PageProps as CorePageProps,
    LeaveGuardsProvider,
    useEntry,
    usePanneau,
} from '@panneau/core';
import {
    canViewPage,
    createLeaveGuards,
    findResource,
    getOpenMode,
    resolveResource,
} from '@panneau/core/internal';
import { invalidateActionResult, useDataAdapter } from '@panneau/data/query';
import { appMessages } from '@panneau/intl/internal';
import type { Definition } from '@panneau/protocol';
import {
    IDS_FILTER,
    getCreatableTypes,
    getResourceType,
    hasResourceTypes,
    toSearchParams,
} from '@panneau/protocol/runtime';
import { Alert, usePanneauIntl, useToast } from '@panneau/ui';
import { useToastNavigate } from '@panneau/ui/internal';

import { CurrentPageProvider } from './currentPage';
import { DocumentTitle } from './documentTitle';
import { canStartFlow, findFlow, getFlowPath } from './flows/flows';
import { markFlowLaunch } from './flows/origin';
import { useFlowOrigins } from './flows/useFlowOrigins';
import { getInterfaceLocales, withNext } from './interfaceLocales';
import { AccountPage, Dashboard, FlowRoutePage } from './lazyPages';
import { loadPage, navigate, setHistoryGuard, usePathname } from './location';
import { PageRouteContext } from './pageRoute';
import { ContextPage } from './pages/ContextPage';
import { ErrorPage } from './pages/ErrorPage';
import { HomePage } from './pages/HomePage';
import { PageErrorBoundary } from './pages/PageErrorBoundary';
import { RelatedItemPanelHost } from './pages/RelatedItemPanelHost';
import { ResourceFormPage } from './pages/ResourceFormPage';
import { ResourceListPage } from './pages/ResourceListPage';
import { ResourceShowPage } from './pages/ResourceShowPage';
import { ResourceTypesPage } from './pages/ResourceTypesPage';
import type { RelatedItemRequests } from './relatedItems';
import { resolveRoute } from './routeReference';
import { type AppRoute, matchRoute, routePath } from './routes';
import { AppLayout } from './shell/AppLayout';
import { DockLayout } from './shell/DockLayout';
import { PluginShortcuts } from './shell/PluginShortcuts';
import type { ColorSchemePreference } from './shell/UserMenu';
import type { DensityChoice } from './shell/density';
import { useFavicon } from './shell/favicon';

export interface ShellProps {
    definition: Definition;
    basePath: string;
    colorScheme: ColorSchemePreference;
    onColorSchemeChange: (scheme: ColorSchemePreference) => void;
    /** The user's density, and how to keep it: without it, no choice (decision 0104). */
    density?: DensityChoice | undefined;
    onDensityChange?: ((density: DensityChoice) => void) | undefined;
    /** Logs the user out. Without it, the shell offers no logout. */
    onLogOut?: () => Promise<void> | void;
    /** The items that relation fields create, in a panel over the page (decision 0110). */
    relatedItems?: RelatedItemRequests | undefined;
}

interface PageProps {
    definition: Definition;
    basePath: string;
}

/**
 * The built-in pages (decision 0097), which plugins can replace: the `dashboard`, the widgets of
 * the page (decisions 0064 and 0084). On the home page, those of `definition.dashboard` without
 * its own, or the list of the resources without any.
 */
export const builtInPages: Readonly<Record<string, ComponentType<CorePageProps>>> = {
    dashboard: ({ id, definition, basePath, params }) => (
        <Dashboard definition={definition} basePath={basePath} page={id} params={params} />
    ),
};

/**
 * A page of the definition's `pages`: the component of a plugin or a built-in one, with the
 * page's props, its id, the definition, the base path and the values of its `params` from the
 * path.
 */
function DefinitionPage({
    id,
    page,
    definition,
    basePath,
    params = {},
}: PageProps & {
    /** The id of the page in `pages`. */
    id: string;
    page: NonNullable<Definition['pages']>[string];
    /** The values of the page's `params`, from its path. */
    params?: Record<string, string>;
}) {
    const intl = usePanneauIntl();
    const Component = useEntry('pages', page.component, { builtIn: builtInPages });
    const props: CorePageProps = { id, definition, basePath, params };
    // Before the page: a page that sets its own title sets it last
    return (
        <>
            <DocumentTitle parts={[page.label]} />
            {Component !== undefined ? (
                createElement(Component, { ...page.props, ...props })
            ) : (
                <Alert tone="warning">{intl.formatMessage(appMessages.missingPage)}</Alert>
            )}
        </>
    );
}

function Page({ definition, basePath, route }: PageProps & { route: AppRoute }) {
    // A required param of the context without a value: every route asks for it (decision 0045)
    if (
        definition.context?.params.some(
            ({ required, value }) => required === true && (value ?? null) === null,
        ) === true
    ) {
        return <ContextPage />;
    }
    const homeHref = routePath({ name: 'home' }, basePath);
    const notFound = <ErrorPage kind="not-found" homeHref={homeHref} />;
    // A route the user can't open: a resource in the definition, a page, the create route
    // (decision 0046)
    const forbidden = <ErrorPage kind="forbidden" homeHref={homeHref} />;
    switch (route.name) {
        case 'home': {
            // `pages.home` of the definition, or the list of the resources (decision 0019), also
            // when the user can't open `pages.home` (decision 0046)
            const page = definition.pages?.home;
            return page !== undefined && canViewPage(page) ? (
                <DefinitionPage id="home" page={page} definition={definition} basePath={basePath} />
            ) : (
                <HomePage definition={definition} basePath={basePath} />
            );
        }
        case 'not-found':
            return notFound;
        case 'account':
            return definition.auth?.account === true ? (
                <AccountPage definition={definition} />
            ) : (
                notFound
            );
        case 'flow':
        case 'flow.run': {
            // A flow of the definition (decision 0132): its run belongs to the user, who may open
            // it after losing the right to start it
            const flow = findFlow(definition, route.flow);
            if (flow === undefined) {
                return notFound;
            }
            if (route.name === 'flow' && !canStartFlow(flow)) {
                return forbidden;
            }
            return (
                <FlowRoutePage
                    key={flow.id}
                    definition={definition}
                    basePath={basePath}
                    flow={flow}
                    route={route.name === 'flow.run' ? route : {}}
                />
            );
        }
        case 'page': {
            const page = definition.pages?.[route.page];
            const names = page?.params ?? [];
            const segments = route.segments ?? [];
            // A page takes exactly the segments of its `params`.
            if (page === undefined || segments.length !== names.length) {
                return notFound;
            }
            if (!canViewPage(page)) {
                return forbidden;
            }
            return (
                <DefinitionPage
                    key={segments.join('/')}
                    id={route.page}
                    page={page}
                    definition={definition}
                    basePath={basePath}
                    params={Object.fromEntries(
                        names.map((name, index) => [name, segments[index] ?? '']),
                    )}
                />
            );
        }
        default: {
            const resource = findResource(definition, route.resource);
            if (resource === undefined) {
                return notFound;
            }
            const resolved = resolveResource(resource);
            // The page of an item, full width, in place of its list (decision 0123): the item's
            // own `view` decides, through its request, not the right to list the resource
            if (route.name === 'resource.show' && getOpenMode(resource) === 'show') {
                return (
                    <ResourceShowPage
                        key={`${resource.id}/${route.id}`}
                        definition={definition}
                        resolved={resolved}
                        basePath={basePath}
                        id={route.id}
                        resolveRoute={(reference) => resolveRoute(definition, basePath, reference)}
                    />
                );
            }
            if (route.name === 'resource.index' || route.name === 'resource.show') {
                // The show route is the list with the item's details in a panel: the same page,
                // so the list keeps its state while the panel opens, closes or changes item.
                return resolved.abilities.viewAny ? (
                    <ResourceListPage
                        key={resource.id}
                        resolved={resolved}
                        basePath={basePath}
                        locale={definition.locale}
                        selectedId={route.name === 'resource.show' ? route.id : null}
                        resolveRoute={(reference) => resolveRoute(definition, basePath, reference)}
                    />
                ) : (
                    forbidden
                );
            }
            if (route.name === 'resource.create' && !resolved.abilities.create) {
                return forbidden;
            }
            // A new item of a resource with types has the type of its route (decision 0077):
            // without one, the user chooses it, unless there's a single type to create.
            let type: string | undefined;
            if (route.name === 'resource.create' && hasResourceTypes(resource)) {
                const creatable = getCreatableTypes(resource);
                const chosen =
                    route.type !== undefined
                        ? getResourceType(resource, route.type)
                        : creatable.length === 1
                          ? creatable[0]
                          : undefined;
                if (route.type === undefined && chosen === undefined) {
                    return (
                        <ResourceTypesPage
                            key={resource.id}
                            resolved={resolved}
                            basePath={basePath}
                        />
                    );
                }
                if (chosen === undefined) {
                    return notFound;
                }
                if (chosen.abilities?.create === false) {
                    return forbidden;
                }
                type = chosen.id;
            } else if (route.name === 'resource.create' && route.type !== undefined) {
                return notFound;
            }
            return (
                <ResourceFormPage
                    key={`${resource.id}/${route.name === 'resource.create' ? `create/${type ?? ''}` : route.id}`}
                    definition={definition}
                    resolved={resolved}
                    basePath={basePath}
                    id={route.name === 'resource.create' ? null : route.id}
                    type={type}
                    resolveRoute={(reference) => resolveRoute(definition, basePath, reference)}
                />
            );
        }
    }
}

/**
 * The app shell: the layout with its sidebar, or its dock when the definition's theme asks for it,
 * and the page of the current route. Links go
 * through the history of the browser without reloading the page, and actions run through the
 * adapter, refreshing what their result changed. Leaving a page with unsaved changes, by a link
 * or by going back or forward, asks first.
 */
export function Shell({
    definition,
    basePath,
    colorScheme,
    onColorSchemeChange,
    density,
    onDensityChange,
    onLogOut,
    relatedItems,
}: ShellProps) {
    const intl = usePanneauIntl();
    const toasts = useToast();
    const { router } = usePanneau();
    const pathname = usePathname();
    const queryClient = useQueryClient();
    const adapter = useDataAdapter();
    const route = matchRoute(pathname, basePath) ?? { name: 'not-found' };
    useFavicon(pathname);
    // Where flows are started, and the runs of flows that can't be resumed, left (decision 0132)
    useFlowOrigins(definition, route, pathname);
    // The navigation in a sidebar, or in a dock at the bottom (decision 0076)
    const Layout = definition.theme?.navigation === 'dock' ? DockLayout : AppLayout;
    // Forms with unsaved changes guard leaving their page
    const [guards] = useState(createLeaveGuards);
    useEffect(() => setHistoryGuard(guards), [guards]);
    // Paths outside the app (a link to the site) load their page: the browser guards them.
    const go = (href: string) => {
        const url = new URL(href, window.location.href);
        if (url.origin === window.location.origin && matchRoute(url.pathname, basePath) !== null) {
            void guards.confirmLeave().then((leave) => {
                if (leave) {
                    navigate(`${url.pathname}${url.search}${url.hash}`);
                }
            });
        } else {
            window.location.assign(url);
        }
    };
    // The links of toasts, which render in the root, above the RouterProvider below
    useToastNavigate(go);
    // Like leaving the page: unsaved changes ask first.
    const logOut =
        onLogOut !== undefined
            ? () => {
                  void guards.confirmLeave().then(async (leave) => {
                      if (!leave) {
                          return;
                      }
                      try {
                          await onLogOut();
                      } catch {
                          toasts.show({
                              title: intl.formatMessage(appMessages.logOutError),
                              tone: 'danger',
                          });
                      }
                  });
              }
            : undefined;
    // A full navigation to the backend's switch, which comes back here (decision 0083). The
    // browser guards unsaved changes, as for other pages outside the app.
    const switchLocale =
        getInterfaceLocales(definition).length > 0
            ? (locale: string) => {
                  const target = definition.interfaceLocales?.find(
                      (option) => option.locale === locale,
                  );
                  if (target !== undefined && locale !== definition.locale) {
                      const { pathname: path, search, hash } = window.location;
                      loadPage(withNext(target.url, `${path}${search}${hash}`));
                  }
              }
            : undefined;
    return (
        <LeaveGuardsProvider guards={guards}>
            <RouterProvider navigate={go}>
                <ActionRunnerProvider
                    adapter={adapter}
                    locales={definition.locales}
                    onResult={(result, { resource, target }) =>
                        invalidateActionResult(queryClient, resource, result, target.selection)
                    }
                    // "Show" in the toast of a run: the list of the resource, filtered on the items
                    // it changed (decision 0069). On that list already, its router changes its query.
                    onShowItems={(resource, ids) => {
                        const path = routePath({ name: 'resource.index', resource }, basePath);
                        const search = toSearchParams({
                            filter: { [IDS_FILTER]: [...ids] },
                        }).toString();
                        if (router !== null && window.location.pathname === path) {
                            router.setSearch(search);
                        } else {
                            go(`${path}?${search}`);
                        }
                    }}
                    // A `flow` action (decision 0132): the route of its flow, which starts it or
                    // offers to continue the open run; "Done" comes back to the list
                    onStartFlow={(flow, { resource }) => {
                        markFlowLaunch(flow, { resource, from: 'action' });
                        const path = getFlowPath(basePath, flow);
                        go(path);
                        return path;
                    }}
                    onNavigate={(to, { newTab = false } = {}) => {
                        const path =
                            typeof to === 'string' ? to : resolveRoute(definition, basePath, to);
                        if (path !== null && newTab) {
                            // In the click: a new tab leaves this page, and its changes, as they are
                            window.open(path, '_blank', 'noopener,noreferrer');
                        } else if (path !== null) {
                            go(path);
                        }
                    }}
                >
                    <CurrentPageProvider route={route.name}>
                        <Layout
                            definition={definition}
                            basePath={basePath}
                            route={route}
                            colorScheme={colorScheme}
                            onColorSchemeChange={onColorSchemeChange}
                            density={density}
                            onDensityChange={onDensityChange}
                            onLogOut={logOut}
                            onLocaleChange={switchLocale}
                        >
                            <PluginShortcuts definition={definition} />
                            <PageErrorBoundary
                                homeHref={routePath({ name: 'home' }, basePath)}
                                path={pathname}
                            >
                                <PageRouteContext value={{ route, basePath }}>
                                    <Page
                                        definition={definition}
                                        basePath={basePath}
                                        route={route}
                                    />
                                </PageRouteContext>
                            </PageErrorBoundary>
                        </Layout>
                    </CurrentPageProvider>
                    {relatedItems !== undefined ? (
                        <RelatedItemPanelHost
                            requests={relatedItems}
                            definition={definition}
                            basePath={basePath}
                        />
                    ) : null}
                </ActionRunnerProvider>
            </RouterProvider>
        </LeaveGuardsProvider>
    );
}
