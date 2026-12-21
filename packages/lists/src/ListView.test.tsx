import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Archive } from 'lucide-react';
import type { ReactElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { PanneauProvider, createList, createMemoryRouter, definePlugin } from '@panneau/core';
import { fr } from '@panneau/intl';
import type { Action, Field } from '@panneau/protocol';
import { PanneauRoot } from '@panneau/ui';
import { lucideIconLoader } from '@panneau/ui/named-icons';

import { List } from './List';
import { ListView } from './ListView';
import './__fixtures__/lazyChunks';
import {
    columns,
    edit,
    editLink,
    exportAction,
    manyPages,
    pages,
    publish,
    remove,
    showLink,
    statusField,
} from './__fixtures__/pages';
import { renderList } from './__fixtures__/render';
import type {
    DisplayProps,
    FilterControlProps,
    ListActionEvent,
    ListColumn,
    ListInlineEditHandler,
    ListItem,
} from './types';

function rowTitles() {
    return screen
        .getAllByRole('row')
        .slice(1)
        .map((row) => within(row).getAllByRole('cell')[0]?.textContent ?? '');
}

describe('List', () => {
    it('renders items in a table, with displays', () => {
        renderList(<List columns={columns} items={pages} />);
        const table = screen.getByRole('table', { name: 'Items' });
        expect(
            within(table)
                .getAllByRole('columnheader')
                .map((header) => header.textContent),
        ).toEqual(['Title', 'Status', 'Published on']);
        const first = within(table).getAllByRole('row')[1];
        expect(first).toBeDefined();
        expect(first).toHaveTextContent('About us');
        expect(first).toHaveTextContent('Published');
        expect(first?.querySelector('time')).toHaveAttribute('dateTime', '2026-03-02');
    });

    it('sorts from the column headers: ascending, descending, then back to the default', async () => {
        const user = userEvent.setup();
        renderList(<List columns={columns} items={pages} />);
        const header = screen.getByRole('columnheader', { name: /Title/ });
        expect(header).toHaveAttribute('aria-sort', 'none');
        await user.click(within(header).getByRole('button'));
        expect(header).toHaveAttribute('aria-sort', 'ascending');
        expect(rowTitles()).toEqual(['TitleAbout us', 'TitleBlog', 'TitleContact']);
        await user.click(within(header).getByRole('button'));
        expect(header).toHaveAttribute('aria-sort', 'descending');
        expect(rowTitles()[0]).toContain('Contact');
        await user.click(within(header).getByRole('button'));
        expect(header).toHaveAttribute('aria-sort', 'none');
    });

    it('says how many items a search finds, or that none match, in one polite message', async () => {
        const user = userEvent.setup();
        renderList(<List columns={columns} items={pages} search />);
        const status = screen
            .getAllByRole('status')
            .find((element) => element.textContent === '') as HTMLElement;
        expect(status).toBeDefined();
        const search = screen.getByRole('searchbox', { name: 'Search' });
        await user.type(search, 'blog');
        await waitFor(() => expect(status.textContent).toBe('1 item'));
        await user.type(search, 'zzz');
        await waitFor(() =>
            expect(status).toHaveTextContent('No items match the search or the filters.'),
        );
        // Only one message: the empty state itself isn't a status
        expect(
            screen
                .getAllByRole('status')
                .filter((element) => element.textContent?.includes('No items match')),
        ).toEqual([status]);
    });

    it('opens with the default of a filter, and shows every item once it is removed', async () => {
        const user = userEvent.setup();
        renderList(
            <List
                columns={columns}
                items={pages}
                filters={[{ id: 'status', type: 'select', label: 'Status', default: 'draft' }]}
                fields={[statusField]}
            />,
        );
        expect(rowTitles()).toEqual(['TitleContact', 'TitleBlog']);
        const chips = screen.getByRole('list', { name: 'Active filters' });
        await user.click(
            within(chips).getByRole('button', { name: 'Remove the filter Status: Draft' }),
        );
        expect(screen.getAllByRole('row')).toHaveLength(4);
        expect(screen.queryByRole('list', { name: 'Active filters' })).toBeNull();
    });

    it('searches once the user stops typing, and shows the search as a chip', async () => {
        const user = userEvent.setup();
        renderList(<List columns={columns} items={pages} search />);
        await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'blog');
        await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(2));
        const chips = screen.getByRole('list', { name: 'Active filters' });
        await user.click(
            within(chips).getByRole('button', { name: 'Remove the filter Search: blog' }),
        );
        expect(screen.getAllByRole('row')).toHaveLength(4);
        expect(screen.getByRole('searchbox')).toHaveValue('');
    });

    it('filters with a select, using the options of the field, and removes it from its chip', async () => {
        const user = userEvent.setup();
        renderList(
            <List columns={columns} items={pages} filters={[{ id: 'status', type: 'select' }]} />,
        );
        await user.click(screen.getByRole('button', { name: /Status/ }));
        await user.click(await screen.findByRole('option', { name: 'Draft' }));
        expect(screen.getAllByRole('row')).toHaveLength(3);
        const chips = screen.getByRole('list', { name: 'Active filters' });
        expect(chips).toHaveTextContent('Status: Draft');
        await user.click(screen.getByRole('button', { name: 'Remove the filter Status: Draft' }));
        expect(screen.getAllByRole('row')).toHaveLength(4);
        expect(screen.queryByRole('list', { name: 'Active filters' })).not.toBeInTheDocument();
    });

    it('filters with a toggle', async () => {
        const user = userEvent.setup();
        const items = [
            { id: '1', title: 'One', featured: true },
            { id: '2', title: 'Two', featured: false },
        ];
        renderList(
            <List
                columns={[{ id: 'title', label: 'Title' }]}
                items={items}
                filters={[{ id: 'featured', type: 'toggle', label: 'Featured' }]}
            />,
        );
        await user.click(screen.getByRole('switch', { name: 'Featured' }));
        expect(screen.getAllByRole('row')).toHaveLength(2);
        expect(screen.getByRole('list', { name: 'Active filters' })).toHaveTextContent('Featured');
    });

    it('says when nothing matches, and clears the filters', async () => {
        const user = userEvent.setup();
        const list = createList({ query: { filter: { status: 'archived' } } });
        renderList(
            <ListView
                list={list}
                columns={columns}
                items={[]}
                filters={[{ id: 'status', type: 'select' }]}
                fields={[statusField]}
            />,
        );
        expect(screen.getByText('No items match the search or the filters.')).toBeInTheDocument();
        await user.click(screen.getAllByRole('button', { name: 'Clear all' })[0] as HTMLElement);
        expect(list.getState().query.filter).toBeUndefined();
    });

    it('paginates, with the range and the page size', async () => {
        const user = userEvent.setup();
        renderList(<List columns={columns} items={manyPages(45)} perPageOptions={[10, 50]} />);
        const pagination = screen.getByRole('navigation', { name: 'Pagination' });
        expect(pagination).toHaveTextContent('1–20 of 45');
        expect(within(pagination).getByRole('button', { name: 'Previous page' })).toBeDisabled();
        await user.click(within(pagination).getByRole('button', { name: 'Next page' }));
        await user.click(within(pagination).getByRole('button', { name: 'Next page' }));
        expect(pagination).toHaveTextContent('41–45 of 45');
        expect(pagination).toHaveTextContent('Page 3 of 3');
        expect(within(pagination).getByRole('button', { name: 'Next page' })).toBeDisabled();
        await user.click(within(pagination).getByRole('button', { name: /Per page/ }));
        await user.click(await screen.findByRole('option', { name: '50' }));
        expect(pagination).toHaveTextContent('1–45 of 45');
    });

    it('shows cards, with a sort menu', async () => {
        const user = userEvent.setup();
        renderList(
            <List
                columns={columns}
                items={pages}
                layouts={{
                    available: ['table', 'cards'],
                }}
            />,
        );
        await user.click(screen.getByRole('radio', { name: 'Cards' }));
        expect(screen.queryByRole('table')).not.toBeInTheDocument();
        const cards = screen.getByRole('list', { name: 'Items' });
        expect(within(cards).getAllByRole('listitem')).toHaveLength(3);
        expect(within(cards).getAllByRole('listitem')[0]).toHaveTextContent('StatusPublished');
        await user.click(screen.getByRole('button', { name: 'Sort by' }));
        await user.click(await screen.findByRole('menuitemradio', { name: 'Title, descending' }));
        expect(within(cards).getAllByRole('listitem')[0]).toHaveTextContent('Contact');
        // The button says the sort: the column, and its direction in its name
        expect(
            screen.getByRole('button', { name: 'Sort by: Title, descending' }),
        ).toHaveTextContent('Title');
    });

    it('uses the displays of plugins and of props', () => {
        const Upper = ({ value }: DisplayProps) => <strong>{String(value).toUpperCase()}</strong>;
        renderList(
            <PanneauProvider plugins={[definePlugin({ id: 'test', displays: { status: Upper } })]}>
                <List
                    columns={[
                        { id: 'status', display: 'status' },
                        { id: 'id', label: 'Id', render: (item) => `#${item.id}` },
                    ]}
                    items={pages.slice(0, 1)}
                />
            </PanneauProvider>,
        );
        expect(screen.getByText('PUBLISHED')).toBeInTheDocument();
        expect(screen.getByText('#1')).toBeInTheDocument();
    });

    it('keeps the query in the router of the provider', async () => {
        const user = userEvent.setup();
        const router = createMemoryRouter('page=2');
        renderList(
            <PanneauProvider router={router}>
                <List columns={columns} items={manyPages(30)} />
            </PanneauProvider>,
        );
        expect(screen.getByRole('navigation')).toHaveTextContent('21–30 of 30');
        await user.click(screen.getByRole('button', { name: 'Previous page' }));
        expect(router.getSearch()).toBe('');
    });

    it('lists the items of a filter on ids, as a chip that removes it', async () => {
        const user = userEvent.setup();
        const router = createMemoryRouter(
            `filter[ids][]=${pages[0]?.id ?? ''}&filter[ids][]=${pages[2]?.id ?? ''}`,
        );
        renderList(
            <PanneauProvider router={router}>
                <List columns={columns} items={pages} />
            </PanneauProvider>,
        );
        expect(screen.getAllByRole('row')).toHaveLength(3);
        const chips = screen.getByRole('list', { name: 'Active filters' });
        expect(chips).toHaveTextContent('2 items');
        await user.click(within(chips).getByRole('button', { name: 'Remove the filter 2 items' }));
        expect(screen.getAllByRole('row')).toHaveLength(4);
        expect(router.getSearch()).toBe('');
    });

    it('translates its messages', () => {
        renderList(<List columns={columns} items={manyPages(30)} search />, {
            locale: 'fr',
            messages: fr,
        });
        expect(screen.getByRole('searchbox', { name: 'Rechercher' })).toBeInTheDocument();
        expect(screen.getByRole('navigation')).toHaveTextContent('1–20 sur 30');
    });
});

describe('ListView', () => {
    it('draws skeleton rows of its columns while the first page loads', () => {
        const { container } = renderList(
            <ListView
                list={createList({ defaults: { perPage: 4 } })}
                columns={columns}
                items={undefined}
            />,
        );
        expect(screen.getByRole('status')).toHaveTextContent('Loading the items…');
        expect(screen.queryByRole('progressbar')).toBeNull();
        const region = container.querySelector('[aria-busy="true"]');
        expect(region?.querySelector('[inert]')).not.toBeNull();
        expect(
            [...(region?.querySelectorAll('th') ?? [])].map((header) => header.textContent),
        ).toEqual(['Title', 'Status', 'Published on']);
        expect(region?.querySelectorAll('tbody tr')).toHaveLength(4);
        expect(region?.querySelectorAll('td .panneau-skeleton')).toHaveLength(4 * columns.length);
    });

    it('draws at most the rows that fit, in the layout of the list', () => {
        const { container } = renderList(
            <ListView
                list={createList({ defaults: { perPage: 100 } })}
                columns={columns}
                items={undefined}
                layouts={{
                    current: 'cards',
                }}
            />,
        );
        expect(container.querySelectorAll('[aria-busy="true"] li')).toHaveLength(10);
    });

    it('shows an error with a retry when the first page fails', async () => {
        const user = userEvent.setup();
        const onRetry = vi.fn();
        const list = createList();
        const { rerender } = renderList(
            <ListView list={list} columns={columns} items={undefined} />,
        );
        expect(screen.getByRole('status')).toBeInTheDocument();
        rerender(
            <PanneauRoot>
                <ListView
                    list={list}
                    columns={columns}
                    items={undefined}
                    error={new Error('Network down')}
                    onRetry={onRetry}
                />
            </PanneauRoot>,
        );
        expect(screen.getByText('The items could not be loaded.')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Try again' }));
        expect(onRetry).toHaveBeenCalled();
    });

    it('shows its empty message', () => {
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={[]}
                emptyMessage="No pages yet."
            />,
        );
        expect(screen.getByText('No pages yet.')).toBeInTheDocument();
    });

    it('selects items, the page, then every matching item, and runs a selection action', async () => {
        const user = userEvent.setup();
        const list = createList({ query: { filter: { status: 'draft' } } });
        const onAction = vi.fn();
        renderList(
            <ListView
                list={list}
                columns={columns}
                items={pages.slice(1)}
                total={40}
                actions={{
                    available: [publish],
                    onRun: onAction,
                }}
            />,
        );
        await user.click(screen.getByRole('button', { name: 'Select' }));
        await user.click(screen.getByRole('checkbox', { name: 'Select Contact' }));
        expect(screen.getByText('1 item selected')).toBeInTheDocument();
        await user.click(screen.getByRole('checkbox', { name: 'Select every item of the page' }));
        expect(screen.getByText('2 items selected')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Select all 40 items' }));
        expect(screen.getByText('All 40 items are selected, on every page.')).toBeInTheDocument();
        await user.click(screen.getByRole('checkbox', { name: 'Select Blog' }));
        expect(screen.getByText('All 39 items are selected, on every page.')).toBeInTheDocument();

        const bar = screen.getByText(/selected, on every page/).parentElement as HTMLElement;
        await user.click(within(bar).getByRole('button', { name: 'Publish' }));
        const dialog = await screen.findByRole('alertdialog', { name: 'Publish?' });
        expect(dialog).toHaveTextContent('Publish 39 pages?');
        await user.click(within(dialog).getByRole('button', { name: 'Publish' }));
        expect(onAction).toHaveBeenCalledWith(
            expect.objectContaining({
                scope: 'selection',
                count: 39,
                selection: { query: { filter: { status: 'draft' } }, except: ['3'] },
            }),
        );
        await waitFor(() => expect(screen.queryByText(/selected/)).not.toBeInTheDocument());
    });

    it('asks the backend how many matching items an action will skip (a dry run)', async () => {
        const user = userEvent.setup();
        const list = createList({ query: { filter: { status: 'draft' } } });
        const onAction = vi.fn();
        let answer: (preview: { skipped: number }) => void = () => undefined;
        const previewAction = vi.fn(
            () =>
                new Promise<{ skipped: number }>((resolve) => {
                    answer = resolve;
                }),
        );
        renderList(
            <ListView
                list={list}
                columns={columns}
                items={pages.slice(1)}
                total={40}
                actions={{
                    available: [{ ...publish, dryRun: true }],
                    onRun: onAction,
                    preview: previewAction,
                }}
            />,
        );
        await user.click(screen.getByRole('button', { name: 'Select' }));
        await user.click(screen.getByRole('checkbox', { name: 'Select every item of the page' }));
        await user.click(screen.getByRole('button', { name: 'Select all 40 items' }));
        const bar = screen.getByText(/selected, on every page/).parentElement as HTMLElement;
        await user.click(within(bar).getByRole('button', { name: 'Publish' }));
        expect(previewAction).toHaveBeenCalledWith(
            expect.objectContaining({ selection: { query: { filter: { status: 'draft' } } } }),
        );
        const dialog = await screen.findByRole('alertdialog', { name: 'Publish?' });
        expect(dialog).toHaveTextContent('Checking which items allow it…');
        // Pending, not disabled: it has the focus, and ignores presses (decision 0095)
        const confirm = within(dialog).getByRole('button', { name: 'Publish' });
        await waitFor(() => expect(confirm).toHaveFocus());
        await user.click(confirm);
        expect(onAction).not.toHaveBeenCalled();
        act(() => answer({ skipped: 12 }));
        await waitFor(() =>
            expect(dialog).toHaveTextContent(
                '12 selected items don’t allow it and will be skipped.',
            ),
        );
        await user.click(within(dialog).getByRole('button', { name: 'Publish' }));
        expect(onAction).toHaveBeenCalledWith(expect.objectContaining({ count: 40 }));
    });

    it('runs at once when the dry run skips nothing and the action asks no confirmation', async () => {
        const user = userEvent.setup();
        const list = createList();
        const onAction = vi.fn();
        renderList(
            <ListView
                list={list}
                columns={columns}
                items={pages}
                total={40}
                actions={{
                    available: [{ ...publish, confirm: undefined, dryRun: true }],
                    onRun: onAction,
                    preview: () => Promise.resolve({ skipped: 0 }),
                }}
            />,
        );
        await user.click(screen.getByRole('button', { name: 'Select' }));
        await user.click(screen.getByRole('checkbox', { name: 'Select every item of the page' }));
        await user.click(screen.getByRole('button', { name: 'Select all 40 items' }));
        const bar = screen.getByText(/selected, on every page/).parentElement as HTMLElement;
        await user.click(within(bar).getByRole('button', { name: 'Publish' }));
        await waitFor(() => expect(onAction).toHaveBeenCalledTimes(1));
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });

    it('offers the items that go with the deleted one, checked when the backend says so, and sends the chosen ones (decision 0137)', async () => {
        const user = userEvent.setup();
        const onAction = vi.fn(() => Promise.resolve());
        const related = { ...remove, confirm: undefined, undoable: true, related: true };
        const groups = [
            {
                id: 'events',
                resource: 'events',
                label: 'Events',
                items: [{ id: '12', title: 'Screening in Rimouski' }],
                total: 1,
                checked: true,
            },
            {
                id: 'notes',
                resource: 'notes',
                label: 'Notes',
                items: [{ id: '3', title: 'A' }],
                total: 1,
                undoable: false,
            },
            { id: 'logs', resource: 'logs', label: 'Logs', items: [], total: 250 },
        ];
        const previewAction = vi.fn((event: ListActionEvent) =>
            Promise.resolve(
                event.item?.id === pages[0]?.id ? { skipped: 0 } : { skipped: 0, related: groups },
            ),
        );
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                actions={{ available: [related], onRun: onAction, preview: previewAction }}
            />,
        );
        // Nothing goes with it: deleted at once, as an undoable delete is
        await user.click(screen.getByRole('button', { name: 'Delete: About us' }));
        await waitFor(() => expect(onAction).toHaveBeenCalledTimes(1));
        expect(onAction).toHaveBeenLastCalledWith(expect.not.objectContaining({ related: {} }));
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
        // Items go with it: the delete asks, with a checkbox per group
        await user.click(screen.getByRole('button', { name: 'Delete: Contact' }));
        const dialog = await screen.findByRole('alertdialog');
        const events = within(dialog).getByRole('checkbox', { name: 'Events (1)' });
        expect(events).toBeChecked();
        expect(dialog).toHaveTextContent('Also delete');
        expect(dialog).toHaveTextContent('Screening in Rimouski');
        const notes = within(dialog).getByRole('checkbox', { name: 'Notes (1)' });
        expect(notes).not.toBeChecked();
        expect(dialog).toHaveTextContent('They can’t be put back.');
        // Too many to list: it can't be chosen, and says why
        expect(within(dialog).getByRole('checkbox', { name: 'Logs (250)' })).toBeDisabled();
        expect(dialog).toHaveTextContent('Too many to include here');
        await user.click(events);
        await user.click(notes);
        await user.click(within(dialog).getByRole('button', { name: 'Delete' }));
        expect(onAction).toHaveBeenLastCalledWith(
            expect.objectContaining({ count: 1, related: { notes: ['3'] } }),
        );
    });

    it('lets the user uncheck the items of a group one by one (decision 0137)', async () => {
        const user = userEvent.setup();
        const onAction = vi.fn(() => Promise.resolve());
        const related = { ...remove, confirm: undefined, undoable: true, related: true };
        const groups = [
            {
                id: 'events',
                resource: 'events',
                label: 'Events',
                items: [
                    { id: '12', title: 'Rimouski' },
                    { id: '13', title: 'Gaspé' },
                    { id: '14' },
                ],
                total: 3,
                checked: true,
            },
        ];
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                actions={{
                    available: [related],
                    onRun: onAction,
                    preview: () => Promise.resolve({ skipped: 0, related: groups }),
                }}
            />,
        );
        await user.click(screen.getByRole('button', { name: 'Delete: Contact' }));
        const dialog = await screen.findByRole('alertdialog');
        const group = within(dialog).getByRole('checkbox', { name: 'Events (3)' });
        const choose = within(dialog).getByRole('button', { name: 'Choose items' });
        expect(choose).toHaveAttribute('aria-expanded', 'false');
        await user.click(choose);
        expect(choose).toHaveAttribute('aria-expanded', 'true');
        const gaspe = within(dialog).getByRole('checkbox', { name: 'Gaspé' });
        expect(gaspe).toBeChecked();
        expect(within(dialog).getByRole('checkbox', { name: 'Item 14' })).toBeChecked();
        // Unchecking one item leaves the group partly checked
        await user.click(gaspe);
        expect(group).toBePartiallyChecked();
        await user.click(within(dialog).getByRole('button', { name: 'Delete' }));
        expect(onAction).toHaveBeenLastCalledWith(
            expect.objectContaining({ related: { events: ['12', '14'] } }),
        );
    });

    it('checks a group with one item alone, and unchecks it with its last item (decision 0137)', async () => {
        const user = userEvent.setup();
        const onAction = vi.fn(() => Promise.resolve());
        const related = { ...remove, confirm: undefined, undoable: true, related: true };
        const groups = [
            {
                id: 'events',
                resource: 'events',
                label: 'Events',
                items: [
                    { id: '12', title: 'Rimouski' },
                    { id: '13', title: 'Gaspé' },
                ],
                total: 2,
            },
        ];
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                actions={{
                    available: [related],
                    onRun: onAction,
                    preview: () => Promise.resolve({ skipped: 0, related: groups }),
                }}
            />,
        );
        await user.click(screen.getByRole('button', { name: 'Delete: Contact' }));
        const dialog = await screen.findByRole('alertdialog');
        const group = within(dialog).getByRole('checkbox', { name: 'Events (2)' });
        expect(group).not.toBeChecked();
        await user.click(within(dialog).getByRole('button', { name: 'Choose items' }));
        const rimouski = within(dialog).getByRole('checkbox', { name: 'Rimouski' });
        await user.click(rimouski);
        expect(group).toBePartiallyChecked();
        expect(within(dialog).getByRole('checkbox', { name: 'Gaspé' })).not.toBeChecked();
        await user.click(rimouski);
        expect(group).not.toBeChecked();
        expect(group).not.toBePartiallyChecked();
        // The group's checkbox takes them all again
        await user.click(group);
        await user.click(within(dialog).getByRole('button', { name: 'Delete' }));
        expect(onAction).toHaveBeenLastCalledWith(
            expect.objectContaining({ related: { events: ['12', '13'] } }),
        );
    });

    it('runs the deletes of two rows whose backend answers come late, and keeps a confirmation open until it closes (decision 0137)', async () => {
        const user = userEvent.setup();
        const onAction = vi.fn(() => Promise.resolve());
        const related = { ...remove, confirm: undefined, undoable: true, related: true };
        const groups = [
            {
                id: 'events',
                resource: 'events',
                label: 'Events',
                items: [{ id: '12', title: 'Screening' }],
                total: 1,
            },
        ];
        const answers: Array<(result: { skipped: number; related?: typeof groups }) => void> = [];
        const previewAction = vi.fn(
            () =>
                new Promise<{ skipped: number; related?: typeof groups }>((resolve) => {
                    answers.push(resolve);
                }),
        );
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                actions={{ available: [related], onRun: onAction, preview: previewAction }}
            />,
        );
        await user.click(screen.getByRole('button', { name: 'Delete: About us' }));
        await user.click(screen.getByRole('button', { name: 'Delete: Contact' }));
        expect(previewAction).toHaveBeenCalledTimes(2);
        // The second one asks first; the first one, with nothing to choose, still runs
        act(() => answers[1]?.({ skipped: 0, related: groups }));
        const dialog = await screen.findByRole('alertdialog');
        act(() => answers[0]?.({ skipped: 0 }));
        await waitFor(() => expect(onAction).toHaveBeenCalledTimes(1));
        expect(onAction).toHaveBeenLastCalledWith(
            expect.objectContaining({ item: expect.objectContaining({ id: pages[0]?.id }) }),
        );
        // The confirmation of the second one is still open
        expect(dialog).toBeInTheDocument();
        await user.click(within(dialog).getByRole('button', { name: 'Delete' }));
        await waitFor(() => expect(onAction).toHaveBeenCalledTimes(2));
        expect(onAction).toHaveBeenLastCalledWith(
            expect.objectContaining({ item: expect.objectContaining({ id: pages[1]?.id }) }),
        );
    });

    it('keeps the confirmation of a late backend answer until the open one closes (decision 0137)', async () => {
        const user = userEvent.setup();
        const onAction = vi.fn(() => Promise.resolve());
        const related = { ...remove, confirm: undefined, undoable: true, related: true };
        const groups = (title: string) => [
            {
                id: 'events',
                resource: 'events',
                label: 'Events',
                items: [{ id: title, title }],
                total: 1,
            },
        ];
        const answers: Array<(result: { skipped: number; related: unknown[] }) => void> = [];
        const previewAction = vi.fn(
            () =>
                new Promise<{ skipped: number; related: unknown[] }>((resolve) => {
                    answers.push(resolve);
                }),
        );
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                actions={{
                    available: [related],
                    onRun: onAction,
                    preview: previewAction as never,
                }}
            />,
        );
        await user.click(screen.getByRole('button', { name: 'Delete: About us' }));
        await user.click(screen.getByRole('button', { name: 'Delete: Contact' }));
        act(() => answers[0]?.({ skipped: 0, related: groups('First') }));
        const first = await screen.findByRole('alertdialog');
        act(() => answers[1]?.({ skipped: 0, related: groups('Second') }));
        expect(first).toHaveTextContent('First');
        expect(first).not.toHaveTextContent('Second');
        await user.click(within(first).getByRole('button', { name: 'Cancel' }));
        // The second one opens once the first one closes
        await waitFor(() => expect(screen.getByRole('alertdialog')).toHaveTextContent('Second'));
        expect(onAction).not.toHaveBeenCalled();
    });

    it('runs an undoable action at once, and confirms it above the limit of the undo', async () => {
        const user = userEvent.setup();
        const onAction = vi.fn(() => Promise.resolve());
        const undoable = { ...remove, confirm: undefined, undoable: true, dryRun: true };
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                total={101}
                actions={{
                    available: [undoable],
                    onRun: onAction,
                    preview: () => Promise.resolve({ skipped: 0 }),
                }}
            />,
        );
        // One item: at once, "Undo" in its toast replaces the confirmation
        await user.click(screen.getByRole('button', { name: 'Delete: Contact' }));
        await waitFor(() => expect(onAction).toHaveBeenCalledTimes(1));
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
        // Every matching item, more than an undo puts back: the confirmation comes back
        await user.click(screen.getByRole('button', { name: 'Select' }));
        await user.click(screen.getByRole('checkbox', { name: 'Select every item of the page' }));
        await user.click(screen.getByRole('button', { name: 'Select all 101 items' }));
        const bar = screen.getByText(/selected, on every page/).parentElement as HTMLElement;
        await user.click(within(bar).getByRole('button', { name: 'Delete' }));
        const dialog = await screen.findByRole('alertdialog');
        expect(onAction).toHaveBeenCalledTimes(1);
        await user.click(within(dialog).getByRole('button', { name: 'Delete' }));
        expect(onAction).toHaveBeenLastCalledWith(expect.objectContaining({ count: 101 }));
    });

    it('keeps the selection when the action handler gives false', async () => {
        const user = userEvent.setup();
        const list = createList();
        const onAction = vi.fn(() => Promise.resolve(false));
        renderList(
            <ListView
                list={list}
                columns={columns}
                items={pages}
                actions={{
                    available: [{ ...remove, placement: ['toolbar'] }],
                    onRun: onAction,
                }}
            />,
        );
        await user.click(screen.getByRole('button', { name: 'Select' }));
        await user.click(screen.getByRole('checkbox', { name: 'Select Contact' }));
        await user.click(screen.getByRole('button', { name: 'Delete' }));
        await waitFor(() => expect(onAction).toHaveBeenCalled());
        await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
        expect(list.getState().selection).toEqual({ mode: 'ids', ids: ['2'] });
    });

    it('says how many selected items an action skips', async () => {
        const user = userEvent.setup();
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                actions={{
                    available: [publish],
                }}
            />,
        );
        await user.click(screen.getByRole('button', { name: 'Select' }));
        await user.click(screen.getByRole('checkbox', { name: 'Select every item of the page' }));
        const bar = screen.getByText('3 items selected').parentElement as HTMLElement;
        await user.click(within(bar).getByRole('button', { name: 'Publish' }));
        const dialog = await screen.findByRole('alertdialog');
        expect(dialog).toHaveTextContent('1 selected item doesn’t allow it and will be skipped.');
        await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });

    it('shows row actions that the item allows, and links', async () => {
        const user = userEvent.setup();
        const onAction = vi.fn(() => Promise.resolve());
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                actions={{
                    available: [publish, edit, remove],
                    onRun: onAction,
                }}
                selectable={false}
            />,
        );
        // About us doesn't allow publish; every page allows edit.
        expect(screen.queryByRole('button', { name: 'Publish: About us' })).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Edit: About us' })).toHaveAttribute(
            'href',
            '/pages/1/edit',
        );
        // Blog can't be deleted: no menu without actions.
        expect(screen.queryByRole('button', { name: 'Actions for Blog' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Delete: Blog' })).not.toBeInTheDocument();

        // Actions placed in the menu are buttons too while they fit (decision 0060)
        expect(screen.queryByRole('button', { name: 'Actions for Contact' })).toBeNull();
        await user.click(screen.getByRole('button', { name: 'Delete: Contact' }));
        expect(onAction).toHaveBeenCalledWith(
            expect.objectContaining({ scope: 'item', count: 1, item: pages[1] }),
        );
    });

    it('confirms `delete` from the button of its row', async () => {
        const user = userEvent.setup();
        const onAction = vi.fn(() => Promise.resolve());
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                actions={{
                    available: [{ ...remove, confirm: { message: 'Delete this page?' } }],
                    onRun: onAction,
                }}
                selectable={false}
            />,
        );
        await user.click(screen.getByRole('button', { name: 'Delete: Contact' }));
        const dialog = await screen.findByRole('alertdialog');
        expect(dialog).toHaveTextContent('Delete this page?');
        expect(onAction).not.toHaveBeenCalled();
        await user.click(within(dialog).getByRole('button', { name: 'Delete' }));
        expect(onAction).toHaveBeenCalledWith(
            expect.objectContaining({ scope: 'item', item: pages[1] }),
        );
    });

    it('resolves the built-in links with getLinkHref, and hides `edit` where the item can’t be updated', () => {
        const items = pages.map((item, index) =>
            index === 2 ? { ...item, abilities: { ...item.abilities, update: false } } : item,
        );
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={items}
                actions={{
                    available: [showLink, editLink],
                }}
                getLinkHref={(action, item) => `/${action.id}/${item.id}`}
                selectable={false}
            />,
        );
        const link = screen.getByRole('link', { name: 'Edit: About us' });
        expect(link).toHaveAttribute('href', '/edit/1');
        // An icon: `show` is the main action, with its label (decision 0060)
        expect(link).toHaveTextContent('');
        expect(screen.getByRole('link', { name: 'View: About us' })).toHaveTextContent('View');
        expect(screen.getByRole('link', { name: 'View: Contact' })).toHaveAttribute(
            'href',
            '/show/2',
        );
        // Blog can't be updated
        expect(screen.queryByRole('link', { name: 'Edit: Blog' })).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'View: Blog' })).toBeInTheDocument();
    });

    it('opens the row links that leave the admin in a new tab', () => {
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                actions={{
                    available: [showLink, editLink],
                }}
                getLinkHref={(action, item) =>
                    action.id === 'show'
                        ? `https://example.com/pages/${item.id}`
                        : `/edit/${item.id}`
                }
                selectable={false}
            />,
        );
        const view = screen.getByRole('link', { name: 'View: About us' });
        expect(view).toHaveAttribute('target', '_blank');
        expect(view).toHaveAttribute('rel', 'noopener noreferrer');
        expect(screen.getByRole('link', { name: 'Edit: About us' })).not.toHaveAttribute('target');
    });

    it('leaves out the built-in links that nothing resolves', () => {
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                actions={{
                    available: [editLink, { ...showLink, placement: ['menu'] }],
                }}
                getLinkHref={(action, item) => (action.id === 'edit' ? `/edit/${item.id}` : null)}
                selectable={false}
            />,
        );
        expect(screen.getByRole('link', { name: 'Edit: About us' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Actions for About us' })).toBeNull();
    });

    it('labels the built-in links in the locale of the list', () => {
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                actions={{
                    available: [editLink],
                }}
                getLinkHref={(_action, item) => `/edit/${item.id}`}
                selectable={false}
            />,
            { locale: 'fr', messages: fr },
        );
        expect(screen.getByRole('link', { name: 'Modifier : À propos' })).toHaveTextContent(
            'Modifier',
        );
    });

    it('confirms a row action, and shows a toast when it fails', async () => {
        const user = userEvent.setup();
        const onAction = vi.fn(() => Promise.reject(new Error('The title is missing.')));
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                actions={{
                    available: [publish],
                    onRun: onAction,
                }}
            />,
        );
        await user.click(screen.getByRole('button', { name: 'Publish: Contact' }));
        const dialog = await screen.findByRole('alertdialog');
        expect(dialog).toHaveTextContent('Publish 1 page?');
        await user.click(within(dialog).getByRole('button', { name: 'Publish' }));
        expect(await screen.findByText('“Publish” failed.')).toBeInTheDocument();
        expect(screen.getByText('The title is missing.')).toBeInTheDocument();
    });

    it('runs resource actions from the toolbar', async () => {
        const user = userEvent.setup();
        const onAction = vi.fn();
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                total={3}
                actions={{
                    available: [exportAction],
                    onRun: onAction,
                }}
            />,
        );
        expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Export' }));
        expect(onAction).toHaveBeenCalledWith(
            expect.objectContaining({ scope: 'resource', count: 3 }),
        );
    });

    it('leaves the confirmation of an action with parameters to its runner (#634)', async () => {
        const user = userEvent.setup();
        const onAction = vi.fn(() => Promise.resolve());
        const fields: Field[] = [{ name: 'note', type: 'text', label: 'Note' }];
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                total={40}
                actions={{
                    available: [
                        { ...publish, fields, dryRun: true },
                        { ...exportAction, confirm: true, fields },
                    ],
                    onRun: onAction,
                    preview: () => Promise.resolve({ skipped: 0 }),
                }}
            />,
        );
        // A row, a selection by ids, every matching item and the resource: no confirmation first
        await user.click(screen.getByRole('button', { name: 'Publish: Contact' }));
        await waitFor(() => expect(onAction).toHaveBeenCalledTimes(1));
        await user.click(screen.getByRole('button', { name: 'Select' }));
        await user.click(screen.getByRole('checkbox', { name: 'Select Contact' }));
        const bar = screen.getByText(/selected/).parentElement as HTMLElement;
        await user.click(within(bar).getByRole('button', { name: 'Publish' }));
        await waitFor(() => expect(onAction).toHaveBeenCalledTimes(2));
        await user.click(await screen.findByRole('button', { name: 'Select' }));
        await user.click(screen.getByRole('checkbox', { name: 'Select every item of the page' }));
        await user.click(screen.getByRole('button', { name: 'Select all 40 items' }));
        const all = screen.getByText(/selected, on every page/).parentElement as HTMLElement;
        await user.click(within(all).getByRole('button', { name: 'Publish' }));
        await waitFor(() => expect(onAction).toHaveBeenCalledTimes(3));
        await user.click(screen.getByRole('button', { name: 'Export' }));
        await waitFor(() => expect(onAction).toHaveBeenCalledTimes(4));
        expect(onAction).toHaveBeenLastCalledWith(expect.objectContaining({ scope: 'resource' }));
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });

    it('shows the icons that actions name, and those given by action id', async () => {
        // A named icon is a chunk of its own, after the chunk of Lucide's list of names: load it
        // first, so the test doesn't depend on how long its first import takes on a busy runner.
        await lucideIconLoader('file-down');
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                total={3}
                actions={{
                    available: [{ ...exportAction, icon: 'file-down' }, remove],
                    icons: { delete: Archive },
                }}
            />,
        );
        await waitFor(() =>
            expect(screen.getByRole('button', { name: 'Export' }).querySelector('svg')).toHaveClass(
                'lucide-file-down',
            ),
        );
        expect(
            screen.getByRole('button', { name: 'Delete: Contact' }).querySelector('svg'),
        ).toHaveClass('lucide-archive');
    });

    it('hides the actions the user can’t run', () => {
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                actions={{
                    available: [{ ...publish, abilities: { run: false } }],
                }}
            />,
        );
        expect(screen.queryByRole('button', { name: 'Publish: Contact' })).not.toBeInTheDocument();
        expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    });

    it('links the title of items', () => {
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                getItemHref={(item) => `/pages/${item.id}`}
            />,
        );
        expect(screen.getByRole('link', { name: 'About us' })).toHaveAttribute('href', '/pages/1');
    });
});

describe('ListView filters of plugins', () => {
    it('draws the filter control of a plugin, by filter type (the filters kind)', async () => {
        const user = userEvent.setup();
        const list = createList();
        const Region = ({ label, onChange }: FilterControlProps) => (
            <button type="button" onClick={() => onChange('qc')}>
                {`${label}: Québec`}
            </button>
        );
        renderList(
            <PanneauProvider
                plugins={[definePlugin({ id: 'test.regions', filters: { region: Region } })]}
            >
                <ListView
                    list={list}
                    columns={columns}
                    items={pages}
                    filters={[{ id: 'region', type: 'region', label: 'Region' }]}
                />
            </PanneauProvider>,
        );
        await user.click(screen.getByRole('button', { name: 'Region: Québec' }));
        expect(list.getState().query.filter).toEqual({ region: 'qc' });
    });

    it('draws a text filter for a type that nothing gives, with a warning', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                filters={[{ id: 'tree', type: 'tree-of-categories', label: 'Category' }]}
            />,
        );
        expect(screen.getByRole('textbox', { name: 'Category' })).toBeInTheDocument();
        expect(warn).toHaveBeenCalledWith(
            expect.stringMatching(/"filters" for "tree-of-categories"/),
        );
        warn.mockRestore();
    });
});

describe('ListView toolbar', () => {
    it('shows an action placed in the toolbar and the menu once', async () => {
        const user = userEvent.setup();
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                actions={{
                    available: [remove],
                }}
            />,
        );
        await user.click(screen.getByRole('button', { name: 'Select' }));
        await user.click(screen.getByRole('checkbox', { name: 'Select Contact' }));
        expect(screen.getAllByRole('button', { name: 'Delete' })).toHaveLength(1);
    });
});

describe('ListView toolbar controls', () => {
    // Even after a timeout, so that a phone's width doesn't reach the next tests
    afterEach(() => {
        vi.restoreAllMocks();
    });

    const calendar = { field: 'published_on', filter: 'published_on' };
    const sortable = columns.map((column) => ({ ...column, sortable: true }));
    // The names of the toolbar's controls, in their order, up to the layout switch
    // The names of the controls at the end of the toolbar, in their order: its buttons, and the
    // layout switch as a whole
    const controls = () =>
        [
            ...(document
                .querySelector('[class*="toolbarEnd"]')
                ?.querySelectorAll('button, [role="radiogroup"]') ?? []),
        ]
            .filter(
                (element) =>
                    element.getAttribute('role') === 'radiogroup' ||
                    element.closest('[role="radiogroup"]') === null,
            )
            .map((element) => element.getAttribute('aria-label') ?? element.textContent);

    it('shows only the controls each layout uses, before the layout switch', async () => {
        const user = userEvent.setup();
        renderList(
            <ListView
                list={createList({ router: createMemoryRouter('month=2026-03') })}
                columns={sortable}
                items={pages}
                calendar={calendar}
                layouts={{ available: ['table', 'cards', 'calendar'] }}
                actions={{ available: [exportAction, remove] }}
            />,
        );
        expect(controls()).toEqual(['Export', 'Sort by', 'Columns', 'Select', 'Layout']);
        await user.click(screen.getByRole('radio', { name: 'Cards' }));
        expect(controls()).toEqual(['Export', 'Sort by', 'Columns', 'Select', 'Layout']);
        // The calendar is in date order, shows titles and selects nothing
        await user.click(screen.getByRole('radio', { name: 'Calendar' }));
        expect(controls()).toEqual(['Export', 'Layout']);
    });

    it('shows Columns and Select as icon buttons, with their names as tooltips', async () => {
        const user = userEvent.setup();
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                actions={{ available: [remove] }}
            />,
        );
        const columnsButton = screen.getByRole('button', { name: 'Columns' });
        expect(columnsButton).not.toHaveTextContent('Columns');
        await user.hover(columnsButton);
        expect(await screen.findByRole('tooltip')).toHaveTextContent('Columns');
        const select = screen.getByRole('button', { name: 'Select' });
        expect(select).not.toHaveTextContent('Select');
        // Selecting, it keeps its icon only, says what pressing it does, and keeps the focus
        await user.click(select);
        const done = screen.getByRole('button', { name: 'Done' });
        expect(done).toBe(select);
        expect(done).not.toHaveTextContent('Done');
        expect(done).toHaveFocus();
        await user.unhover(done);
        await user.hover(done);
        expect(await screen.findByRole('tooltip')).toHaveTextContent('Done');
    });

    it('keeps the controls in one row on a phone, with the less used ones in a menu', async () => {
        const user = userEvent.setup();
        vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
            DOMRect.fromRect({ width: 360, height: 600 }),
        );
        const onRun = vi.fn();
        // Cards chosen on a wider screen
        const router = createMemoryRouter('layout=cards');
        renderList(
            <ListView
                list={createList({ router })}
                columns={sortable}
                items={pages}
                layouts={{ available: ['table', 'cards'] }}
                actions={{ available: [exportAction, remove], onRun }}
            />,
        );
        // The table shows its rows as cards: the switch has no cards, and here no other layout
        expect(screen.getByRole('table', { name: 'Items' })).toBeInTheDocument();
        expect(screen.queryByRole('radiogroup', { name: 'Layout' })).not.toBeInTheDocument();
        expect(controls()).toEqual(['Select', 'More options']);
        expect(screen.queryByRole('button', { name: 'Export' })).not.toBeInTheDocument();

        // The menu's code loads on phones only (loaded before the tests by `lazyChunks`)
        await waitFor(() =>
            expect(screen.getByRole('button', { name: 'More options' })).toHaveAttribute(
                'aria-haspopup',
            ),
        );
        await user.click(screen.getByRole('button', { name: 'More options' }));
        const menu = await screen.findByRole('menu', { name: 'More options' });
        await user.click(within(menu).getByRole('menuitemradio', { name: 'Title, descending' }));
        expect(router.getSearch()).toBe('sort=-title&layout=cards');

        await user.click(screen.getByRole('button', { name: 'More options' }));
        await user.click(await screen.findByRole('menuitem', { name: 'Export' }));
        expect(onRun).toHaveBeenCalledWith(
            expect.objectContaining({ action: exportAction, scope: 'resource' }),
        );

        await user.click(screen.getByRole('button', { name: 'More options' }));
        await user.click(await screen.findByRole('menuitem', { name: 'Columns' }));
        const dialog = await screen.findByRole('dialog', { name: 'Columns' });
        await user.click(within(dialog).getByRole('checkbox', { name: 'Status' }));
        expect(router.getSearch()).toContain('columns=title%2Cpublished_on');
    }, 15_000);
    it('opens a link action with `newTab` in a new tab, in the toolbar and its menu', async () => {
        const user = userEvent.setup();
        const site: Action = {
            id: 'site',
            label: 'Site',
            kind: 'link',
            scope: ['resource'],
            url: '/blog',
            newTab: true,
        };
        const { unmount } = renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                actions={{ available: [site] }}
            />,
        );
        const link = screen.getByRole('link', { name: 'Site' });
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        unmount();

        vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
            DOMRect.fromRect({ width: 360, height: 600 }),
        );
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                actions={{ available: [site] }}
            />,
        );
        // The menu's code, loaded before the tests by `lazyChunks`
        await waitFor(() =>
            expect(screen.getByRole('button', { name: 'More options' })).toHaveAttribute(
                'aria-haspopup',
            ),
        );
        await user.click(screen.getByRole('button', { name: 'More options' }));
        const item = await screen.findByRole('menuitem', { name: 'Site' });
        expect(item).toHaveAttribute('target', '_blank');
        expect(item).toHaveAttribute('rel', 'noopener noreferrer');
    });
});

describe('ListView layouts', () => {
    it('shows resource actions without search, filters, sorting or layouts', () => {
        renderList(
            <ListView
                list={createList()}
                columns={[{ id: 'status', label: 'Status' }]}
                items={pages}
                actions={{
                    available: [exportAction],
                }}
            />,
        );
        expect(screen.getByRole('button', { name: 'Export' })).toBeInTheDocument();
    });

    it('leaves out layouts without a component', () => {
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                layouts={{
                    available: ['calendar', 'cards'],
                }}
            />,
        );
        expect(screen.queryByRole('radiogroup', { name: 'Layout' })).not.toBeInTheDocument();
        expect(screen.getByRole('list', { name: 'Items' })).toBeInTheDocument();
    });
});

describe('ListView highlight', () => {
    it.each(['table', 'cards'] as const)(
        'highlights an item that just appeared, and brings it into view, in %s',
        (layout) => {
            const scrollIntoView = vi.fn();
            Element.prototype.scrollIntoView = scrollIntoView;
            const { container } = renderList(
                <ListView
                    list={createList()}
                    columns={columns}
                    items={pages}
                    layouts={{
                        current: layout,
                    }}
                    highlightedItemId={pages[1]?.id ?? null}
                />,
            );
            const highlighted = container.querySelectorAll('[data-highlighted]');
            expect(highlighted).toHaveLength(1);
            expect(highlighted[0]).toHaveTextContent('Contact');
            expect(scrollIntoView).toHaveBeenCalledTimes(1);
            expect(scrollIntoView.mock.contexts[0]).toBe(highlighted[0]);
        },
    );

    it('doesn’t scroll for an item it doesn’t show', () => {
        const scrollIntoView = vi.fn();
        Element.prototype.scrollIntoView = scrollIntoView;
        const { container } = renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={pages}
                highlightedItemId="404"
            />,
        );
        expect(container.querySelector('[data-highlighted]')).toBeNull();
        expect(scrollIntoView).not.toHaveBeenCalled();
    });
});

describe('ListView columns', () => {
    // The menu is a modal popover: the table behind it is hidden from the accessibility tree.
    const headers = () =>
        screen
            .getAllByRole('columnheader', { hidden: true })
            .map((header) => header.textContent ?? '');
    const withAuthor = [
        { ...columns[0], hideable: false },
        ...columns.slice(1),
        { id: 'author', label: 'Author', hidden: true },
    ] as typeof columns;

    it('shows, hides and orders the columns, in the URL of the list', async () => {
        const user = userEvent.setup();
        const router = createMemoryRouter();
        renderList(<ListView list={createList({ router })} columns={withAuthor} items={pages} />);
        expect(headers()).toEqual(['Title', 'Status', 'Published on']);

        await user.click(screen.getByRole('button', { name: 'Columns' }));
        const menu = await screen.findByRole('dialog', { name: 'Columns' });
        expect(within(menu).getByRole('checkbox', { name: 'Title' })).toBeDisabled();
        expect(within(menu).getByRole('button', { name: 'Reset columns' })).toBeDisabled();
        await user.click(within(menu).getByRole('checkbox', { name: 'Author' }));
        await user.click(within(menu).getByRole('checkbox', { name: 'Status' }));
        expect(headers()).toEqual(['Title', 'Published on', 'Author']);
        await user.click(within(menu).getByRole('button', { name: 'Move Author up' }));
        expect(headers()).toEqual(['Title', 'Author', 'Published on']);
        expect(router.getSearch()).toBe('columns=title%2Cauthor%2Cpublished_on');

        await user.click(within(menu).getByRole('button', { name: 'Reset columns' }));
        expect(headers()).toEqual(['Title', 'Status', 'Published on']);
        expect(router.getSearch()).toBe('');
    });

    it('opens in the layout and with the columns of its view', () => {
        const router = createMemoryRouter('layout=cards&columns=status');
        renderList(
            <ListView
                list={createList({ router })}
                columns={withAuthor}
                items={pages}
                layouts={{
                    available: ['table', 'cards'],
                }}
            />,
        );
        const cards = screen.getByRole('list', { name: 'Items' });
        // The title can't be hidden: it comes back, at its place
        expect(within(cards).getAllByRole('listitem')[0]).toHaveTextContent(
            'About usStatusPublished',
        );
        expect(within(cards).getAllByRole('listitem')[0]).not.toHaveTextContent('Published on');
    });

    it('has no column choice when asked, or with one column', () => {
        const { unmount } = renderList(
            <ListView list={createList()} columns={columns} items={pages} columnChoice={false} />,
        );
        expect(screen.queryByRole('button', { name: 'Columns' })).not.toBeInTheDocument();
        unmount();
        renderList(<ListView list={createList()} columns={columns.slice(0, 1)} items={pages} />);
        expect(screen.queryByRole('button', { name: 'Columns' })).not.toBeInTheDocument();
    });
});

describe('ListView inline editing', () => {
    const nameField: Field = {
        name: 'name',
        type: 'text',
        label: 'Name',
        rules: [{ rule: 'required' }],
    };
    const activeField: Field = { name: 'active', type: 'boolean', label: 'Active' };
    const editable: ListColumn[] = [
        { id: 'name', label: 'Name', field: nameField, display: 'text' },
        { id: 'status', label: 'Status', field: statusField, display: 'select' },
        { id: 'active', label: 'Active', field: activeField, display: 'boolean' },
    ];
    const people: ListItem[] = [
        {
            id: '1',
            version: '3',
            name: 'Ada',
            status: 'draft',
            active: false,
            abilities: { update: true },
        },
        { id: '2', version: '1', name: 'Grace', status: 'draft', active: true, abilities: {} },
    ];
    const renderEditable = (onInlineEdit: ListInlineEditHandler) =>
        renderList(
            <ListView
                list={createList()}
                columns={editable}
                items={people}
                inline={{
                    fields: ['name', 'status', 'active'],
                    onEdit: onInlineEdit,
                }}
            />,
        );

    it('edits a text in place, and saves it with Enter', async () => {
        const user = userEvent.setup();
        const onInlineEdit = vi.fn<ListInlineEditHandler>(({ item, value }) =>
            Promise.resolve({ ...item, name: value, version: '4' }),
        );
        renderEditable(onInlineEdit);
        // Only the items that can be updated
        expect(screen.queryByRole('button', { name: 'Edit Name of Grace' })).toBeNull();
        await user.click(screen.getByRole('button', { name: 'Edit Name of Ada' }));
        const input = screen.getByRole('textbox', { name: 'Name' });
        expect(input).toHaveFocus();
        await user.clear(input);
        await user.type(input, 'Ada Lovelace{Enter}');
        expect(onInlineEdit).toHaveBeenCalledWith({
            item: people[0],
            field: nameField,
            value: 'Ada Lovelace',
        });
        expect(
            await screen.findByRole('button', { name: 'Edit Name of Ada Lovelace' }),
        ).toHaveFocus();
        expect(screen.getAllByRole('row')[1]).toHaveTextContent('Ada Lovelace');
    });

    it('cancels with Escape, and checks the rules before it saves', async () => {
        const user = userEvent.setup();
        const onInlineEdit = vi.fn<ListInlineEditHandler>();
        renderEditable(onInlineEdit);
        await user.click(screen.getByRole('button', { name: 'Edit Name of Ada' }));
        await user.type(screen.getByRole('textbox', { name: 'Name' }), '!{Escape}');
        expect(screen.getAllByRole('row')[1]).toHaveTextContent('Ada');
        expect(screen.queryByRole('textbox')).toBeNull();

        await user.click(screen.getByRole('button', { name: 'Edit Name of Ada' }));
        await user.clear(screen.getByRole('textbox', { name: 'Name' }));
        await user.keyboard('{Enter}');
        expect(screen.getByText('This field is required.')).toBeInTheDocument();
        expect(onInlineEdit).not.toHaveBeenCalled();
    });

    it('translates the failed rules without a formatError, from the field of the column', async () => {
        const user = userEvent.setup();
        const onInlineEdit = vi.fn<ListInlineEditHandler>();
        const short: Field = {
            ...nameField,
            rules: [{ rule: 'required' }, { rule: 'max', value: 3 }],
        };
        renderList(
            <ListView
                list={createList()}
                columns={[{ id: 'name', label: 'Name', field: short, display: 'text' }]}
                items={people}
                inline={{ fields: ['name'], onEdit: onInlineEdit }}
            />,
            { locale: 'fr', messages: fr },
        );
        await user.click(screen.getByRole('button', { name: 'Modifier Name de Ada' }));
        await user.clear(screen.getByRole('textbox', { name: 'Name' }));
        await user.keyboard('{Enter}');
        expect(screen.getByText('Ce champ est obligatoire.')).toBeInTheDocument();
        // `max` on a text counts characters
        await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Lovelace{Enter}');
        expect(screen.getByText('Au plus 3 caractères.')).toBeInTheDocument();
        expect(onInlineEdit).not.toHaveBeenCalled();
    });

    it('shows the errors of the backend on the cell', async () => {
        const user = userEvent.setup();
        const onInlineEdit = vi.fn<ListInlineEditHandler>(() =>
            Promise.reject({
                problem: {
                    type: 'urn:panneau:problem:validation',
                    title: 'The given data was invalid.',
                    status: 422,
                    errors: { name: ['This name is taken.'] },
                },
            }),
        );
        renderEditable(onInlineEdit);
        await user.click(screen.getByRole('button', { name: 'Edit Name of Ada' }));
        await user.type(screen.getByRole('textbox', { name: 'Name' }), ' L{Enter}');
        expect(await screen.findByText('This name is taken.')).toBeInTheDocument();
        expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Ada L');
    });

    it('saves a boolean when it changes, and offers to keep or save over a conflict', async () => {
        const user = userEvent.setup();
        const current = { ...people[0], version: '4', active: false, name: 'Ada L.' };
        const onInlineEdit = vi
            .fn<ListInlineEditHandler>()
            .mockRejectedValueOnce({
                problem: {
                    type: 'urn:panneau:problem:version-conflict',
                    title: 'The item was changed by someone else.',
                    status: 412,
                    current,
                },
            })
            .mockImplementationOnce(({ item, value }) =>
                Promise.resolve({ ...item, active: value, version: '5' }),
            );
        renderEditable(onInlineEdit);
        const row = () => screen.getAllByRole('row')[1] as HTMLElement;
        await user.click(within(row()).getByRole('checkbox', { name: 'Active' }));
        const alert = await screen.findByRole('alert');
        expect(alert).toHaveTextContent('Someone else changed it to:');
        // The rest of the row shows what they saved
        expect(row()).toHaveTextContent('Ada L.');

        await user.click(within(alert).getByRole('button', { name: 'Save mine' }));
        expect(onInlineEdit).toHaveBeenLastCalledWith({
            item: current,
            field: activeField,
            value: true,
        });
        // The conflict leaves the cell; the toast that says it was saved offers "Undo"
        await waitFor(() => expect(within(row()).queryByRole('alert')).toBeNull());
        expect(within(row()).getByRole('checkbox', { name: 'Active' })).toBeChecked();
        expect(await screen.findByRole('button', { name: 'Undo' })).toBeInTheDocument();
    });
});

describe('ListView leaving items', () => {
    const wrap = (ui: ReactElement) => (
        <PanneauRoot iconLoader={lucideIconLoader}>{ui}</PanneauRoot>
    );

    it.each(['table', 'cards'] as const)(
        'fades out an item that left the list, then removes it, in %s',
        async (layout) => {
            const list = createList();
            const { container, rerender } = renderList(
                <ListView
                    list={list}
                    columns={columns}
                    items={pages}
                    layouts={{
                        current: layout,
                    }}
                />,
            );
            rerender(
                wrap(
                    <ListView
                        list={list}
                        columns={columns}
                        items={pages.filter((page) => page.id !== pages[1]?.id)}
                        layouts={{
                            current: layout,
                        }}
                    />,
                ),
            );
            const leaving = container.querySelectorAll('[data-leaving]');
            expect(leaving).toHaveLength(1);
            expect(leaving[0]).toHaveTextContent('Contact');
            expect(leaving[0]).toHaveAttribute('inert');
            await waitFor(() => expect(container.querySelector('[data-leaving]')).toBeNull());
            expect(container).not.toHaveTextContent('Contact');
        },
    );

    it('removes an item when its animation ends', () => {
        const list = createList();
        const { container, rerender } = renderList(
            <ListView list={list} columns={columns} items={pages} />,
        );
        rerender(wrap(<ListView list={list} columns={columns} items={pages.slice(1)} />));
        const leaving = container.querySelector('[data-leaving]');
        expect(leaving).not.toBeNull();
        // Another animation in the item doesn't remove it
        const animationEnd = (element: Element | null | undefined, animationName: string) =>
            fireEvent(
                element as Element,
                Object.assign(new Event('animationend', { bubbles: true }), { animationName }),
            );
        animationEnd(leaving, 'spin');
        expect(container.querySelector('[data-leaving]')).not.toBeNull();
        // In a table, the cells fade out
        animationEnd(leaving?.querySelector('td'), '_leave_1a2b');
        expect(container.querySelector('[data-leaving]')).toBeNull();
    });

    it.each(['table', 'cards'] as const)(
        'moves the focus of an item that leaves to the next one, the previous one, or the list, in %s',
        (layout) => {
            const list = createList();
            const view = (items: readonly ListItem[]) => (
                <ListView
                    list={list}
                    columns={columns}
                    items={items}
                    layouts={{
                        current: layout,
                    }}
                    getItemHref={(item) => `/pages/${item.id}`}
                />
            );
            const { container, rerender } = renderList(view(pages));
            const [about, , blog] = pages as [ListItem, ListItem, ListItem];
            screen.getByRole('link', { name: 'Contact' }).focus();
            rerender(wrap(view([about, blog])));
            expect(screen.getByRole('link', { name: 'Blog' })).toHaveFocus();

            // The last item: the one before it
            rerender(wrap(view([about])));
            expect(screen.getByRole('link', { name: 'About us' })).toHaveFocus();

            // The only item: the list, which says it is empty
            rerender(wrap(view([])));
            expect(screen.getByRole('group', { name: 'Items' })).toHaveFocus();
            expect(container).toHaveTextContent('No items yet');
        },
    );

    it('leaves the focus alone when it isn’t in the item that leaves', () => {
        const list = createList();
        const { rerender } = renderList(
            <>
                <button type="button">Elsewhere</button>
                <ListView list={list} columns={columns} items={pages} />
            </>,
        );
        screen.getByRole('button', { name: 'Elsewhere' }).focus();
        rerender(
            wrap(
                <>
                    <button type="button">Elsewhere</button>
                    <ListView list={list} columns={columns} items={pages.slice(1)} />
                </>,
            ),
        );
        expect(screen.getByRole('button', { name: 'Elsewhere' })).toHaveFocus();
    });

    it('replaces the items at once when the query changes', () => {
        const list = createList();
        const { container, rerender } = renderList(
            <ListView list={list} columns={columns} items={pages} />,
        );
        act(() => list.setSearch('home'));
        rerender(wrap(<ListView list={list} columns={columns} items={pages.slice(0, 1)} />));
        expect(container.querySelector('[data-leaving]')).toBeNull();
    });
});
