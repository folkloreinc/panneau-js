/**
 * The page that the link of an invitation opens (decision 0124): the email of the link, read only,
 * and the password the invited user chooses, twice.
 */
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import { ValidationError } from '@panneau/data';

import { InvitationPage } from './InvitationPage';

const meta = {
    title: 'App/Invitation page',
    component: InvitationPage,
    parameters: { layout: 'fullscreen' },
    args: {
        name: 'Northwind Journal',
        token: 'a1b2c3',
        email: 'grace@example.com',
        onAccept: fn(() => Promise.resolve()),
        onDone: fn(),
        onLogIn: fn(),
    },
} satisfies Meta<typeof InvitationPage>;

export default meta;
type Story = StoryObj<typeof meta>;

function refusal(errors: Record<string, string[]>) {
    return new ValidationError({
        type: 'urn:panneau:problem:validation',
        title: 'The given data was invalid.',
        status: 422,
        errors,
    });
}

/** The email of the link, read only, and the password twice: both must match. */
export const Accept: Story = {
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);
        const email = canvas.getByLabelText(/^Email/);
        await expect(email).toHaveValue('grace@example.com');
        await expect(email).toHaveAttribute('readonly');
        await userEvent.type(canvas.getByLabelText(/^Password/), 'correct horse');
        await userEvent.type(canvas.getByLabelText(/^Confirm the password/), 'correct hose');
        await userEvent.click(
            canvas.getByRole('button', { name: 'Set the password and continue' }),
        );
        await expect(canvas.getByLabelText(/^Confirm the password/)).toHaveAccessibleDescription(
            'The two passwords are different.',
        );
        await expect(args.onAccept).not.toHaveBeenCalled();

        await userEvent.clear(canvas.getByLabelText(/^Confirm the password/));
        await userEvent.type(canvas.getByLabelText(/^Confirm the password/), 'correct horse');
        await userEvent.click(
            canvas.getByRole('button', { name: 'Set the password and continue' }),
        );
        await expect(args.onAccept).toHaveBeenCalledWith({
            token: 'a1b2c3',
            email: 'grace@example.com',
            password: 'correct horse',
        });
        await expect(args.onDone).toHaveBeenCalled();
    },
};

/** A password the backend's rules refuse: under its field, and the form stays. */
export const PasswordRefused: Story = {
    args: {
        onAccept: fn(() =>
            Promise.reject(
                refusal({ password: ['The password field must be at least 12 characters.'] }),
            ),
        ),
    },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.type(canvas.getByLabelText(/^Password/), 'short');
        await userEvent.type(canvas.getByLabelText(/^Confirm the password/), 'short');
        await userEvent.click(
            canvas.getByRole('button', { name: 'Set the password and continue' }),
        );
        await expect(await canvas.findByLabelText(/^Password/)).toHaveAccessibleDescription(
            'The password field must be at least 12 characters.',
        );
        await expect(args.onDone).not.toHaveBeenCalled();
    },
};

/** A link that expired or was already used: what to do instead, and a way to the login. */
export const ExpiredLink: Story = {
    args: {
        onAccept: fn(() =>
            Promise.reject(refusal({ email: ['This password reset token is invalid.'] })),
        ),
    },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.type(canvas.getByLabelText(/^Password/), 'correct horse');
        await userEvent.type(canvas.getByLabelText(/^Confirm the password/), 'correct horse');
        await userEvent.click(
            canvas.getByRole('button', { name: 'Set the password and continue' }),
        );
        await expect(await canvas.findByRole('alert')).toHaveTextContent(
            /expired or was already used.*ask the person who invited you for a new invitation/,
        );
        await expect(canvas.queryByLabelText(/^Password/)).not.toBeInTheDocument();
        await userEvent.click(canvas.getByRole('button', { name: 'Go to login' }));
        await expect(args.onLogIn).toHaveBeenCalled();
        await expect(args.onDone).not.toHaveBeenCalled();
    },
};

/** A link without its token or its email. */
export const IncompleteLink: Story = {
    args: { token: 'a1b2c3', email: null },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(canvas.getByRole('alert')).toHaveTextContent('This link is incomplete.');
        await userEvent.click(canvas.getByRole('button', { name: 'Go to login' }));
        await expect(args.onLogIn).toHaveBeenCalled();
    },
};
