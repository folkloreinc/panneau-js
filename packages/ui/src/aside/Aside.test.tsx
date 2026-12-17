import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Button } from '../button/Button';
import { Menu, MenuItem, MenuTrigger } from '../menu/Menu';
import { PanneauRoot } from '../root/PanneauRoot';
import { TextInput } from '../text-input/TextInput';
import { Aside, AsideLayout, AsidePanel, useAsidePanelShown } from './Aside';

afterEach(() => {
    window.localStorage.clear();
});

describe('Aside', () => {
    it('is a region with its title, its toolbar and its content', () => {
        render(
            <Aside label="Details: Article" title="Hello" toolbar={<button>Edit</button>}>
                <p>Values</p>
            </Aside>,
        );
        const region = screen.getByRole('region', { name: 'Details: Article' });
        expect(region).toContainElement(screen.getByRole('heading', { level: 2, name: 'Hello' }));
        expect(region).toContainElement(screen.getByRole('button', { name: 'Edit' }));
        expect(screen.getByText('Values')).toBeInTheDocument();
    });

    it('draws a skeleton of its title while it loads', () => {
        render(<Aside label="Details" isLoading />);
        expect(screen.queryByRole('heading')).not.toBeInTheDocument();
        expect(document.querySelector('.panneau-skeleton')).not.toBeNull();
    });

    it('closes with its button and with Escape', async () => {
        const onClose = vi.fn();
        render(
            <Aside label="Details" onClose={onClose}>
                <button>Inside</button>
            </Aside>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Close' }));
        expect(onClose).toHaveBeenCalledTimes(1);
        screen.getByRole('button', { name: 'Inside' }).focus();
        await userEvent.keyboard('{Escape}');
        expect(onClose).toHaveBeenCalledTimes(2);
    });

    it('widens, and remembers it under its key', async () => {
        render(<Aside label="Details" isWidenable storageKey="item-panel" />);
        expect(screen.getByRole('region')).not.toHaveAttribute('data-wide');
        await userEvent.click(screen.getByRole('button', { name: 'Widen the panel' }));
        expect(screen.getByRole('region')).toHaveAttribute('data-wide', 'true');
        expect(window.localStorage.getItem('panneau:item-panel-size')).toBe('wide');
        expect(screen.getByRole('button', { name: 'Narrow the panel' })).toBeInTheDocument();
    });

    it('starts widened when the browser remembers it', () => {
        window.localStorage.setItem('panneau:item-panel-size', 'wide');
        render(<Aside label="Details" isWidenable storageKey="item-panel" />);
        expect(screen.getByRole('region')).toHaveAttribute('data-wide', 'true');
    });

    it('shows what follows its title and its subtitle in its header', () => {
        render(
            <Aside
                label="Details"
                title="Hello"
                titleEnd={<span>Expired</span>}
                subtitle="Edited yesterday"
            />,
        );
        const header = screen.getByRole('region').querySelector('header');
        expect(header).toHaveTextContent('HelloExpiredEdited yesterday');
        expect(screen.getByRole('heading', { level: 2 })).toHaveProperty('textContent', 'Hello');
    });

    it('draws only the skeleton of its title while it loads, without what goes around it', () => {
        render(
            <Aside
                label="Details"
                isLoading
                titleEnd={<span>Expired</span>}
                subtitle="Edited yesterday"
            />,
        );
        expect(document.querySelector('.panneau-skeleton')).not.toBeNull();
        expect(screen.queryByText('Expired')).not.toBeInTheDocument();
        expect(screen.queryByText('Edited yesterday')).not.toBeInTheDocument();
    });

    it('goes to the previous and the next item with its buttons', async () => {
        const onPrevious = vi.fn();
        const onNext = vi.fn();
        render(
            <Aside
                label="Details"
                title="Hello"
                onPrevious={onPrevious}
                onNext={onNext}
                onClose={vi.fn()}
            />,
        );
        const buttons = screen.getAllByRole('button');
        expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual([
            'Previous item',
            'Next item',
            'Close',
        ]);
        await userEvent.click(screen.getByRole('button', { name: 'Previous item' }));
        await userEvent.click(screen.getByRole('button', { name: 'Next item' }));
        expect(onPrevious).toHaveBeenCalledTimes(1);
        expect(onNext).toHaveBeenCalledTimes(1);
    });

    it('disables the button without its callback, which keeps its label', () => {
        render(<Aside label="Details" onNext={vi.fn()} />);
        expect(screen.getByRole('button', { name: 'Previous item' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Next item' })).toBeEnabled();
    });

    it('takes the focus from the button that gets disabled at the last item', async () => {
        function Browse() {
            const [index, setIndex] = useState(0);
            return (
                <Aside
                    label="Details"
                    title={`Item ${String(index)}`}
                    {...(index > 0 ? { onPrevious: () => setIndex(index - 1) } : {})}
                    {...(index < 1 ? { onNext: () => setIndex(index + 1) } : {})}
                />
            );
        }
        render(<Browse />);
        await userEvent.click(screen.getByRole('button', { name: 'Next item' }));
        expect(screen.getByRole('heading')).toHaveTextContent('Item 1');
        expect(screen.getByRole('button', { name: 'Next item' })).toBeDisabled();
        expect(screen.getByRole('region')).toHaveFocus();
        await userEvent.keyboard('{ArrowUp}');
        expect(screen.getByRole('heading')).toHaveTextContent('Item 0');
    });

    it('has no previous and next buttons without their callbacks', () => {
        render(<Aside label="Details" title="Hello" />);
        expect(screen.queryByRole('button', { name: 'Previous item' })).not.toBeInTheDocument();
        expect(screen.getByRole('region')).not.toHaveAttribute('tabindex');
    });

    it('goes to the previous and the next item with ↑ and ↓ on itself', async () => {
        const onPrevious = vi.fn();
        const onNext = vi.fn();
        render(<Aside label="Details" onPrevious={onPrevious} onNext={onNext} />);
        const region = screen.getByRole('region');
        expect(region).toHaveAttribute('tabindex', '-1');
        region.focus();
        await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}');
        expect(onNext).toHaveBeenCalledTimes(2);
        expect(onPrevious).toHaveBeenCalledTimes(1);
        // With a modifier, the key is someone else's
        await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
        expect(onNext).toHaveBeenCalledTimes(2);
    });

    it('keeps the tabIndex it is given', () => {
        render(<Aside label="Details" onNext={vi.fn()} tabIndex={0} />);
        expect(screen.getByRole('region')).toHaveAttribute('tabindex', '0');
    });

    it('leaves the arrows to the controls inside it', async () => {
        const onPrevious = vi.fn();
        const onNext = vi.fn();
        render(
            <PanneauRoot>
                <Aside label="Details" onPrevious={onPrevious} onNext={onNext}>
                    <TextInput label="Name" />
                    <MenuTrigger>
                        <Button>Actions</Button>
                        <Menu aria-label="Actions">
                            <MenuItem id="edit">Edit</MenuItem>
                            <MenuItem id="delete">Delete</MenuItem>
                        </Menu>
                    </MenuTrigger>
                </Aside>
            </PanneauRoot>,
        );
        const region = screen.getByRole('region');
        await userEvent.click(screen.getByRole('textbox', { name: 'Name' }));
        await userEvent.keyboard('{ArrowDown}{ArrowUp}');
        await userEvent.click(screen.getByRole('button', { name: 'Previous item' }));
        expect(onPrevious).toHaveBeenCalledTimes(1);
        await userEvent.keyboard('{ArrowDown}');
        // A menu, in a portal, keeps the arrows to itself
        await userEvent.click(screen.getByRole('button', { name: 'Actions' }));
        const menu = await screen.findByRole('menu');
        expect(region).not.toContainElement(menu);
        await userEvent.keyboard('{ArrowDown}{ArrowUp}{ArrowDown}');
        expect(onNext).not.toHaveBeenCalled();
        expect(onPrevious).toHaveBeenCalledTimes(1);
    });

    it('leaves the arrows to what it shows in a portal, whose events bubble to it', async () => {
        const onNext = vi.fn();
        const onKeyDown = vi.fn();
        render(
            <div onKeyDown={onKeyDown}>
                <Aside label="Details" onNext={onNext}>
                    {createPortal(
                        <div role="dialog" aria-label="Preview" tabIndex={-1} />,
                        document.body,
                    )}
                </Aside>
            </div>,
        );
        screen.getByRole('dialog').focus();
        await userEvent.keyboard('{ArrowDown}');
        // The event went through the aside, which left it alone
        expect(onKeyDown).toHaveBeenCalledTimes(1);
        expect(onNext).not.toHaveBeenCalled();
    });

    it('has no header without a title or buttons', () => {
        render(<Aside label="Sidebar">Content</Aside>);
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
        expect(screen.getByRole('region').querySelector('header')).toBeNull();
    });
});

describe('AsidePanel', () => {
    it('collapses under its title, and remembers it under the key of its aside', async () => {
        render(
            <Aside label="Sidebar" storageKey="form-articles">
                <AsidePanel id="publication" title="Publication">
                    <p>Published</p>
                </AsidePanel>
            </Aside>,
        );
        const trigger = screen.getByRole('button', { name: 'Publication' });
        expect(trigger).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByText('Published')).toBeVisible();
        await userEvent.click(trigger);
        expect(trigger).toHaveAttribute('aria-expanded', 'false');
        expect(window.localStorage.getItem('panneau:form-articles-panel-publication')).toBe(
            'collapsed',
        );
    });

    it('starts collapsed with defaultCollapsed, unless the browser remembers it expanded', () => {
        window.localStorage.setItem('panneau:form-articles-panel-seo', 'expanded');
        render(
            <Aside label="Sidebar" storageKey="form-articles">
                <AsidePanel id="dates" title="Dates" defaultCollapsed>
                    Dates
                </AsidePanel>
                <AsidePanel id="seo" title="SEO" defaultCollapsed>
                    SEO
                </AsidePanel>
            </Aside>,
        );
        expect(screen.getByRole('button', { name: 'Dates' })).toHaveAttribute(
            'aria-expanded',
            'false',
        );
        expect(screen.getByRole('button', { name: 'SEO' })).toHaveAttribute(
            'aria-expanded',
            'true',
        );
    });

    it('is a titled section when it can not be collapsed, and its content without a title', () => {
        render(
            <Aside label="Sidebar">
                <AsidePanel title="Status" isCollapsible={false}>
                    Draft
                </AsidePanel>
                <AsidePanel>Plain</AsidePanel>
            </Aside>,
        );
        expect(screen.getByRole('heading', { level: 3, name: 'Status' })).toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
        expect(screen.getByText('Plain')).toBeInTheDocument();
    });
});

describe('AsideLayout', () => {
    it('keeps its content in place when the aside opens', () => {
        const { rerender } = render(
            <AsideLayout>
                <input aria-label="Search" />
            </AsideLayout>,
        );
        const input = screen.getByRole('textbox', { name: 'Search' });
        rerender(
            <AsideLayout aside={<Aside label="Details">Values</Aside>} narrow="overlay">
                <input aria-label="Search" />
            </AsideLayout>,
        );
        expect(screen.getByRole('textbox', { name: 'Search' })).toBe(input);
        expect(screen.getByRole('region', { name: 'Details' })).toBeInTheDocument();
    });

    it('puts the aside over the content at every width with placement="overlay"', () => {
        const { container } = render(
            <AsideLayout aside={<Aside label="Details">Values</Aside>} placement="overlay">
                <input aria-label="Search" />
            </AsideLayout>,
        );
        const grid = container.querySelector('.panneau-aside-layout > div');
        expect(grid?.className).toMatch(/overlay/);
        expect(grid?.className).toMatch(/alwaysOverlay/);
        expect(grid?.className).not.toMatch(/withAside/);
    });

    describe('with narrow="before"', () => {
        let width = 0;
        const observers: (() => void)[] = [];
        const resize = (next: number) => {
            width = next;
            act(() => {
                for (const observe of observers) {
                    observe();
                }
            });
        };
        beforeEach(() => {
            observers.length = 0;
            vi.stubGlobal(
                'ResizeObserver',
                class {
                    constructor(callback: () => void) {
                        observers.push(callback);
                    }
                    observe() {}
                    disconnect() {}
                },
            );
            vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => width);
        });
        afterEach(() => {
            vi.unstubAllGlobals();
            vi.restoreAllMocks();
        });

        const renderLayout = (onBeforeChange = vi.fn()) =>
            render(
                <AsideLayout
                    narrow="before"
                    onBeforeChange={onBeforeChange}
                    aside={
                        <Aside label="Sidebar" title="Sidebar" summary="Publication · Files">
                            <input aria-label="Date" />
                        </Aside>
                    }
                >
                    <input aria-label="Title" />
                </AsideLayout>,
            );

        it('puts the aside beside the content from 56rem, after it in the page', () => {
            width = 1000;
            const onBeforeChange = vi.fn();
            renderLayout(onBeforeChange);
            const aside = screen.getByRole('region', { name: 'Sidebar' });
            expect(aside).not.toHaveAttribute('data-before');
            expect(
                screen.getByRole('textbox', { name: 'Title' }).compareDocumentPosition(aside) &
                    Node.DOCUMENT_POSITION_FOLLOWING,
            ).toBeTruthy();
            expect(screen.getByRole('heading', { name: 'Sidebar' })).toBeInTheDocument();
            expect(screen.queryByRole('button', { name: 'Publication · Files' })).toBeNull();
            expect(onBeforeChange).toHaveBeenLastCalledWith(false);
        });

        it('puts it before the content when narrower, collapsed, with its summary', async () => {
            width = 400;
            const onBeforeChange = vi.fn();
            renderLayout(onBeforeChange);
            const aside = screen.getByRole('region', { name: 'Sidebar' });
            expect(aside).toHaveAttribute('data-before');
            expect(
                aside.compareDocumentPosition(screen.getByRole('textbox', { name: 'Title' })) &
                    Node.DOCUMENT_POSITION_FOLLOWING,
            ).toBeTruthy();
            expect(onBeforeChange).toHaveBeenLastCalledWith(true);
            const toggle = screen.getByRole('button', { name: 'Publication · Files' });
            expect(toggle).toHaveAttribute('aria-expanded', 'false');
            expect(screen.queryByRole('textbox', { name: 'Date' })).toBeNull();
            await userEvent.click(toggle);
            expect(toggle).toHaveAttribute('aria-expanded', 'true');
            expect(screen.getByRole('textbox', { name: 'Date' })).toBeVisible();
        });

        it('shows what follows its title on its button, and takes ↑ and ↓ there', async () => {
            width = 400;
            const onNext = vi.fn();
            render(
                <AsideLayout
                    narrow="before"
                    aside={
                        <Aside
                            label="Sidebar"
                            title="Article"
                            titleEnd={<span>Expired</span>}
                            subtitle="Edited yesterday"
                            onNext={onNext}
                        />
                    }
                >
                    <input aria-label="Title" />
                </AsideLayout>,
            );
            expect(screen.getByRole('button', { name: 'Article Expired' })).toBeInTheDocument();
            expect(screen.queryByText('Edited yesterday')).toBeNull();
            expect(screen.queryByRole('button', { name: 'Next item' })).toBeNull();
            screen.getByRole('region', { name: 'Sidebar' }).focus();
            await userEvent.keyboard('{ArrowDown}');
            expect(onNext).toHaveBeenCalledTimes(1);
        });

        it('does not repeat the title of a panel that its button names (#503)', async () => {
            width = 400;
            render(
                <AsideLayout
                    narrow="before"
                    aside={
                        <Aside label="Sidebar" summary="Publication">
                            <AsidePanel id="publication" title="Publication" defaultCollapsed>
                                <input aria-label="Date" />
                            </AsidePanel>
                        </Aside>
                    }
                >
                    <input aria-label="Title" />
                </AsideLayout>,
            );
            await userEvent.click(screen.getByRole('button', { name: 'Publication' }));
            // One button and one heading named Publication: the aside's, not the panel's
            expect(screen.getAllByRole('button', { name: 'Publication' })).toHaveLength(1);
            expect(screen.getAllByRole('heading', { name: 'Publication' })).toHaveLength(1);
            // Its content shows, under one disclosure only, and keeps its name
            const date = screen.getByRole('textbox', { name: 'Date' });
            expect(date).toBeVisible();
            resize(1000);
            // Beside the content, the panel has its title again, and its own state (collapsed
            // here), with the same field
            expect(screen.getByRole('button', { name: 'Publication' })).toHaveAttribute(
                'aria-expanded',
                'false',
            );
            expect(date.isConnected).toBe(true);
        });

        it('keeps the titles of panels that its button names together', async () => {
            width = 400;
            render(
                <AsideLayout
                    narrow="before"
                    aside={
                        <Aside label="Sidebar" summary="Publication · Files">
                            <AsidePanel title="Publication">Publication</AsidePanel>
                            <AsidePanel title="Files">Files</AsidePanel>
                        </Aside>
                    }
                >
                    <input aria-label="Title" />
                </AsideLayout>,
            );
            await userEvent.click(screen.getByRole('button', { name: 'Publication · Files' }));
            expect(screen.getByRole('button', { name: 'Publication' })).toBeInTheDocument();
            expect(screen.getByRole('button', { name: 'Files' })).toBeInTheDocument();
        });

        it('moves the aside without losing what it holds', async () => {
            width = 1000;
            renderLayout();
            const date = screen.getByRole('textbox', { name: 'Date' });
            await userEvent.type(date, '2026');
            resize(400);
            await userEvent.click(screen.getByRole('button', { name: 'Publication · Files' }));
            expect(screen.getByRole('textbox', { name: 'Date' })).toBe(date);
            expect(date).toHaveValue('2026');
            resize(1000);
            expect(screen.getByRole('textbox', { name: 'Date' })).toBe(date);
            expect(screen.queryByRole('button', { name: 'Publication · Files' })).toBeNull();
        });
    });
});

describe('useAsidePanelShown', () => {
    function Probe() {
        return <span data-testid="probe">{useAsidePanelShown() ? 'shown' : 'hidden'}</span>;
    }

    it('says whether the content of a panel shows, and that it does outside an aside', async () => {
        const user = userEvent.setup();
        const { unmount } = render(<Probe />);
        expect(screen.getByTestId('probe')).toHaveTextContent('shown');
        unmount();
        render(
            <Aside label="Sidebar">
                <AsidePanel title="Usages" defaultCollapsed>
                    <Probe />
                </AsidePanel>
            </Aside>,
        );
        // Collapsed, its content stays rendered, hidden
        expect(screen.getByTestId('probe')).toHaveTextContent('hidden');
        await user.click(screen.getByRole('button', { name: 'Usages' }));
        expect(screen.getByTestId('probe')).toHaveTextContent('shown');
    });
});
