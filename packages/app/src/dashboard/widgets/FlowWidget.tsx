import { useQueryClient } from '@tanstack/react-query';
import { use, useState } from 'react';

import type { WidgetProps } from '@panneau/core';
import { storeFlowRun, useDataAdapter } from '@panneau/data/query';
import { appMessages } from '@panneau/intl/internal';
import type { FlowWidgetData } from '@panneau/protocol';
import { Button, Card, Icon, LinkButton, Text, getNamedIcon, usePanneauIntl } from '@panneau/ui';

import { canStartFlow, findFlow, getFlowPath, getRunPath, getRunPosition } from '../../flows/flows';
import { navigate } from '../../location';
import { PageRouteContext } from '../../pageRoute';
import styles from '../Dashboard.module.css';

/**
 * The `flow` widget (decision 0132): a card with the flow's icon, label and description, and
 * "Start", or "Continue · Step 2 of 3" and "Start over" when the user has an open run of it. Its
 * data is that run, or `null`.
 */
export function FlowWidget({ widget, data, definition }: WidgetProps) {
    const intl = usePanneauIntl();
    const adapter = useDataAdapter();
    const queryClient = useQueryClient();
    const basePath = use(PageRouteContext)?.basePath ?? '';
    const [restarting, setRestarting] = useState(false);
    const id = typeof widget.settings?.flow === 'string' ? widget.settings.flow : '';
    const flow = findFlow(definition, id);
    if (flow === undefined || !canStartFlow(flow)) {
        return null;
    }
    const run = (data as FlowWidgetData).run;
    const position = run !== null ? getRunPosition(flow, run) : null;
    const icon = flow.icon !== undefined ? getNamedIcon(flow.icon) : null;
    const startOver = async () => {
        setRestarting(true);
        const cancelled =
            run !== null
                ? await adapter.cancelFlowRun?.(flow.id, String(run.id)).then(
                      async (cancelled) => {
                          await storeFlowRun(queryClient, cancelled);
                          return true;
                      },
                      () => false,
                  )
                : true;
        setRestarting(false);
        // A run that couldn't be cancelled: the route of the flow offers to continue it
        navigate(getFlowPath(basePath, flow.id));
        return cancelled;
    };
    return (
        <Card
            title={
                <span className={styles.flowTitle}>
                    {icon !== null ? <Icon icon={icon} /> : null}
                    {widget.label ?? flow.label}
                </span>
            }
            className={styles.widget}
            footer={
                <div className={styles.flowButtons}>
                    {run !== null && position !== null ? (
                        <>
                            <LinkButton href={getRunPath(basePath, run, run.step)} tone="accent">
                                {intl.formatMessage(appMessages.flowContinueAt, position)}
                            </LinkButton>
                            <Button isPending={restarting} onPress={() => void startOver()}>
                                {intl.formatMessage(appMessages.flowStartOver)}
                            </Button>
                        </>
                    ) : (
                        <LinkButton href={getFlowPath(basePath, flow.id)} tone="accent">
                            {intl.formatMessage(appMessages.flowStart)}
                        </LinkButton>
                    )}
                </div>
            }
        >
            {flow.description !== undefined ? <Text>{flow.description}</Text> : null}
        </Card>
    );
}
