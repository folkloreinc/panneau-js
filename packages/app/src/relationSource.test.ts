import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';

import type { DataAdapter } from '@panneau/data';
import { queryKeys } from '@panneau/data/query';
import type { Definition, Item, ListQuery } from '@panneau/protocol';
import { IDS_FILTER } from '@panneau/protocol/runtime';

import { createAppRelationSource } from './relationSource';

const definition = {
    resources: [
        {
            id: 'films',
            label: { singular: 'film', plural: 'films' },
            fields: [
                { name: 'title', type: 'text' },
                { name: 'synopsis', type: 'text' },
            ],
            itemTitle: 'title',
        },
    ],
} as Partial<Definition> as Definition;

const film = (id: string, values: Record<string, unknown>): Item => ({
    id,
    version: null,
    abilities: {},
    ...values,
});

describe('createAppRelationSource', () => {
    const signal = new AbortController().signal;

    it('keeps the items it gets with some of their fields apart from the item queries', async () => {
        const list = vi.fn(async (_resource: string, query?: ListQuery) => ({
            data: ((query?.filter?.[IDS_FILTER] ?? []) as string[]).map((id) =>
                film(id, { title: `Film ${id}` }),
            ),
        }));
        const queryClient = new QueryClient();
        const source = createAppRelationSource(
            { list } as unknown as DataAdapter,
            definition,
            queryClient,
            '/panneau',
        );
        await expect(source.resolve?.('films', ['1'], { signal })).resolves.toEqual([
            { id: '1', label: 'Film 1' },
        ]);
        expect(list).toHaveBeenCalledWith('films', {
            filter: { [IDS_FILTER]: ['1'] },
            perPage: 1,
            fields: ['title'],
        });
        // A form that opens the film doesn't get it without its synopsis
        expect(queryClient.getQueryData(queryKeys.item('films', '1'))).toBeUndefined();
        expect(queryClient.getQueryData(queryKeys.itemReference('films', '1'))).toEqual(
            film('1', { title: 'Film 1' }),
        );
        expect(source.peek?.('films', '1')).toEqual({ id: '1', label: 'Film 1' });
        // Invalidated with the item, it is asked for again
        await queryClient.invalidateQueries({ queryKey: queryKeys.item('films', '1') });
        expect(source.peek?.('films', '1')).toBeUndefined();
        await source.resolve?.('films', ['1'], { signal });
        expect(list).toHaveBeenCalledTimes(2);
    });

    it('reads the whole items of the item queries without a request', async () => {
        const list = vi.fn(async () => ({ data: [] }));
        const queryClient = new QueryClient();
        queryClient.setQueryData(
            queryKeys.item('films', '1'),
            film('1', { title: 'Nanook', synopsis: 'A year in the Arctic.' }),
        );
        const source = createAppRelationSource(
            { list } as unknown as DataAdapter,
            definition,
            queryClient,
            '/panneau',
        );
        await expect(source.resolve?.('films', ['1'], { signal })).resolves.toEqual([
            { id: '1', label: 'Nanook' },
        ]);
        expect(list).not.toHaveBeenCalled();
    });
});
