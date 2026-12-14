import { describe, expect, it } from 'vitest';

import { validateDefinition } from '@panneau/protocol';
import { lintDefinition } from '@panneau/protocol/runtime';

import { createFestivalDefinition } from '../__fixtures__/festival';

const definition = createFestivalDefinition();

describe('the definition of the complete admin', () => {
    it('is a valid definition, without lint issues', () => {
        expect(validateDefinition(definition).success).toBe(true);
        expect(lintDefinition(definition)).toEqual([]);
    });

    it('gives every resource an icon', () => {
        expect(
            definition.resources
                .filter((resource) => resource.icon === undefined)
                .map((resource) => resource.id),
        ).toEqual([]);
    });
});
