import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef } from 'react';
import { RouterProvider } from 'react-aria-components';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '../button/Button';
import { PanneauRoot } from '../root/PanneauRoot';
import { type ToastContent, type ToastOptions, useToast, useToastOffset } from './Toast';

type Example = [label: string, content: ToastContent, options?: ToastOptions];

const EXAMPLES: Example[] = [
    ['Saved', { title: '“Spring contest” saved', tone: 'success' }, { key: 'save' }],
    [
        'Archived',
        {
            title: '3 entries archived',
            tone: 'success',
            action: { label: 'Undo', onAction: () => undefined },
        },
    ],
    [
        'Copied',
        {
            title: 'Copy of “Spring contest” created',
            tone: 'success',
            action: { label: 'Open', onAction: () => undefined },
        },
    ],
    [
        'Error',
        {
            title: 'The server could not be reached',
            description: 'Check your connection, then try again.',
            tone: 'danger',
            action: { label: 'Retry', onAction: () => undefined },
        },
    ],
    [
        'Expired',
        {
            title: 'Your session expired',
            tone: 'warning',
            action: { label: 'Reload the page', href: '/contests/spring' },
        },
    ],
    [
        'Released',
        {
            title: 'A new version is out',
            action: { label: 'Release notes', href: 'https://example.com/notes', external: true },
        },
    ],
    ['Warning', { title: 'Someone else is editing “Spring contest”', tone: 'warning' }],
    ['Neutral', { title: 'Link copied' }],
];

interface ToastButtonsProps {
    /**
     * The timeout of every toast, in place of the one from what it holds: `null` keeps them until
     * they are closed, so that a play function doesn't race their timers.
     */
    timeout?: number | null;
}

/** Buttons that show toasts, above a footer that sticks to the bottom, as a form's does. */
function ToastButtons({ timeout }: ToastButtonsProps) {
    const toasts = useToast();
    const footer = useRef<HTMLDivElement>(null);
    useToastOffset(footer);
    return (
        <div style={{ display: 'grid', gap: '1rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {EXAMPLES.map(([label, content, options]) => (
                    <Button
                        key={label}
                        onPress={() =>
                            toasts.show(content, {
                                ...options,
                                ...(timeout !== undefined ? { timeout } : {}),
                            })
                        }
                    >
                        {label}
                    </Button>
                ))}
            </div>
            <div
                ref={footer}
                style={{
                    position: 'fixed',
                    insetInline: 0,
                    bottom: 0,
                    padding: '0.75rem 1rem',
                    borderTop: '1px solid var(--panneau-color-border)',
                    background: 'var(--panneau-color-bg)',
                }}
            >
                A footer that sticks to the bottom
            </div>
        </div>
    );
}

const meta = {
    title: 'UI/Toast',
    component: ToastButtons,
} satisfies Meta<typeof ToastButtons>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Several toasts: at most three, the older ones folded behind the newest. */
export const Several: Story = {
    // A toast that closes by itself would give its place back to the oldest.
    args: { timeout: null },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        for (const label of ['Saved', 'Archived', 'Copied', 'Warning']) {
            await userEvent.click(canvas.getByRole('button', { name: label }));
        }
        const region = await body.findByRole('region', { name: 'Notifications' });
        await expect(region).toHaveAttribute('data-placement', 'bottom');
        // The newest shown, and the oldest waiting for a place. The region renders each change in a
        // view transition, at the next frame: until then, it still shows the first three toasts,
        // the oldest among them. So wait for the whole state, not only the count.
        await waitFor(() => {
            expect(within(region).getAllByRole('alertdialog')).toHaveLength(3);
            expect(
                within(region).getByText('Someone else is editing “Spring contest”'),
            ).toBeInTheDocument();
            expect(within(region).queryByText('“Spring contest” saved')).toBeNull();
        });
        // Above the footer that sticks to the bottom.
        const footer = canvas.getByText('A footer that sticks to the bottom');
        await expect(region.getBoundingClientRect().bottom).toBeLessThanOrEqual(
            footer.getBoundingClientRect().top,
        );
        // The "Undo" of the archive is reachable with the keyboard, which unfolds the stack.
        const undo = within(region).getByRole('button', { name: 'Undo' });
        undo.focus();
        await waitFor(() => expect(getComputedStyle(undo).opacity).toBe('1'));
    },
};

/**
 * A toast that closes fades out in a view transition, where the browser has them, and the others
 * move into its place; the page itself doesn't cross-fade.
 */
export const Closed: Story = {
    // Only the toast closed here closes: the count after it doesn't depend on timers.
    args: { timeout: null },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        const document = canvasElement.ownerDocument;
        await userEvent.click(canvas.getByRole('button', { name: 'Warning' }));
        await userEvent.click(canvas.getByRole('button', { name: 'Neutral' }));
        const region = await body.findByRole('region', { name: 'Notifications' });
        await waitFor(() => expect(within(region).getAllByRole('alertdialog')).toHaveLength(2));
        const link = within(region).getByText('Link copied');
        region.focus();
        await userEvent.click(
            within(link.closest('[role="alertdialog"]') as HTMLElement).getByRole('button', {
                name: 'Close',
            }),
        );
        const transition = document.activeViewTransition;
        if (transition !== null && transition !== undefined) {
            await expect(getComputedStyle(document.documentElement).viewTransitionName).toBe(
                'none',
            );
            await transition.finished;
        }
        await expect(document.activeViewTransition ?? null).toBeNull();
        await expect(within(region).queryByText('Link copied')).toBeNull();
        await expect(within(region).getAllByRole('alertdialog')).toHaveLength(1);
    },
};

/** A toast with the key of one already shown replaces it: "Saved" once, however many saves. */
export const Replaced: Story = {
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        await userEvent.click(canvas.getByRole('button', { name: 'Saved' }));
        await userEvent.click(canvas.getByRole('button', { name: 'Saved' }));
        await userEvent.click(canvas.getByRole('button', { name: 'Saved' }));
        const region = await body.findByRole('region', { name: 'Notifications' });
        await waitFor(() =>
            expect(within(region).getAllByText('“Spring contest” saved')).toHaveLength(1),
        );
    },
};

/** An error: a colored edge, and no timeout. A success keeps the neutral look. */
export const ErrorToast: Story = {
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        await userEvent.click(canvas.getByRole('button', { name: 'Error' }));
        const toast = await body.findByRole('alertdialog', {
            name: /The server could not be reached/,
        });
        // An error has a colored band at its start; a neutral toast has none.
        await expect(getComputedStyle(toast, '::before').width).toBe('4px');
        // The icon, the first line of the title and the buttons share one axis.
        const middle = (rect: DOMRect | undefined) =>
            rect === undefined ? Number.NaN : rect.top + rect.height / 2;
        const line = document.createRange();
        line.selectNodeContents(within(toast).getByText('The server could not be reached'));
        const axis = middle(
            within(toast).getByRole('button', { name: 'Retry' }).getBoundingClientRect(),
        );
        await expect(Math.abs(middle(line.getClientRects()[0]) - axis)).toBeLessThan(1);
        await expect(
            Math.abs(middle(toast.querySelector('svg')?.getBoundingClientRect()) - axis),
        ).toBeLessThan(1);
        await userEvent.click(canvas.getByRole('button', { name: 'Neutral' }));
        const neutral = await body.findByRole('alertdialog', { name: /Link copied/ });
        await expect(getComputedStyle(neutral, '::before').content).toBe('none');
        await userEvent.click(await body.findByRole('button', { name: 'Retry' }));
        await waitFor(() => expect(body.queryByText('The server could not be reached')).toBeNull());
    },
};

/** On a phone, the whole width at the bottom. */
export const Phone: Story = {
    globals: { viewport: { value: 'mobile1' } },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        await userEvent.click(canvas.getByRole('button', { name: 'Copied' }));
        const region = await body.findByRole('region', { name: 'Notifications' });
        const view = canvasElement.ownerDocument.defaultView;
        if (view !== null && view.innerWidth <= 480) {
            await expect(region.getBoundingClientRect().width).toBeGreaterThan(
                view.innerWidth - 40,
            );
        }
    },
};

/** At the top of the end side, for a project that wants it there. */
export const TopEnd: Story = {
    decorators: [
        (Story) => (
            <PanneauRoot toastPlacement="top-end">
                <Story />
            </PanneauRoot>
        ),
    ],
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        await userEvent.click(canvas.getByRole('button', { name: 'Archived' }));
        const regions = await body.findAllByRole('region', { name: 'Notifications' });
        const region = regions.find((element) => element.dataset.placement === 'top-end');
        await expect(region).toBeDefined();
        await expect(region?.getBoundingClientRect().top).toBeLessThan(100);
    },
};

const navigate = fn();

/**
 * A link as the action: it goes through the app's router, and closes the toast when it opens in
 * the same tab. An external link opens in a new tab.
 */
export const LinkAction: Story = {
    args: { timeout: null },
    decorators: [
        (Story) => (
            // Above the root, which renders the toasts: its router is the one of their links.
            <RouterProvider navigate={navigate}>
                <PanneauRoot>
                    <Story />
                </PanneauRoot>
            </RouterProvider>
        ),
    ],
    beforeEach: () => {
        navigate.mockClear();
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        await userEvent.click(canvas.getByRole('button', { name: 'Released' }));
        const released = await body.findByRole('alertdialog', { name: /A new version is out/ });
        const notes = within(released).getByRole('link', { name: 'Release notes' });
        await expect(notes).toHaveAttribute('href', 'https://example.com/notes');
        await expect(notes).toHaveAttribute('target', '_blank');
        await expect(notes).toHaveAttribute('rel', 'noopener noreferrer');

        await userEvent.click(canvas.getByRole('button', { name: 'Expired' }));
        // Announced by its title, with the link as its next step.
        const toast = await body.findByRole('alertdialog', { name: /Your session expired/ });
        const link = within(toast).getByRole('link', { name: 'Reload the page' });
        await expect(link).toHaveAttribute('href', '/contests/spring');
        await expect(link).not.toHaveAttribute('target');
        // Reached with the keyboard from the toast, and followed with Enter.
        toast.focus();
        await userEvent.tab();
        await expect(link).toHaveFocus();
        await userEvent.keyboard('{Enter}');
        await expect(navigate).toHaveBeenCalledWith('/contests/spring', undefined);
        await waitFor(() => expect(body.queryByText('Your session expired')).toBeNull());
        await expect(body.getByText('A new version is out')).toBeInTheDocument();
    },
};
