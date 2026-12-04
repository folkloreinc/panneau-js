import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { ValidationError } from '@panneau/data';
import { queryKeys, useDataAdapter } from '@panneau/data/query';
import { appMessages } from '@panneau/intl/internal';
import { Alert, Button, Dialog, usePanneauIntl, useToast } from '@panneau/ui';

import styles from './LoginPage.module.css';
import { useAddPasskey } from './useAddPasskey';
import { defaultPasskeyName } from './webauthn';

const DISMISSED = 'dismissed';

/** The key of the "Not now" of an app (its base path) and a user, in `localStorage`. */
function storageKey(basePath: string, user: string): string {
    return `panneau:passkey-suggestion:${basePath}:${user}`;
}

/** Whether the user answered "Not now" in this browser. `false` when storage can't be read. */
export function isPasskeySuggestionDismissed(basePath: string, user: string): boolean {
    try {
        return window.localStorage.getItem(storageKey(basePath, user)) === DISMISSED;
    } catch {
        return false;
    }
}

function dismissPasskeySuggestion(basePath: string, user: string): void {
    try {
        window.localStorage.setItem(storageKey(basePath, user), DISMISSED);
    } catch {
        // The suggestion then comes back after the next login with the password.
    }
}

export interface PasskeySuggestionProps {
    /** The base path of the app, which keeps "Not now" apart from other apps of the site. */
    basePath: string;
    /** The id of the user, whose "Not now" the browser remembers. */
    user: string;
    /** Whether the account page, where passkeys can be added later, is there. */
    account?: boolean;
    /** Called once the suggestion is closed: a passkey added, or "Not now". */
    onClose: () => void;
}

/**
 * Suggests adding a passkey, right after a login with the password or an accepted invitation
 * (decision 0125), in a dialog with "Add a passkey" and "Not now". It shows only when the browser
 * and the adapter can add one, the user has none, and they didn't answer "Not now" in this browser
 * before. The password isn't asked again: the login confirmed it, unless the backend says it no
 * longer counts.
 */
export function PasskeySuggestion({
    basePath,
    user,
    account = false,
    onClose,
}: PasskeySuggestionProps) {
    const intl = usePanneauIntl();
    const adapter = useDataAdapter();
    const toasts = useToast();
    const adding = useAddPasskey();
    const [dismissed] = useState(() => isPasskeySuggestionDismissed(basePath, user));
    const asks = adding.available && !dismissed && adapter.listPasskeys !== undefined;
    const query = useQuery({
        queryKey: queryKeys.passkeys(),
        queryFn: ({ signal }) =>
            adapter.listPasskeys?.({ signal }) ?? Promise.reject(new Error('No passkeys.')),
        enabled: asks,
    });
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    // Nothing to suggest, or not known yet: a suggestion that fails to load says nothing
    if (!asks || query.data === undefined || query.data.length > 0) {
        return adding.dialog;
    }
    const notNow = () => {
        dismissPasskeySuggestion(basePath, user);
        onClose();
    };
    const add = () => {
        setPending(true);
        setError(null);
        adding
            .add(defaultPasskeyName())
            .then((added) => {
                setPending(false);
                if (added) {
                    toasts.show({
                        title: intl.formatMessage(appMessages.passkeySuggestionAdded),
                        tone: 'success',
                    });
                    onClose();
                }
            })
            .catch((reason: unknown) => {
                setPending(false);
                setError(
                    reason instanceof ValidationError
                        ? (Object.values(reason.errors)[0]?.[0] ?? reason.message)
                        : intl.formatMessage(appMessages.passkeyError),
                );
            });
    };
    return (
        <>
            <Dialog
                isOpen
                // Closing it is "Not now", except while the passkey is being added
                isDismissable={!pending}
                onOpenChange={(open) => {
                    if (!open && !pending) {
                        notNow();
                    }
                }}
                title={intl.formatMessage(appMessages.passkeySuggestionTitle)}
                size="sm"
                footer={
                    <>
                        <Button appearance="ghost" isDisabled={pending} onPress={notNow}>
                            {intl.formatMessage(appMessages.notNow)}
                        </Button>
                        <Button tone="accent" isPending={pending} onPress={add}>
                            {intl.formatMessage(appMessages.addPasskey)}
                        </Button>
                    </>
                }
            >
                <div className={styles.form}>
                    {error !== null ? (
                        <Alert tone="danger" role="alert">
                            {error}
                        </Alert>
                    ) : null}
                    <p className={styles.help}>{intl.formatMessage(appMessages.passkeysHelp)}</p>
                    {account ? (
                        <p className={styles.help}>
                            {intl.formatMessage(appMessages.passkeySuggestionLater)}
                        </p>
                    ) : null}
                </div>
            </Dialog>
            {adding.dialog}
        </>
    );
}
