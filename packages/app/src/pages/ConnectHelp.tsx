import { Check, Copy, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-aria-components';

import { appMessages } from '@panneau/intl/internal';
import {
    Button,
    Disclosure,
    Icon,
    Tab,
    TabList,
    TabPanel,
    Tabs,
    usePanneauIntl,
} from '@panneau/ui';

import styles from './pages.module.css';

/** Copies a text, and says so for a moment: `copied` is true once it is in the clipboard. */
export function useCopy(value: string) {
    const [copied, setCopied] = useState(false);
    const copy = () => {
        void navigator.clipboard.writeText(value).then(
            () => setCopied(true),
            () => undefined,
        );
    };
    return { copied, copy };
}

/** A command or a configuration to copy: the text, which wraps, and a button that copies it. */
function CopyBlock({ value, copyLabel }: { value: string; copyLabel: string }) {
    const intl = usePanneauIntl();
    const { copied, copy } = useCopy(value);
    return (
        <div className={styles.copyBlock}>
            <pre className={styles.copyBlockValue}>
                <code>{value}</code>
            </pre>
            <Button
                size="sm"
                icon={copied ? Check : Copy}
                onPress={copy}
                aria-label={copied ? intl.formatMessage(appMessages.copied) : copyLabel}
                className={styles.copyBlockButton}
            >
                {intl.formatMessage(copied ? appMessages.copied : appMessages.copy)}
            </Button>
        </div>
    );
}

/**
 * The name of the server in a client, from the name of the Panneau: lowercase letters, digits and
 * dashes, so that two sites don't take the same name (decision 0135).
 */
export function mcpServerName(name: string): string {
    const slug = name
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    return slug !== '' ? slug : 'panneau';
}

/** The command that adds the server to Claude Code, with the token in a header unless it's null. */
export function claudeCodeCommand(name: string, url: string, token: string | null): string {
    const header = token !== null ? ` --header "Authorization: Bearer ${token}"` : '';
    return `claude mcp add --transport http ${name} ${url}${header}`;
}

/** The configuration of the server in other clients (Streamable HTTP), as JSON. */
export function clientConfiguration(name: string, url: string, token: string | null): string {
    return JSON.stringify(
        {
            mcpServers: {
                [name]: {
                    type: 'http',
                    url,
                    ...(token !== null && { headers: { Authorization: `Bearer ${token}` } }),
                },
            },
        },
        null,
        2,
    );
}

export interface ConnectStepsProps {
    /** The name of the server in the clients, from `mcpServerName`. */
    name: string;
    /** The address of the MCP server. */
    url: string;
    /**
     * The token to put in the commands: the real one, right after it was made; `null` for a
     * placeholder the user replaces.
     */
    token: string | null;
    /** The server accepts OAuth (`agents.mcp.oauth`): the clients that only take OAuth. */
    oauth: boolean;
    /** The user can make a personal token on the page (`agents.mcp.tokens`). */
    tokens: boolean;
}

/**
 * How to add the server to a client, a tab per client (decision 0135): Claude's connectors when the
 * server accepts OAuth, Claude Code's command, and the configuration of the others.
 */
export function ConnectSteps({ name, url, token, oauth, tokens }: ConnectStepsProps) {
    const intl = usePanneauIntl();
    // Without tokens, a server with OAuth needs no header: the client asks for an authorization
    const withOAuth = oauth && token === null && !tokens;
    const placeholder = intl.formatMessage(appMessages.connectTokenPlaceholder);
    const shown = withOAuth ? null : (token ?? placeholder);
    const replace =
        token !== null || withOAuth ? null : (
            <p className={styles.accountHelp}>
                {tokens
                    ? intl.formatMessage(appMessages.connectMakeToken, {
                          placeholder,
                          button: intl.formatMessage(appMessages.newToken),
                      })
                    : intl.formatMessage(appMessages.connectReplaceToken, { placeholder })}
            </p>
        );
    return (
        <Tabs>
            <TabList aria-label={intl.formatMessage(appMessages.connectClients)}>
                {oauth && token === null ? (
                    <Tab id="claude">{intl.formatMessage(appMessages.connectClaude)}</Tab>
                ) : null}
                <Tab id="claude-code">{intl.formatMessage(appMessages.connectClaudeCode)}</Tab>
                <Tab id="other">{intl.formatMessage(appMessages.connectOtherClients)}</Tab>
            </TabList>
            {oauth && token === null ? (
                <TabPanel id="claude" className={styles.connectPanel}>
                    <ol className={styles.connectSteps}>
                        <li>{intl.formatMessage(appMessages.connectClaudeSettings)}</li>
                        <li>{intl.formatMessage(appMessages.connectClaudeAdd)}</li>
                        <li>{intl.formatMessage(appMessages.connectClaudeAuthorize)}</li>
                    </ol>
                </TabPanel>
            ) : null}
            <TabPanel id="claude-code" className={styles.connectPanel}>
                <p className={styles.accountHelp}>
                    {intl.formatMessage(
                        withOAuth
                            ? appMessages.connectClaudeCodeOAuthHelp
                            : appMessages.connectClaudeCodeHelp,
                    )}
                </p>
                <CopyBlock
                    value={claudeCodeCommand(name, url, shown)}
                    copyLabel={intl.formatMessage(appMessages.copyCommand)}
                />
                {replace}
            </TabPanel>
            <TabPanel id="other" className={styles.connectPanel}>
                <p className={styles.accountHelp}>
                    {intl.formatMessage(appMessages.connectOtherClientsHelp)}
                </p>
                <CopyBlock
                    value={clientConfiguration(name, url, shown)}
                    copyLabel={intl.formatMessage(appMessages.copyConfiguration)}
                />
                {replace}
            </TabPanel>
        </Tabs>
    );
}

/**
 * "How to connect", under the address of the server (decision 0135): the steps of each client,
 * collapsed, or a link to the site's own instructions (`agents.mcp.helpUrl`).
 */
export function ConnectHelp({
    helpUrl,
    ...props
}: Omit<ConnectStepsProps, 'token'> & { helpUrl: string | undefined }) {
    const intl = usePanneauIntl();
    if (helpUrl !== undefined) {
        return (
            <Link
                href={helpUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.connectLink}
            >
                <Icon icon={ExternalLink} size="sm" />
                {intl.formatMessage(appMessages.connectHelp)}
            </Link>
        );
    }
    return (
        <Disclosure title={intl.formatMessage(appMessages.connectHelp)} headingLevel={3}>
            <ConnectSteps {...props} token={null} />
        </Disclosure>
    );
}
