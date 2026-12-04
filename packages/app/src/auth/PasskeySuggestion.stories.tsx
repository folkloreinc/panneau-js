/**
 * The suggestion of a passkey after a login with the password (decision 0125), on the mock
 * backend, for a user who has none.
 */
import type { Meta, StoryObj } from '@storybook/react-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ComponentProps, useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import {
    type DataAdapter,
    PasswordConfirmationError,
    ValidationError,
    createRestAdapter,
} from '@panneau/data';
import { DataAdapterProvider } from '@panneau/data/query';
import { PASSWORD_CONFIRMATION_PROBLEM_TYPE } from '@panneau/protocol';
import { type MockUser, createMockBackend } from '@panneau/protocol/mock';

import { createDefinition } from '../__fixtures__/definition';
import { PasskeySuggestion } from './PasskeySuggestion';

const ada: MockUser = { email: 'ada@example.com', password: 'secret', name: 'Ada Lovelace' };
const STORAGE_KEY = 'panneau:passkey-suggestion:/panneau:usr_1';

function WithBackend({
    adapter: wrap,
    ...props
}: ComponentProps<typeof PasskeySuggestion> & {
    adapter?: (adapter: DataAdapter) => DataAdapter;
}) {
    const [state] = useState(() => {
        const definition = createDefinition({
            auth: { mode: 'panneau', account: true, passkeys: true },
        });
        const backend = createMockBackend({ definition, auth: { users: [ada] } });
        const adapter = createRestAdapter({ baseUrl: '/panneau/api', fetch: backend.fetch });
        return {
            adapter: wrap?.(adapter) ?? adapter,
            queryClient: new QueryClient({ defaultOptions: { queries: { retry: false } } }),
        };
    });
    return (
        <QueryClientProvider client={state.queryClient}>
            <DataAdapterProvider adapter={state.adapter}>
                <PasskeySuggestion {...props} />
            </DataAdapterProvider>
        </QueryClientProvider>
    );
}

const meta = {
    title: 'App/Auth/Passkey suggestion',
    component: WithBackend,
    args: { basePath: '/panneau', user: 'usr_1', account: true, onClose: fn() },
    beforeEach: () => {
        window.localStorage.removeItem(STORAGE_KEY);
        return () => window.localStorage.removeItem(STORAGE_KEY);
    },
} satisfies Meta<typeof WithBackend>;

export default meta;
type Story = StoryObj<typeof meta>;

/** "Add a passkey" and "Not now": the browser remembers "Not now" for the user. */
export const Suggestion: Story = {
    play: async ({ args, canvasElement }) => {
        const page = within(canvasElement.ownerDocument.body);
        const dialog = await page.findByRole('dialog', { name: 'Log in faster with a passkey' });
        // Once it has faded in
        await waitFor(() =>
            expect(
                within(dialog).getByText('You can also add one later, on your account page.'),
            ).toBeVisible(),
        );
        await expect(within(dialog).getByRole('button', { name: 'Add a passkey' })).toBeVisible();
        await userEvent.click(within(dialog).getByRole('button', { name: 'Not now' }));
        await expect(args.onClose).toHaveBeenCalledTimes(1);
        await expect(window.localStorage.getItem(STORAGE_KEY)).toBe('dismissed');
    },
};

/** Without the account page: nothing says where to add one later. */
export const WithoutAccountPage: Story = {
    args: { account: false },
    play: async ({ canvasElement }) => {
        const page = within(canvasElement.ownerDocument.body);
        const dialog = await page.findByRole('dialog', { name: 'Log in faster with a passkey' });
        await expect(within(dialog).queryByText(/on your account page/)).not.toBeInTheDocument();
    },
};

/** The backend refused the passkey: its message, in the dialog, which stays open. */
export const Refused: Story = {
    args: {
        adapter: (adapter) => ({
            ...adapter,
            passkeyRegistrationOptions: () =>
                Promise.reject(
                    new ValidationError({
                        type: 'urn:panneau:problem:validation',
                        title: 'The given data was invalid.',
                        status: 422,
                        errors: { credential: ['Passkeys are not available right now.'] },
                    }),
                ),
        }),
    },
    play: async ({ args, canvasElement }) => {
        const page = within(canvasElement.ownerDocument.body);
        const dialog = await page.findByRole('dialog', { name: 'Log in faster with a passkey' });
        await userEvent.click(within(dialog).getByRole('button', { name: 'Add a passkey' }));
        await expect(await within(dialog).findByRole('alert')).toHaveTextContent(
            'Passkeys are not available right now.',
        );
        await expect(args.onClose).not.toHaveBeenCalled();
    },
};

/**
 * The confirmation of the login no longer counts, for the backend: the password is asked, as on
 * the account page. Cancelling it comes back to the suggestion.
 */
export const PasswordNoLongerConfirmed: Story = {
    args: {
        adapter: (adapter) => ({
            ...adapter,
            passkeyRegistrationOptions: () =>
                Promise.reject(
                    new PasswordConfirmationError({
                        type: PASSWORD_CONFIRMATION_PROBLEM_TYPE,
                        title: 'Password confirmation required.',
                        status: 423,
                    }),
                ),
        }),
    },
    play: async ({ args, canvasElement }) => {
        const page = within(canvasElement.ownerDocument.body);
        const dialog = await page.findByRole('dialog', { name: 'Log in faster with a passkey' });
        await userEvent.click(within(dialog).getByRole('button', { name: 'Add a passkey' }));
        const confirmation = await page.findByRole('dialog', { name: 'Confirm your password' });
        await userEvent.click(within(confirmation).getByRole('button', { name: 'Cancel' }));
        await waitFor(() =>
            expect(
                page.queryByRole('dialog', { name: 'Confirm your password' }),
            ).not.toBeInTheDocument(),
        );
        await expect(
            await page.findByRole('dialog', { name: 'Log in faster with a passkey' }),
        ).toBeVisible();
        await expect(page.queryByRole('alert')).not.toBeInTheDocument();
        await expect(args.onClose).not.toHaveBeenCalled();
    },
};
