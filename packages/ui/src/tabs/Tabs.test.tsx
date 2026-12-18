import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Badge } from '../badge/Badge';
import { Tab, TabList, TabPanel, Tabs } from './Tabs';

describe('Tabs', () => {
    it('switches panels with the keyboard', async () => {
        render(
            <Tabs>
                <TabList aria-label="Sections">
                    <Tab id="content">Content</Tab>
                    <Tab id="seo">
                        SEO <Badge tone="danger">2</Badge>
                    </Tab>
                </TabList>
                <TabPanel id="content">Content panel</TabPanel>
                <TabPanel id="seo">SEO panel</TabPanel>
            </Tabs>,
        );
        expect(screen.getByRole('tabpanel')).toHaveTextContent('Content panel');
        await userEvent.click(screen.getByRole('tab', { name: 'Content' }));
        await userEvent.keyboard('{ArrowRight}');
        expect(screen.getByRole('tab', { name: /SEO/ })).toHaveAttribute('aria-selected', 'true');
        expect(screen.getByRole('tabpanel')).toHaveTextContent('SEO panel');
    });

    it('keeps hidden panels mounted with shouldForceMount', async () => {
        render(
            <Tabs>
                <TabList aria-label="Sections">
                    <Tab id="a">A</Tab>
                    <Tab id="b">B</Tab>
                </TabList>
                <TabPanel id="a" shouldForceMount>
                    <input aria-label="kept" />
                </TabPanel>
                <TabPanel id="b">B panel</TabPanel>
            </Tabs>,
        );
        await userEvent.click(screen.getByRole('tab', { name: 'B' }));
        expect(screen.getByLabelText('kept', { selector: 'input' })).toBeInTheDocument();
    });

    describe('in a row wider than its list', () => {
        const { scrollBy: originalScrollBy } = HTMLElement.prototype;
        afterEach(() => {
            vi.restoreAllMocks();
            HTMLElement.prototype.scrollBy = originalScrollBy;
        });

        it('scrolls the selected tab into view, at first and when it changes', async () => {
            // jsdom has no layout: the list is 300px wide, and each tab 100px.
            vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
                this: HTMLElement,
            ) {
                const tabs = [...(this.parentElement?.children ?? [])];
                const left = this.getAttribute('role') === 'tab' ? tabs.indexOf(this) * 100 : 0;
                const width = this.getAttribute('role') === 'tab' ? 100 : 300;
                return DOMRect.fromRect({ x: left, y: 0, width, height: 40 });
            });
            const scrollBy = vi.fn();
            HTMLElement.prototype.scrollBy = scrollBy;
            render(
                <Tabs defaultSelectedKey="e">
                    <TabList aria-label="Sections">
                        {['a', 'b', 'c', 'd', 'e'].map((id) => (
                            <Tab key={id} id={id}>
                                {id.toUpperCase()}
                            </Tab>
                        ))}
                    </TabList>
                    <TabPanel id="e">E panel</TabPanel>
                </Tabs>,
            );
            // The last tab, from 400 to 500px, ends 200px past the list.
            expect(scrollBy).toHaveBeenLastCalledWith({ left: 200 });
            await userEvent.click(screen.getByRole('tab', { name: 'E' }));
            await userEvent.keyboard('{Home}');
            expect(screen.getByRole('tab', { name: 'A' })).toHaveAttribute('aria-selected', 'true');
            // The first tab is already in the list's box (the rects don't move in jsdom).
            await userEvent.keyboard('{End}');
            expect(scrollBy).toHaveBeenLastCalledWith({ left: 200 });
            expect(scrollBy).toHaveBeenCalledTimes(2);
        });
    });
});
