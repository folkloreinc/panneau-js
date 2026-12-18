import { Link } from 'react-aria-components';

import type { WidgetProps } from '@panneau/core';
import { appMessages } from '@panneau/intl/internal';
import type { ListWidgetData, Widget } from '@panneau/protocol';
import { isExternalUrl } from '@panneau/protocol/runtime';
import { Badge, Card, EmptyState, Tile, TileGroup, type Tone, usePanneauIntl } from '@panneau/ui';

import styles from '../Dashboard.module.css';

/** Whether a URL is on another origin than the admin's: it opens in a new tab. */
function isOtherOrigin(url: string): boolean {
    if (!isExternalUrl(url)) {
        return false;
    }
    try {
        return new URL(url, window.location.href).origin !== window.location.origin;
    } catch {
        return false;
    }
}

function ListBody({ widget, data }: { widget: Widget; data: ListWidgetData }) {
    const intl = usePanneauIntl();
    const url = data.url ?? undefined;
    // `settings.wrap`: the whole description of each item, instead of one line
    const descriptionLines = widget.settings?.wrap === true ? 'all' : 1;
    return (
        <Card
            title={widget.label}
            className={styles.widget}
            footer={
                url !== undefined ? (
                    <Link href={url} className={styles.seeAll}>
                        {intl.formatMessage(appMessages.widgetSeeAll)}
                    </Link>
                ) : undefined
            }
        >
            {data.items.length === 0 ? (
                <EmptyState
                    size="sm"
                    title={data.empty ?? intl.formatMessage(appMessages.widgetEmpty)}
                />
            ) : (
                <TileGroup className={styles.items}>
                    {data.items.map((item, index) => {
                        const meta = item.meta ?? null;
                        const badge = item.badge ?? null;
                        const href = item.url ?? undefined;
                        return (
                            <Tile
                                key={index}
                                size="sm"
                                title={item.title}
                                description={
                                    // On one line, cut: its whole text is its tooltip
                                    typeof item.description === 'string' &&
                                    descriptionLines === 1 ? (
                                        <span title={item.description}>{item.description}</span>
                                    ) : (
                                        item.description
                                    )
                                }
                                descriptionLines={descriptionLines}
                                href={href}
                                external={href !== undefined && isOtherOrigin(href)}
                                actions={
                                    meta !== null || badge !== null ? (
                                        <>
                                            {meta !== null ? (
                                                <span className={styles.itemMeta}>{meta}</span>
                                            ) : null}
                                            {badge !== null ? (
                                                <Badge tone={(badge.tone ?? 'neutral') as Tone}>
                                                    {badge.label}
                                                </Badge>
                                            ) : null}
                                        </>
                                    ) : undefined
                                }
                            />
                        );
                    })}
                </TileGroup>
            )}
        </Card>
    );
}

/**
 * The `list` widget (decision 0097): items of a resource, with links to them, those on another
 * site in a new tab, and their descriptions on one line, or whole with `settings.wrap`. Its data is checked
 * against the protocol's schema of `list` before it gets it.
 */
export function ListWidget({ widget, data }: WidgetProps) {
    return <ListBody widget={widget} data={data as ListWidgetData} />;
}
