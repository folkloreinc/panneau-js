import { useState } from 'react';

import { type InvitationAcceptance, ValidationError } from '@panneau/data';
import { appMessages } from '@panneau/intl/internal';
import { Alert, Button, TextInput, usePanneauIntl } from '@panneau/ui';

import { AuthForm, AuthLayout } from './AuthLayout';
import styles from './LoginPage.module.css';

export interface InvitationPageProps {
    /** The name of the app, above the title, when it is known. */
    name?: string;
    /** The token of the link. Without it, the page says that the link is incomplete. */
    token: string | null;
    /** The email of the link, shown read only. Without it, the link is incomplete. */
    email: string | null;
    /**
     * Sets the password and logs the user in. Rejects with a `ValidationError`: in `token` or
     * `email` for a link that no longer works, in `password` for a password the backend refuses.
     */
    onAccept: (acceptance: InvitationAcceptance) => Promise<void>;
    /** The invitation was accepted: the user is logged in, and the app opens its home page. */
    onDone: () => void;
    /** Goes to the login page. */
    onLogIn: () => void;
}

/** A refusal of the link itself, as the token of a password reset (decision 0124). */
function isLinkRefused(error: unknown): boolean {
    return (
        error instanceof ValidationError &&
        ((error.errors.token?.length ?? 0) > 0 || (error.errors.email?.length ?? 0) > 0)
    );
}

/**
 * The page that the link of an invitation opens (`{basePath}/auth/invitation`, decision 0124): the
 * email of the link, read only, and the password the invited user chooses, twice. Once it is set,
 * the user is logged in. A link that expired or was already used says what to do instead.
 */
export function InvitationPage({
    name,
    token,
    email,
    onAccept,
    onDone,
    onLogIn,
}: InvitationPageProps) {
    const intl = usePanneauIntl();
    const [password, setPassword] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [refused, setRefused] = useState(false);
    const incomplete = token === null || token === '' || email === null || email === '';
    const logIn = (
        <Button appearance="ghost" onPress={onLogIn} fullWidth>
            {intl.formatMessage(appMessages.goToLogIn)}
        </Button>
    );
    return (
        <AuthLayout name={name} title={intl.formatMessage(appMessages.invitationTitle)}>
            {incomplete || refused ? (
                <>
                    <Alert tone="danger" role="alert">
                        {intl.formatMessage(
                            incomplete
                                ? appMessages.invitationIncomplete
                                : appMessages.invitationExpired,
                        )}
                    </Alert>
                    {logIn}
                </>
            ) : (
                <>
                    <p className={styles.help}>{intl.formatMessage(appMessages.invitationHelp)}</p>
                    <AuthForm
                        fields={['password', 'confirmation']}
                        submitLabel={intl.formatMessage(appMessages.acceptInvitation)}
                        errorMessage={intl.formatMessage(appMessages.acceptInvitationError)}
                        check={(): Record<string, string[]> =>
                            password !== confirmation
                                ? {
                                      confirmation: [
                                          intl.formatMessage(appMessages.passwordsDiffer),
                                      ],
                                  }
                                : {}
                        }
                        onSubmit={() =>
                            onAccept({ token, email, password }).then(onDone, (error: unknown) => {
                                if (isLinkRefused(error)) {
                                    setRefused(true);
                                    return;
                                }
                                throw error;
                            })
                        }
                    >
                        {(errors) => (
                            <>
                                <TextInput
                                    label={intl.formatMessage(appMessages.email)}
                                    type="email"
                                    name="email"
                                    autoComplete="username"
                                    isReadOnly
                                    value={email}
                                />
                                <TextInput
                                    label={intl.formatMessage(appMessages.password)}
                                    type="password"
                                    name="password"
                                    autoComplete="new-password"
                                    isRequired
                                    value={password}
                                    onChange={setPassword}
                                    errors={errors.fields.password}
                                />
                                <TextInput
                                    label={intl.formatMessage(appMessages.confirmTheChosenPassword)}
                                    type="password"
                                    name="password_confirmation"
                                    autoComplete="new-password"
                                    isRequired
                                    value={confirmation}
                                    onChange={setConfirmation}
                                    errors={errors.fields.confirmation}
                                />
                            </>
                        )}
                    </AuthForm>
                </>
            )}
        </AuthLayout>
    );
}
