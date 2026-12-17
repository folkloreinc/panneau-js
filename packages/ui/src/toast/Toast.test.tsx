import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState } from 'react';
import { RouterProvider } from 'react-aria-components';
import { describe, expect, it, vi } from 'vitest';

import { Button } from '../button/Button';
import { PanneauRoot } from '../root/PanneauRoot';
import {
    type ToastContent,
    type ToastOptions,
    getToastOffset,
    getToastTimeout,
    useToast,
    useToastNavigate,
    useToastOffset,
    useUndoToast,
    wrapToastUpdate,
} from './Toast';

function Show({ content, options }: { content: ToastContent; options?: ToastOptions }) {
    const toasts = useToast();
    return <Button onPress={() => toasts.show(content, options)}>Show</Button>;
}

describe('Toast', () => {
    it('shows a toast in a labelled region that carries the tokens', async () => {
        render(
            <PanneauRoot colorScheme="dark">
                <Show
                    content={{ title: 'Saved', description: 'The page is saved.', tone: 'success' }}
                />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Show' }));
        const region = await screen.findByRole('region', { name: 'Notifications' });
        expect(region).toHaveAttribute('data-color-scheme', 'dark');
        expect(screen.getByRole('alertdialog')).toHaveTextContent('Saved');
        expect(screen.getByText('The page is saved.')).toBeInTheDocument();
    });

    it('runs its action and closes', async () => {
        const onAction = vi.fn();
        render(
            <PanneauRoot>
                <Show
                    content={{
                        title: 'Network error',
                        tone: 'danger',
                        action: { label: 'Retry', onAction },
                    }}
                />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Show' }));
        await userEvent.click(await screen.findByRole('button', { name: 'Retry' }));
        expect(onAction).toHaveBeenCalled();
        expect(screen.queryByText('Network error')).not.toBeInTheDocument();
    });

    it("renders a link action that goes through the app's router and closes", async () => {
        const navigate = vi.fn();
        render(
            <RouterProvider navigate={navigate}>
                <PanneauRoot>
                    <Show
                        content={{
                            title: 'Your session expired',
                            tone: 'warning',
                            action: { label: 'Reload the page', href: '/pages' },
                        }}
                    />
                </PanneauRoot>
            </RouterProvider>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Show' }));
        const link = await screen.findByRole('link', { name: 'Reload the page' });
        expect(link).toHaveAttribute('href', '/pages');
        expect(link).not.toHaveAttribute('target');
        expect(screen.queryByRole('button', { name: 'Reload the page' })).toBeNull();
        await userEvent.click(link);
        expect(navigate).toHaveBeenCalledWith('/pages', undefined);
        expect(screen.queryByText('Your session expired')).not.toBeInTheDocument();
    });

    it('takes the router that a component under the root gives it', async () => {
        const navigate = vi.fn();
        function Shell() {
            useToastNavigate(navigate);
            return (
                <Show
                    content={{ title: 'Report ready', action: { label: 'Open', href: '/report' } }}
                />
            );
        }
        render(
            <PanneauRoot>
                <Shell />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Show' }));
        await userEvent.click(await screen.findByRole('link', { name: 'Open' }));
        expect(navigate).toHaveBeenCalledWith('/report');
    });

    it('keeps the toast when its link opens in another tab', async () => {
        const navigate = vi.fn();
        render(
            <RouterProvider navigate={navigate}>
                <PanneauRoot>
                    <Show
                        content={{
                            title: 'This connection needs to be renewed',
                            action: { label: 'Open my connections', href: '/connections' },
                        }}
                    />
                    <Show
                        content={{
                            title: 'A new version is out',
                            action: {
                                label: 'Release notes',
                                href: 'https://example.com/notes',
                                external: true,
                            },
                        }}
                    />
                </PanneauRoot>
            </RouterProvider>,
        );
        const [first, second] = screen.getAllByRole('button', { name: 'Show' });
        await userEvent.click(first as HTMLElement);
        await userEvent.click(second as HTMLElement);
        // An external link opens in a new tab, without access to the admin.
        const notes = await screen.findByRole('link', { name: 'Release notes' });
        expect(notes).toHaveAttribute('href', 'https://example.com/notes');
        expect(notes).toHaveAttribute('target', '_blank');
        expect(notes).toHaveAttribute('rel', 'noopener noreferrer');
        // jsdom doesn't open the tab; the toast stays.
        notes.addEventListener('click', (event) => event.preventDefault());
        await userEvent.click(notes);
        expect(screen.getByText('A new version is out')).toBeInTheDocument();
        // A link of the app opened in a new tab with the modifier key: the page stays, and so does
        // the toast.
        const connections = screen.getByRole('link', { name: 'Open my connections' });
        connections.addEventListener('click', (event) => event.preventDefault());
        const user = userEvent.setup();
        await user.keyboard('{Meta>}');
        await user.click(connections);
        await user.keyboard('{/Meta}');
        expect(navigate).not.toHaveBeenCalled();
        expect(screen.getByText('This connection needs to be renewed')).toBeInTheDocument();
    });

    it('closes by itself after its timeout', async () => {
        vi.useFakeTimers({ shouldAdvanceTime: true });
        render(
            <PanneauRoot>
                <Show content={{ title: 'Saved' }} options={{ timeout: 1000 }} />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Show' }));
        expect(await screen.findByText('Saved')).toBeInTheDocument();
        act(() => {
            vi.advanceTimersByTime(1500);
        });
        expect(screen.queryByText('Saved')).not.toBeInTheDocument();
        vi.useRealTimers();
    });

    it('replaces the toast of the same key instead of adding another', async () => {
        render(
            <PanneauRoot>
                <Show content={{ title: 'Saved' }} options={{ key: 'save' }} />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Show' }));
        await userEvent.click(screen.getByRole('button', { name: 'Show' }));
        await userEvent.click(screen.getByRole('button', { name: 'Show' }));
        expect(await screen.findAllByText('Saved')).toHaveLength(1);
    });

    it('shows at most three toasts, and the next one when one closes', async () => {
        function Many() {
            const toasts = useToast();
            return (
                <Button
                    onPress={() =>
                        ['First', 'Second', 'Third', 'Fourth'].forEach((title) =>
                            toasts.show({ title }, { key: title }),
                        )
                    }
                >
                    Show
                </Button>
            );
        }
        render(
            <PanneauRoot>
                <Many />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Show' }));
        expect(await screen.findAllByRole('alertdialog')).toHaveLength(3);
        expect(screen.queryByText('First')).not.toBeInTheDocument();
        expect(screen.getByText('Fourth')).toBeInTheDocument();
        await userEvent.click(screen.getAllByRole('button', { name: 'Close' })[0] as HTMLElement);
        expect(await screen.findByText('First')).toBeInTheDocument();
    });

    it('shows at the bottom by default, or where the root places it', async () => {
        const { unmount } = render(
            <PanneauRoot>
                <Show content={{ title: 'Saved' }} />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Show' }));
        expect(await screen.findByRole('region', { name: 'Notifications' })).toHaveAttribute(
            'data-placement',
            'bottom',
        );
        unmount();
        render(
            <PanneauRoot toastPlacement="top-end">
                <Show content={{ title: 'Saved' }} />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Show' }));
        expect(await screen.findByRole('region', { name: 'Notifications' })).toHaveAttribute(
            'data-placement',
            'top-end',
        );
    });

    it('rises above what sticks to the bottom of the page', async () => {
        function Footer() {
            const ref = useRef<HTMLDivElement>(null);
            useToastOffset(ref);
            return <div ref={ref}>Footer</div>;
        }
        vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
            top: window.innerHeight - 64,
            bottom: window.innerHeight,
            height: 64,
        } as DOMRect);
        render(
            <PanneauRoot>
                <Footer />
                <Show content={{ title: 'Saved' }} />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Show' }));
        const region = await screen.findByRole('region', { name: 'Notifications' });
        expect(region.style.getPropertyValue('--panneau-frame-bottom')).toBe('64px');
        vi.restoreAllMocks();
    });

    it('stays at the bottom when what would stick shows higher, as the footer of a short form', () => {
        // The footer of a short form ends after its last field, in the middle of the screen
        expect(getToastOffset({ top: 300, bottom: 364, height: 64 }, 768)).toBe(0);
        // Stuck to the bottom, or in the frame's gutter just above it
        expect(getToastOffset({ top: 704, bottom: 768, height: 64 }, 768)).toBe(64);
        expect(getToastOffset({ top: 698, bottom: 762, height: 64 }, 768)).toBe(70);
        // Below the viewport, or not shown
        expect(getToastOffset({ top: 900, bottom: 964, height: 64 }, 768)).toBe(0);
        expect(getToastOffset({ top: 0, bottom: 0, height: 0 }, 768)).toBe(0);
    });

    it('needs a PanneauRoot', () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        expect(() => render(<Show content={{ title: 'Saved' }} />)).toThrow(/PanneauRoot/);
    });
});

describe('useUndoToast', () => {
    function Remove({ onUndo }: { onUndo: () => void }) {
        const undoToast = useUndoToast();
        return (
            <Button
                onPress={() =>
                    undoToast?.({
                        title: '“Intro” removed',
                        undoneTitle: '“Intro” put back',
                        onUndo,
                    })
                }
            >
                {undoToast !== null ? 'Remove' : 'Remove, without undo'}
            </Button>
        );
    }

    it('offers “Undo”, and says it was undone in place of the first toast', async () => {
        const onUndo = vi.fn();
        render(
            <PanneauRoot>
                <Remove onUndo={onUndo} />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Remove' }));
        expect(screen.getByText('“Intro” removed')).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
        expect(onUndo).toHaveBeenCalledTimes(1);
        expect(screen.queryByText('“Intro” removed')).not.toBeInTheDocument();
        expect(screen.getByText('“Intro” put back')).toBeInTheDocument();
        // The undo of an undo isn't offered
        expect(screen.queryByRole('button', { name: 'Undo' })).not.toBeInTheDocument();
    });

    it('closes its toasts when the component unmounts, and keeps the others', async () => {
        const onUndo = vi.fn();
        function Page() {
            const [shown, setShown] = useState(true);
            return (
                <>
                    {shown ? <Remove onUndo={onUndo} /> : null}
                    <Show content={{ title: 'Saved' }} />
                    <Button onPress={() => setShown(false)}>Leave</Button>
                </>
            );
        }
        render(
            <PanneauRoot>
                <Page />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Remove' }));
        await userEvent.click(screen.getByRole('button', { name: 'Show' }));
        expect(screen.getByText('“Intro” removed')).toBeInTheDocument();

        await userEvent.click(screen.getByRole('button', { name: 'Leave' }));
        expect(screen.queryByText('“Intro” removed')).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Undo' })).not.toBeInTheDocument();
        expect(screen.getByText('Saved')).toBeInTheDocument();
        expect(onUndo).not.toHaveBeenCalled();
    });

    it('keeps the toast that says it was undone when the component unmounts', async () => {
        function Page() {
            const [shown, setShown] = useState(true);
            return (
                <>
                    {shown ? <Remove onUndo={() => undefined} /> : null}
                    <Button onPress={() => setShown(false)}>Leave</Button>
                </>
            );
        }
        render(
            <PanneauRoot>
                <Page />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Remove' }));
        await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
        await userEvent.click(screen.getByRole('button', { name: 'Leave' }));
        expect(screen.getByText('“Intro” put back')).toBeInTheDocument();
    });

    it('is null outside a PanneauRoot, where there is no toast region', () => {
        render(<Remove onUndo={() => undefined} />);
        expect(screen.getByRole('button', { name: 'Remove, without undo' })).toBeInTheDocument();
    });
});

describe('getToastTimeout', () => {
    it('gives about 5 seconds, longer for a longer text', () => {
        expect(getToastTimeout({ title: 'Saved' })).toBe(5000);
        const long = getToastTimeout({
            title: '“Spring contest” saved',
            description:
                'The entries of the contest are now open to the public, and the jury can start rating them from its own page.',
        });
        expect(long).toBeGreaterThan(5000);
        expect(long).toBeLessThanOrEqual(10000);
    });

    it('gives about 10 seconds with an action, instead of never', () => {
        expect(
            getToastTimeout({
                title: '3 entries archived',
                action: { label: 'Undo', onAction() {} },
            }),
        ).toBe(10000);
    });

    it('gives a link the time of a button', () => {
        const action = { label: 'Open my connections' };
        expect(
            getToastTimeout({ title: 'Renew the connection', action: { ...action, href: '/c' } }),
        ).toBe(
            getToastTimeout({
                title: 'Renew the connection',
                action: { ...action, onAction() {} },
            }),
        );
    });

    it('gives no timeout to an error', () => {
        expect(getToastTimeout({ title: 'The network is down', tone: 'danger' })).toBeNull();
    });
});

describe('wrapToastUpdate', () => {
    it('updates at once without view transitions', () => {
        const update = vi.fn();
        wrapToastUpdate(update);
        expect(update).toHaveBeenCalledTimes(1);
    });
});
