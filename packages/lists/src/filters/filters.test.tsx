import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { createList } from '@panneau/core';
import { FieldsProvider, type RelationSource } from '@panneau/fields';

import { ListView } from '../ListView';
import { renderList } from '../__fixtures__/render';

const columns = [{ id: 'title', label: 'Title' }];
const items = [{ id: '1', title: 'One' }];

describe('filters', () => {
    it('marks the header of the column a filter filters, and clears it from there', async () => {
        const user = userEvent.setup();
        const list = createList({
            query: { filter: { site_id: 'quebec', title: 'One', city: 'Montréal' } },
        });
        renderList(
            <ListView
                list={list}
                columns={[
                    { id: 'title', label: 'Title' },
                    { id: 'sites', label: 'Sites' },
                ]}
                items={[{ id: '1', title: 'One', sites: 'Québec' }]}
                total={1}
                filters={[
                    {
                        id: 'site_id',
                        type: 'select',
                        label: 'Site',
                        column: 'sites',
                        options: [{ value: 'quebec', label: 'Québec' }],
                    },
                    // Without `column`: the column with its id
                    { id: 'title', type: 'text', label: 'Title' },
                    // No column of the list: only "Filtered" says it
                    { id: 'city', type: 'text', label: 'City' },
                ]}
            />,
        );
        const sites = within(screen.getByRole('columnheader', { name: /Sites/ }));
        const title = within(screen.getByRole('columnheader', { name: /Title/ }));
        expect(title.getByRole('button', { name: 'Filtered by Title: One' })).toBeInTheDocument();
        expect(screen.getAllByRole('button', { name: /^Filtered by/ })).toHaveLength(2);

        await user.click(sites.getByRole('button', { name: 'Filtered by Site: Québec' }));
        await user.click(
            await screen.findByRole('menuitem', { name: 'Clear the filter Site: Québec' }),
        );
        await waitFor(() =>
            expect(list.getState().query.filter).toEqual({ title: 'One', city: 'Montréal' }),
        );
        expect(sites.queryByRole('button', { name: /^Filtered by/ })).toBeNull();
    });

    it('says the list is filtered next to its count, and clears the filters, not the search', async () => {
        const user = userEvent.setup();
        const list = createList({ query: { q: 'one', filter: { city: 'Montréal' } } });
        renderList(
            <ListView
                list={list}
                columns={columns}
                items={items}
                total={1}
                filters={[{ id: 'city', type: 'text', label: 'City' }]}
            />,
        );
        const pagination = within(screen.getByRole('navigation', { name: 'Pagination' }));
        expect(pagination.getByText('Filtered')).toBeInTheDocument();
        await user.click(pagination.getByRole('button', { name: 'Clear filters' }));
        await waitFor(() => expect(list.getState().query.filter).toBeUndefined());
        expect(list.getState().query.q).toBe('one');
        expect(pagination.queryByText('Filtered')).toBeNull();
    });

    it('says a list without a pagination is filtered, and nothing for a search alone', () => {
        const filtered = createList({ query: { filter: { city: 'Montréal' } } });
        const { unmount } = renderList(
            <ListView
                list={filtered}
                columns={columns}
                items={items}
                filters={[{ id: 'city', type: 'text', label: 'City' }]}
            />,
        );
        expect(screen.getByText('Filtered')).toBeInTheDocument();
        unmount();
        renderList(
            <ListView list={createList({ query: { q: 'one' } })} columns={columns} items={items} />,
        );
        expect(screen.queryByText('Filtered')).toBeNull();
    });

    it('sets a text filter once the user stops typing', async () => {
        const user = userEvent.setup();
        const list = createList();
        renderList(
            <ListView
                list={list}
                columns={columns}
                items={items}
                filters={[{ id: 'city', type: 'text', label: 'City' }]}
            />,
        );
        await user.type(screen.getByRole('textbox', { name: 'City' }), 'Montréal');
        await waitFor(() => expect(list.getState().query.filter).toEqual({ city: 'Montréal' }));
        expect(screen.getByRole('list', { name: 'Active filters' })).toHaveTextContent(
            'City: Montréal',
        );
    });

    it.each(['1', 'on', 'yes', 'TRUE', true])(
        'shows a toggle filter on for %s, as a backend reads it (#690)',
        async (value) => {
            const user = userEvent.setup();
            const list = createList({ query: { filter: { upcoming: value } } });
            renderList(
                <ListView
                    list={list}
                    columns={columns}
                    items={items}
                    filters={[{ id: 'upcoming', type: 'toggle', label: 'Upcoming' }]}
                />,
            );
            const toggle = screen.getByRole('switch', { name: 'Upcoming' });
            expect(toggle).toBeChecked();
            // Turning it off removes the filter
            await user.click(toggle);
            expect(list.getState().query.filter?.upcoming).toBeUndefined();
        },
    );

    it('shows a date range from the query, with an open end', () => {
        const list = createList({ query: { filter: { published_at: { from: '2026-01-05' } } } });
        renderList(
            <ListView
                list={list}
                columns={columns}
                items={items}
                filters={[{ id: 'published_at', type: 'date-range', label: 'Published' }]}
            />,
        );
        expect(screen.getByRole('group', { name: 'Published' })).toBeInTheDocument();
        expect(screen.getByRole('list', { name: 'Active filters' })).toHaveTextContent(
            'Published: Jan 5, 2026 – …',
        );
    });

    it('sets the bounds of a date range, and leaves an open end out', async () => {
        const user = userEvent.setup();
        const list = createList({ query: { filter: { published_at: { to: '2026-01-31' } } } });
        renderList(
            <ListView
                list={list}
                columns={columns}
                items={items}
                filters={[{ id: 'published_at', type: 'date-range', label: 'Published' }]}
            />,
        );
        const range = screen.getByRole('group', { name: 'Published' });
        const to = within(within(range).getByRole('group', { name: 'To' })).getAllByRole(
            'spinbutton',
        );
        await user.click(to[1] as HTMLElement);
        await user.keyboard('{ArrowDown}');
        expect(list.getState().query.filter).toEqual({ published_at: { to: '2026-01-30' } });
        const from = within(within(range).getByRole('group', { name: 'From' })).getAllByRole(
            'spinbutton',
        );
        await user.click(from[0] as HTMLElement);
        await user.keyboard('1');
        await user.click(from[1] as HTMLElement);
        await user.keyboard('5');
        await user.click(from[2] as HTMLElement);
        await user.keyboard('2026');
        expect(list.getState().query.filter).toEqual({
            published_at: { from: '2026-01-05', to: '2026-01-30' },
        });
        expect(screen.getByRole('list', { name: 'Active filters' })).toHaveTextContent(
            'Published: Jan 5, 2026 – Jan 30, 2026',
        );
    });

    it('filters by a related item, and keeps its label for the chip', async () => {
        const user = userEvent.setup();
        const list = createList();
        const source: RelationSource = {
            search: () => Promise.resolve([{ id: '7', label: 'Ada Lovelace' }]),
        };
        renderList(
            <FieldsProvider relationSource={source}>
                <ListView
                    list={list}
                    columns={columns}
                    items={items}
                    filters={[
                        { id: 'author', type: 'relation', resource: 'authors', label: 'Author' },
                    ]}
                />
            </FieldsProvider>,
        );
        await user.click(screen.getByRole('combobox', { name: 'Author' }));
        await user.click(await screen.findByRole('option', { name: 'Ada Lovelace' }));
        expect(list.getState().query.filter).toEqual({ author: '7' });
        const chips = screen.getByRole('list', { name: 'Active filters' });
        expect(within(chips).getByText('Ada Lovelace')).toBeInTheDocument();
    });

    it('shows a relation filter of several items in the toolbar as one picker named by its label', async () => {
        const user = userEvent.setup();
        const authors = [
            { id: '7', label: 'Ada Lovelace' },
            { id: '8', label: 'Grace Hopper' },
            { id: '9', label: 'Katherine Johnson' },
        ];
        const source: RelationSource = {
            search: () => Promise.resolve(authors),
            resolve: (_resource, ids) =>
                Promise.resolve(authors.filter((author) => ids.includes(author.id))),
        };
        const list = createList({ query: { filter: { authors: ['7', '8'] } } });
        renderList(
            <FieldsProvider relationSource={source}>
                <ListView
                    list={list}
                    columns={columns}
                    items={items}
                    filters={[
                        {
                            id: 'authors',
                            type: 'relation',
                            resource: 'authors',
                            label: 'Authors',
                            multiple: true,
                        },
                    ]}
                />
            </FieldsProvider>,
        );
        // No fieldset whose legend sits above the picker: the label names the picker itself
        const picker = screen.getByRole('combobox', { name: 'Authors' });
        expect(screen.queryByRole('group', { name: 'Authors' })).toBeNull();
        // The items, summed up in the picker, as a select of several options shows them
        await waitFor(() =>
            expect(picker).toHaveAttribute('placeholder', 'Ada Lovelace and Grace Hopper'),
        );
        // They come first among the results, as selected: a press removes one
        await user.click(picker);
        const chosen = await screen.findByRole('option', { name: 'Grace Hopper' });
        expect(chosen).toHaveAccessibleDescription('Selected');
        await user.click(chosen);
        expect(list.getState().query.filter).toEqual({ authors: ['7'] });
        await user.click(picker);
        await user.click(await screen.findByRole('option', { name: 'Katherine Johnson' }));
        expect(list.getState().query.filter).toEqual({ authors: ['7', '9'] });
        await waitFor(() =>
            expect(picker).toHaveAttribute('placeholder', 'Ada Lovelace and Katherine Johnson'),
        );
    });

    it('says a relation filter can’t search without a relation source (#292)', () => {
        renderList(
            <ListView
                list={createList()}
                columns={columns}
                items={items}
                filters={[{ id: 'author', type: 'relation', resource: 'authors', label: 'Author' }]}
            />,
        );
        expect(screen.getByRole('group', { name: 'Author' })).toHaveTextContent(
            'Items can’t be searched here.',
        );
        expect(screen.queryByRole('combobox', { name: 'Author' })).toBeNull();
    });

    it('resolves the labels of related ids from the query, for the chip and the picker', async () => {
        const source: RelationSource = {
            search: () => Promise.resolve([]),
            resolve: (_resource, ids) =>
                Promise.resolve(ids.includes('7') ? [{ id: '7', label: 'Ada Lovelace' }] : []),
        };
        const list = createList({ query: { filter: { author: '7' } } });
        renderList(
            <FieldsProvider relationSource={source}>
                <ListView
                    list={list}
                    columns={columns}
                    items={items}
                    filters={[
                        { id: 'author', type: 'relation', resource: 'authors', label: 'Author' },
                    ]}
                />
            </FieldsProvider>,
        );
        const chips = screen.getByRole('list', { name: 'Active filters' });
        await waitFor(() => expect(chips).toHaveTextContent('Author: Ada Lovelace'));
        expect(screen.getByRole('combobox', { name: 'Author' })).toHaveValue('Ada Lovelace');
    });
});
