import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import * as protocol from '../index';
import { namedSchemas } from './index';
import * as schemas from './public';

describe('@panneau/protocol/schemas', () => {
    it('exports every named schema of the protocol, under the name of its type', () => {
        Object.entries(namedSchemas).forEach(([name, schema]) => {
            expect(schemas[name as keyof typeof schemas]).toBe(schema);
        });
        Object.values(schemas).forEach((schema) => {
            expect(schema).toBeInstanceOf(z.ZodType);
        });
    });

    it('parses with the types of the main entry point', () => {
        const option: protocol.Option = schemas.Option.parse({ value: 'a', label: 'A' });
        expect(option).toEqual({ value: 'a', label: 'A' });
    });
});

describe('@panneau/protocol', () => {
    it('exports no zod schema (#554)', () => {
        const values = Object.entries(protocol).filter(([, value]) => value instanceof z.ZodType);
        expect(values.map(([name]) => name)).toEqual([]);
    });
});
