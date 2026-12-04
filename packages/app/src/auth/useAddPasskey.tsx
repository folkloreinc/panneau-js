import { useQueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { PasswordConfirmationError } from '@panneau/data';
import { queryKeys, useDataAdapter } from '@panneau/data/query';

import { usePasswordConfirmation } from './ConfirmPasswordDialog';
import { createPasskey, isPasskeyCancelled, supportsPasskeys } from './webauthn';

/**
 * Adds a passkey to the account of the user (decision 0051): the options of the backend, the
 * prompt of the browser, then the new passkey, and the list of passkeys refetched. The password is
 * only asked for when the backend answers that it needs it (`dialog`, decision 0049): a login with
 * the password a moment ago confirmed it.
 */
export function useAddPasskey(): {
    /** Whether the browser and the adapter can add one. */
    available: boolean;
    /**
     * Adds a passkey with this name. `true` once added, `false` when the user cancelled the prompt
     * of the browser or the password. Rejects with any other error.
     */
    add: (name: string) => Promise<boolean>;
    /** The dialog that asks for the password, when the backend needs it. */
    dialog: ReactNode;
} {
    const adapter = useDataAdapter();
    const queryClient = useQueryClient();
    const confirmation = usePasswordConfirmation(
        adapter.confirmPassword !== undefined
            ? (password) => adapter.confirmPassword?.(password) ?? Promise.resolve()
            : undefined,
    );
    const available =
        supportsPasskeys() &&
        adapter.passkeyRegistrationOptions !== undefined &&
        adapter.addPasskey !== undefined;
    const add = (name: string): Promise<boolean> =>
        confirmation
            .run(
                () =>
                    adapter.passkeyRegistrationOptions?.() ??
                    Promise.reject(new Error('No passkeys.')),
            )
            .then(({ options }) => createPasskey(options))
            .then(
                (credential) =>
                    adapter.addPasskey?.({ name, credential }) ??
                    Promise.reject(new Error('No passkeys.')),
            )
            .then(async () => {
                await queryClient.invalidateQueries({ queryKey: queryKeys.passkeys() });
                return true;
            })
            .catch((error: unknown) => {
                // Cancelled, in the browser or in the password dialog
                if (isPasskeyCancelled(error) || error instanceof PasswordConfirmationError) {
                    return false;
                }
                throw error;
            });
    return { available, add, dialog: confirmation.dialog };
}
