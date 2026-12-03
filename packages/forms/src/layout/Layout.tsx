import {
    type CSSProperties,
    type ComponentType,
    type ReactNode,
    createElement,
    use,
    useEffect,
    useId,
    useState,
} from 'react';

import {
    type Form,
    type WithDefinitionProps,
    selectErrorCount,
    selectVisible,
    useEntry,
    useFormSelector,
} from '@panneau/core';
import { getLayoutFieldNames, warnMissingEntry } from '@panneau/core/internal';
import { NestedField } from '@panneau/fields';
import { isWideField } from '@panneau/fields/internal';
import type { Field, LayoutNode } from '@panneau/protocol';
import { getFieldLabel } from '@panneau/protocol/runtime';
import {
    AsidePanel,
    Badge,
    Disclosure,
    Tab,
    TabList,
    TabPanel,
    Tabs,
    usePanneauIntl,
} from '@panneau/ui';
import { usePreference } from '@panneau/ui/internal';

import styles from '../Form.module.css';
import { useFormContext } from '../context';
import { cx } from '../cx';
import { messages } from '../messages';
import { BESIDE_ONLY_PANELS, PanelsContext } from '../panels/panels';
import { PublicationBadges, usePublicationSummary } from '../publication/summary';
import { ErrorSectionsContext, RevealContext } from '../reveal';

export interface LayoutProps {
    nodes: readonly LayoutNode[];
    fields: ReadonlyMap<string, Field>;
}

/** Whether a path belongs to one of the field names (`title.fr` to `title`). */
function containsPath(names: readonly string[], path: string): boolean {
    const name = path.split('.')[0];
    return name !== undefined && names.includes(name);
}

/** The count of errors of some fields, as a badge, or nothing. */
export function ErrorBadge({ form, names }: { form: Form; names: readonly string[] }) {
    const intl = usePanneauIntl();
    const count = useFormSelector(form, (state) => selectErrorCount(state, names));
    if (count === 0) {
        return null;
    }
    return (
        <Badge tone="danger" label={intl.formatMessage(messages.errorCount, { count })}>
            {count}
        </Badge>
    );
}

// Not `[]` in a component: the React Compiler doesn't memoize what is computed from an array made
// before a hook
const NO_NODES: readonly LayoutNode[] = [];

function TabsNode({ node, fields }: { node: LayoutNode; fields: ReadonlyMap<string, Field> }) {
    const form = useFormContext();
    const registry = use(RevealContext);
    const id = useId();
    const children = node.children ?? NO_NODES;
    // Which children are visible tabs, as a string (`101`): it only changes when one shows or hides
    const shown = useFormSelector(form, (state) =>
        children
            .map((child) => (child.type === 'tab' && selectVisible(state, child) ? '1' : '0'))
            .join(''),
    );
    const tabs = children.filter((_, index) => shown[index] === '1');
    const names = tabs.map((tab) => getLayoutFieldNames(tab.children ?? []));
    const [selected, setSelected] = useState<string>(`${id}-0`);

    useEffect(
        () =>
            registry.add((path) => {
                const index = names.findIndex((tabNames) => containsPath(tabNames, path));
                if (index !== -1) {
                    setSelected(`${id}-${index}`);
                }
            }),
        [registry, names, id],
    );

    return (
        <Tabs selectedKey={selected} onSelectionChange={(key) => setSelected(String(key))}>
            <TabList aria-label={node.label ?? tabs.map((tab) => tab.label ?? '').join(', ')}>
                {tabs.map((tab, index) => (
                    <Tab key={index} id={`${id}-${index}`}>
                        {tab.label} <ErrorBadge form={form} names={names[index] ?? []} />
                    </Tab>
                ))}
            </TabList>
            {tabs.map((tab, index) => (
                // Panels stay mounted: fields keep their state, and errors can be revealed.
                <TabPanel key={index} id={`${id}-${index}`} shouldForceMount>
                    <div className={styles.stack}>
                        <LayoutNodes nodes={tab.children ?? []} fields={fields} />
                    </div>
                </TabPanel>
            ))}
        </Tabs>
    );
}

function SectionNode({ node, fields }: { node: LayoutNode; fields: ReadonlyMap<string, Field> }) {
    const form = useFormContext();
    const registry = use(RevealContext);
    const errorSections = use(ErrorSectionsContext);
    const titleId = useId();
    const names = getLayoutFieldNames(node.children ?? []);
    const [expanded, setExpanded] = useState(node.collapsed !== true);

    // Opens to reveal a field, and after a failed save when it holds an error
    useEffect(() => {
        const open = (path: string) => {
            if (containsPath(names, path)) {
                setExpanded(true);
            }
        };
        const removeRevealer = registry.add(open);
        const removeOpener = errorSections.add(open);
        return () => {
            removeRevealer();
            removeOpener();
        };
    }, [registry, errorSections, names]);

    const content = (
        <>
            {node.description !== undefined ? (
                <p className={styles.sectionDescription}>{node.description}</p>
            ) : null}
            <div className={styles.stack}>
                <LayoutNodes nodes={node.children ?? []} fields={fields} />
            </div>
        </>
    );
    if (node.collapsible === true) {
        return (
            <div className={styles.section}>
                <Disclosure
                    title={node.label}
                    titleEnd={<ErrorBadge form={form} names={names} />}
                    isExpanded={expanded}
                    onExpandedChange={setExpanded}
                >
                    <div className={styles.stack}>{content}</div>
                </Disclosure>
            </div>
        );
    }
    return (
        <section
            className={styles.section}
            aria-labelledby={node.label !== undefined ? titleId : undefined}
        >
            {node.label !== undefined ? (
                <div className={styles.sectionHeader}>
                    <h3 id={titleId} className={styles.sectionTitle}>
                        {node.label} <ErrorBadge form={form} names={names} />
                    </h3>
                </div>
            ) : null}
            {content}
        </section>
    );
}

const PANEL_STATES = ['expanded', 'collapsed'] as const;

export interface SidebarNodeProps {
    node: LayoutNode;
    fields: ReadonlyMap<string, Field>;
    /** Where the browser remembers whether the panel is collapsed (`Form`'s `sidebarStorageKey`). */
    storageKey?: string | undefined;
}

/**
 * A `sidebar` node of a form layout: a panel of the form's aside (decision 0074). With a `label`,
 * the user can collapse it, unless `collapsible: false`, and the browser remembers it. It opens to
 * reveal a field, and after a failed save when it holds an error, as a section does. With a
 * `panel`, its component renders it, with its children (decision 0075).
 */
export function SidebarNode({ node, fields, storageKey }: SidebarNodeProps) {
    const form = useFormContext();
    const panels = use(PanelsContext);
    const registry = use(RevealContext);
    const errorSections = use(ErrorSectionsContext);
    const names = getLayoutFieldNames(node.children ?? []);
    const collapsible = node.label !== undefined && node.collapsible !== false;
    const [stored, setStored] = usePreference(
        collapsible && storageKey !== undefined && node.label !== undefined
            ? `${storageKey}-panel-${node.name ?? node.label}`
            : null,
        PANEL_STATES,
    );
    const [expanded, setExpanded] = useState(
        stored !== null ? stored === 'expanded' : node.collapsed !== true,
    );

    useEffect(() => {
        const open = (path: string) => {
            if (containsPath(names, path)) {
                setExpanded(true);
            }
        };
        const removeRevealer = registry.add(open);
        const removeOpener = errorSections.add(open);
        return () => {
            removeRevealer();
            removeOpener();
        };
    }, [registry, errorSections, names]);

    const content = (
        <div className={styles.stack}>
            {node.description !== undefined ? (
                <p className={styles.sectionDescription}>{node.description}</p>
            ) : null}
            <LayoutNodes nodes={node.children ?? []} fields={fields} />
        </div>
    );
    const Panel = node.panel !== undefined ? panels.get(node.panel) : undefined;
    if (node.panel !== undefined && Panel === undefined) {
        // Its children, in the panel
        warnMissingEntry('panels', node.panel);
    }
    const children = (node.children ?? []).length > 0 ? content : null;
    return (
        <AsidePanel
            isBesideOnly={node.panel !== undefined && BESIDE_ONLY_PANELS.has(node.panel)}
            title={node.label}
            titleEnd={
                node.label !== undefined ? <ErrorBadge form={form} names={names} /> : undefined
            }
            isCollapsible={collapsible}
            isExpanded={expanded}
            onExpandedChange={(next) => {
                setExpanded(next);
                setStored(next ? 'expanded' : 'collapsed');
            }}
        >
            {Panel !== undefined
                ? // A panel of the registry, looked up by name: not created during render.
                  createElement(Panel, { ...node.props, node, form, fields, children })
                : content}
        </AsidePanel>
    );
}

/**
 * What the sidebar of a form holds, by title, for its button before the form on a narrow screen
 * (#501): the title of each panel, or, for a panel without one, the titles of the sections and
 * the labels of the fields in it. Panels that show beside the form only, and those with nothing to
 * name (`actions`), give nothing.
 */
export function getSidebarTitles(
    nodes: readonly LayoutNode[],
    fields: ReadonlyMap<string, Field>,
): string[] {
    const titleOf = (node: LayoutNode): string[] => {
        if (node.type === 'field') {
            const field = node.name !== undefined ? fields.get(node.name) : undefined;
            return field !== undefined ? [getFieldLabel(field)] : [];
        }
        if (node.label !== undefined && node.label !== '') {
            return [node.label];
        }
        return (node.children ?? []).flatMap(titleOf);
    };
    return nodes
        .filter((node) => node.panel === undefined || !BESIDE_ONLY_PANELS.has(node.panel))
        .flatMap(titleOf);
}

/** The titles of a sidebar on its button, or nothing when it has none: its label then. */
export function sidebarSummary(
    nodes: readonly LayoutNode[],
    fields: ReadonlyMap<string, Field>,
): string | undefined {
    const titles = getSidebarTitles(nodes, fields);
    return titles.length > 0 ? titles.join(' · ') : undefined;
}

/** A string prop of a layout node, or its default. */
const stringProp = (node: LayoutNode, name: string, fallback: string) => {
    const value = node.props?.[name];
    return typeof value === 'string' ? value : fallback;
};

/**
 * The bar of a sidebar with a `publication` panel, closed before a narrow form (#543): the
 * panel's title, the state of the item with the badges of the panel, so that it reads without
 * opening anything, then the titles of the other panels, muted.
 */
export function PublicationSidebarSummary({
    node,
    nodes,
    form,
    fields,
}: {
    /** The `publication` panel. */
    node: LayoutNode;
    /** Every node of the sidebar. */
    nodes: readonly LayoutNode[];
    form: Form;
    fields: ReadonlyMap<string, Field>;
}) {
    const intl = usePanneauIntl();
    const { summary, unsaved } = usePublicationSummary(form, fields, {
        published: stringProp(node, 'published', 'published'),
        publishedAt: stringProp(node, 'publishedAt', 'published_at'),
        status: stringProp(node, 'status', 'status'),
    });
    const others = getSidebarTitles(
        nodes.filter((other) => other !== node),
        fields,
    );
    return (
        <span className={styles.sidebarSummary}>
            {/* Spaces between the parts, for the name of the button */}
            <span>{node.label ?? intl.formatMessage(messages.publication.title)}</span>{' '}
            <PublicationBadges summary={summary} unsaved={unsaved} />
            {others.length > 0 ? (
                <>
                    {' '}
                    <span className={styles.sidebarSummaryOthers}>{others.join(' · ')}</span>
                </>
            ) : null}
        </span>
    );
}

declare module '@panneau/core' {
    interface PluginKinds {
        /** Components of `component` nodes of form layouts, by the node's `component`. */
        components: ComponentType<WithDefinitionProps<LayoutComponentProps>>;
    }
}

/** What the component of a `component` node of a form layout gets, with the node's `props`. */
export interface LayoutComponentProps {
    node: LayoutNode;
    form: Form;
    /** The fields of the form, by name. */
    fields: ReadonlyMap<string, Field>;
    /** The node's children, rendered: the fields a component frames (decision 0065). */
    children: ReactNode;
}

/**
 * A `component` node: the plugin's component, with the node's children rendered. Without the
 * plugin, the children show as in a column, so that the fields the node frames stay in the form
 * (decision 0065).
 */
function ComponentNode({ node, fields }: { node: LayoutNode; fields: ReadonlyMap<string, Field> }) {
    const form = useFormContext();
    const Component = useEntry('components', node.component);
    const children =
        node.children !== undefined && node.children.length > 0 ? (
            <div className={styles.stack}>
                <LayoutNodes nodes={node.children} fields={fields} />
            </div>
        ) : null;
    if (Component === undefined) {
        return children;
    }
    // A component of the plugin registry, looked up by name: not created during render.
    return createElement(Component, { ...node.props, node, form, fields, children });
}

/** A field at the top of the form: the form's values are the object it belongs to. */
function FieldNode({ field }: { field: Field }) {
    const form = useFormContext();
    const values = useFormSelector(form, (state) => state.values);
    return <NestedField field={field} path={field.name} parentValue={values} />;
}

function LayoutNodeView({
    node,
    fields,
}: {
    node: LayoutNode;
    fields: ReadonlyMap<string, Field>;
}) {
    const form = useFormContext();
    const visible = useFormSelector(form, (state) => selectVisible(state, node));
    if (!visible) {
        return null;
    }
    switch (node.type) {
        case 'field': {
            const field = node.name !== undefined ? fields.get(node.name) : undefined;
            return field !== undefined ? <FieldNode field={field} /> : null;
        }
        case 'row':
            return (
                <div className={styles.row}>
                    {(node.children ?? []).map((child, index) => (
                        <div
                            key={index}
                            className={styles.cell}
                            style={{ '--_panneau-span': child.width ?? 12 } as CSSProperties}
                        >
                            <LayoutNodeView node={child} fields={fields} />
                        </div>
                    ))}
                </div>
            );
        case 'tabs':
            return <TabsNode node={node} fields={fields} />;
        case 'section':
            return <SectionNode node={node} fields={fields} />;
        case 'text':
            return <p className={styles.text}>{node.text ?? node.label}</p>;
        case 'component':
            return <ComponentNode node={node} fields={fields} />;
        default:
            // `column`, a `tab` or a `sidebar` out of place, and unknown containers.
            return (
                <div className={styles.stack}>
                    <LayoutNodes nodes={node.children ?? []} fields={fields} />
                </div>
            );
    }
}

/** Renders layout nodes in order. */
export function LayoutNodes({ nodes, fields }: LayoutProps): ReactNode {
    return nodes.map((node, index) => <LayoutNodeView key={index} node={node} fields={fields} />);
}

/**
 * Fields that the layout doesn't place, in columns: short fields side by side, wide ones
 * (`isWideField()`) on their own row.
 */
export function FieldFlow({ nodes, fields }: LayoutProps): ReactNode {
    return (
        <div className={styles.flow}>
            {nodes.map((node, index) => {
                const field = node.name !== undefined ? fields.get(node.name) : undefined;
                return (
                    <div
                        key={index}
                        className={cx(
                            styles.flowCell,
                            (field === undefined || isWideField(field)) && styles.flowWide,
                        )}
                    >
                        <LayoutNodeView node={node} fields={fields} />
                    </div>
                );
            })}
        </div>
    );
}
