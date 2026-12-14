import { List } from 'lucide-react';
import { Link } from 'react-aria-components';

import { can } from '@panneau/core';
import { appMessages } from '@panneau/intl/internal';
import type { Definition } from '@panneau/protocol';
import { Icon, getNamedIcon, usePanneauIntl } from '@panneau/ui';

import { useDocumentTitle } from '../documentTitle';
import { capitalize } from '../navigation';
import { routePath } from '../routes';
import { PageHeader, PageLayout } from './PageHeader';
import styles from './pages.module.css';

export interface HomePageProps {
    definition: Definition;
    basePath: string;
}

/**
 * The home page without widgets in the dashboard: the name of the app, a welcome, and a list of
 * the resources the user can list, each with its icon and its description.
 */
export function HomePage({ definition, basePath }: HomePageProps) {
    const intl = usePanneauIntl();
    const user = definition.user ?? null;
    const resources = definition.resources.filter((resource) => can(resource.abilities, 'viewAny'));
    useDocumentTitle([]);
    return (
        <PageLayout>
            <PageHeader title={definition.name} />
            {user !== null ? (
                <p className={styles.intro}>
                    {intl.formatMessage(appMessages.welcome, { name: user.name })}
                </p>
            ) : null}
            <ul className={styles.resources}>
                {resources.map((resource) => (
                    <li key={resource.id}>
                        <Link
                            href={routePath(
                                { name: 'resource.index', resource: resource.id },
                                basePath,
                            )}
                            className={styles.resource}
                        >
                            <span className={styles.resourceIcon} aria-hidden="true">
                                <Icon
                                    icon={
                                        resource.icon !== undefined
                                            ? getNamedIcon(resource.icon)
                                            : List
                                    }
                                />
                            </span>
                            <span className={styles.resourceTitle}>
                                {capitalize(resource.label.plural, definition.locale)}
                            </span>
                            {resource.description !== undefined ? (
                                <span className={styles.resourceText}>{resource.description}</span>
                            ) : null}
                        </Link>
                    </li>
                ))}
            </ul>
        </PageLayout>
    );
}
