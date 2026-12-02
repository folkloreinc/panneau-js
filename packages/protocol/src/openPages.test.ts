import { describe, expect, it } from 'vitest';

import { createDefinition } from './__fixtures__/definition';
import type { DefinitionInput, ResourceInput } from './schemas';
import { validateDefinition } from './validate';

/** The fixture, whose first resource opens its items with `open`, with pages and a context. */
function withOpen(open: ResourceInput['open']): DefinitionInput {
    const definition = createDefinition();
    return {
        ...definition,
        resources: definition.resources.map((resource, index) =>
            index === 0 ? { ...resource, open } : resource,
        ),
        pages: {
            stats: { component: 'dashboard', label: 'Stats' },
            content: { component: 'dashboard', label: 'Content', params: ['id'] },
            pair: { component: 'dashboard', label: 'Pair', params: ['a', 'b'] },
        },
    };
}

const messages = (definition: DefinitionInput) => {
    const result = validateDefinition(definition);
    return result.success ? [] : result.issues.map((issue) => `${issue.path}: ${issue.message}`);
};

describe('items that open a page (decision 0118)', () => {
    it('accept a page with one param', () => {
        expect(messages(withOpen({ page: 'content' }))).toEqual([]);
        // Strings stay as they were: one a client doesn't know is `edit`
        expect(messages(withOpen('panel'))).toEqual([]);
    });

    it('refuse a page that is missing, or without exactly one param', () => {
        expect(messages(withOpen({ page: 'gone' }))).toEqual([
            'resources.0.open.page: No page `gone`.',
        ]);
        expect(messages(withOpen({ page: 'stats' }))).toEqual([
            'resources.0.open.page: The page `stats` needs one param, for the id of the item: it has 0.',
        ]);
        expect(messages(withOpen({ page: 'pair' }))).toEqual([
            'resources.0.open.page: The page `pair` needs one param, for the id of the item: it has 2.',
        ]);
    });
});
