import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { PanneauProvider, createList, definePlugin } from '@panneau/core';

import { getListFields, useListFields } from './listFields';
import type { ListColumn } from './types';

const columns: ListColumn[] = [
    { id: 'title', field: { name: 'title', type: 'text' } },
    { id: 'region', field: { name: 'region', type: 'region', from: 'country' } },
    { id: 'author', field: { name: 'author_id', type: 'relation', resource: 'authors' } },
    { id: 'body', field: { name: 'body', type: 'richtext' }, hidden: true },
];

describe('getListFields', () => {
    it('asks for the fields of the columns, with the title and the image of items, sorted', () => {
        expect(
            getListFields({
                columns: columns.slice(0, 3),
                layout: 'table',
                itemTitle: 'name',
                itemImage: 'cover',
            }),
        ).toEqual(['author_id', 'country', 'cover', 'name', 'region', 'title']);
        // A column without a field shows the value of its id
        expect(getListFields({ columns: [{ id: 'created_at' }], layout: 'cards' })).toEqual([
            'created_at',
        ]);
    });

    it('asks for the subtitle of items, which every layout but the calendar shows', () => {
        expect(
            getListFields({
                columns: [],
                layout: 'table',
                itemTitle: 'number',
                itemSubtitle: 'customer',
            }),
        ).toEqual(['customer', 'number']);
        expect(getListFields({ columns: [], layout: 'gallery', itemSubtitle: 'customer' })).toEqual(
            ['customer'],
        );
        expect(
            getListFields({
                columns: [],
                layout: 'calendar',
                calendar: { field: 'starts_at' },
                itemSubtitle: 'customer',
            }),
        ).toEqual(['starts_at']);
    });

    it('asks for the fields that say whether an item is live, without their columns', () => {
        const publication = {
            published: 'published',
            publishedAt: 'published_at',
            status: 'status',
            publishedStatus: 'published',
        };
        expect(
            getListFields({
                columns: [],
                layout: 'table',
                itemPublication: { ...publication, by: 'flag' },
            }),
        ).toEqual(['published', 'published_at']);
        expect(
            getListFields({
                columns: [],
                layout: 'cards',
                itemPublication: { ...publication, by: 'status' },
            }),
        ).toEqual(['published_at', 'status']);
        expect(
            getListFields({
                columns: [],
                layout: 'table',
                itemPublication: { ...publication, by: 'date' },
            }),
        ).toEqual(['published_at']);
    });

    it('asks for the field of the calendar in the calendar only', () => {
        const calendar = { field: 'starts_at' };
        expect(getListFields({ columns: [], layout: 'calendar', calendar })).toEqual(['starts_at']);
        expect(getListFields({ columns: [], layout: 'table', calendar })).toEqual([]);
    });

    it('asks for the state of items in the calendar, which shows it on its events', () => {
        const calendar = { field: 'starts_at' };
        expect(
            getListFields({ columns: [], layout: 'calendar', calendar, itemStatus: 'state' }),
        ).toEqual(['starts_at', 'state']);
        expect(
            getListFields({ columns: [], layout: 'table', calendar, itemStatus: 'state' }),
        ).toEqual([]);
    });

    it('asks for the fields that the condition of a column edited in place reads', () => {
        const status: ListColumn = {
            id: 'status',
            field: {
                name: 'status',
                type: 'select',
                visibleWhen: {
                    all: [
                        { field: 'kind', equals: 'event' },
                        { any: [{ field: 'venue.city', filled: true }, { field: 'online' }] },
                    ],
                },
            },
        };
        expect(
            getListFields({ columns: [status], layout: 'table', inlineEdit: ['status'] }),
        ).toEqual(['kind', 'online', 'status', 'venue']);
        // Not edited in place, it shows its value only
        expect(getListFields({ columns: [status], layout: 'table' })).toEqual(['status']);
        // A condition on the whole item can read any of its fields
        const whole: ListColumn = {
            id: 'title',
            field: { name: 'title', type: 'text', visibleWhen: { field: '', filled: true } },
        };
        expect(
            getListFields({ columns: [whole], layout: 'table', inlineEdit: ['title'] }),
        ).toBeUndefined();
    });

    it('asks for every field with a column that renders itself, or a layout of its own', () => {
        expect(
            getListFields({ columns: [{ id: 'id', render: () => null }], layout: 'table' }),
        ).toBeUndefined();
        expect(getListFields({ columns, layout: 'kanban', builtIn: false })).toBeUndefined();
    });
});

describe('useListFields', () => {
    const Kanban = () => null;
    const wrapper = ({ children }: { children: ReactNode }) => (
        <PanneauProvider
            plugins={[definePlugin({ id: 'kanban', listLayouts: { kanban: Kanban } })]}
        >
            {children}
        </PanneauProvider>
    );

    it('follows the columns and the layout the user chooses', () => {
        const list = createList();
        const { result } = renderHook(
            () =>
                useListFields({
                    list,
                    columns,
                    layouts: ['table', 'gallery', 'kanban'],
                    itemTitle: 'title',
                }),
            { wrapper },
        );
        expect(result.current).toEqual(['author_id', 'country', 'region', 'title']);
        act(() => list.setColumns(['body', 'title']));
        expect(result.current).toEqual(['body', 'title']);
        // Without itemImage, the list has no gallery: it stays in the table
        act(() => list.setLayout('gallery'));
        expect(result.current).toEqual(['body', 'title']);
        // A plugin's layout can read any value of the items
        act(() => list.setLayout('kanban'));
        expect(result.current).toBeUndefined();
    });
});
