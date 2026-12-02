import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import {
    findInternalReferences,
    internalImportsOfReport,
    isExportedBySibling,
    isInternalSpecifier,
    isInternalSubpath,
    moduleSpecifiers,
} from './internal-api.js';

describe('isInternalSubpath and isInternalSpecifier', () => {
    it('recognize the internal entry point, and nothing else', () => {
        expect(isInternalSubpath('./internal')).toBe(true);
        expect(isInternalSubpath('.')).toBe(false);
        expect(isInternalSubpath('./internals')).toBe(false);
        expect(isInternalSpecifier('@panneau/core/internal')).toBe(true);
        expect(isInternalSpecifier('@panneau/core')).toBe(false);
        expect(isInternalSpecifier('@panneau/fields/text')).toBe(false);
        expect(isInternalSpecifier('@panneau/core/internal/x')).toBe(false);
        expect(isInternalSpecifier('other/internal')).toBe(false);
    });
});

describe('isExportedBySibling', () => {
    const entries = [
        { subpath: '.', names: new Set(['FieldProps']) },
        { subpath: './text', names: new Set(['TextField']) },
        { subpath: './internal', names: new Set(['FieldBinding']) },
    ];

    it('allows a type that another public entry point exports', () => {
        expect(isExportedBySibling(entries, 'FieldProps', './text')).toBe(true);
    });

    it("doesn't count the entry point itself", () => {
        expect(isExportedBySibling(entries, 'TextField', './text')).toBe(false);
    });

    it("doesn't let a public entry point rely on a type that only ./internal exports", () => {
        expect(isExportedBySibling(entries, 'FieldBinding', '.')).toBe(false);
        expect(isExportedBySibling(entries, 'FieldBinding', './text')).toBe(false);
    });

    it('lets ./internal rely on the types of the public entry points', () => {
        expect(isExportedBySibling(entries, 'FieldProps', './internal')).toBe(true);
    });
});

describe('moduleSpecifiers', () => {
    it('finds imports, re-exports, side-effect imports and import types', () => {
        const source = [
            "import { a } from './a.js';",
            "import type { B } from '@panneau/core/internal';",
            "export * from './c.js';",
            "export { d, type E } from '../d.js';",
            "import './style.css';",
            "export declare const f: import('./f.js').F;",
            'export declare const g = 1;',
        ].join('\n');
        expect(moduleSpecifiers(source).sort()).toEqual(
            [
                './a.js',
                '@panneau/core/internal',
                './c.js',
                '../d.js',
                './style.css',
                './f.js',
            ].sort(),
        );
    });

    it('finds require() and the reference directives', () => {
        const source = [
            '/// <reference types="@panneau/ui/internal" />',
            "/// <reference path='globals.d.ts' />",
            "import x = require('@panneau/core/internal');",
        ].join('\n');
        expect(moduleSpecifiers(source).sort()).toEqual(
            ['./globals.d.ts', '@panneau/core/internal', '@panneau/ui/internal'].sort(),
        );
    });

    it('keeps strings that look like comments', () => {
        const source = [
            "export type Accept = 'image/*';",
            "import type { A } from '@panneau/ui/internal';",
            "export type Any = '*/*'; export type Link = 'https://example.com';",
            "import('@panneau/core/internal');",
        ].join('\n');
        expect(moduleSpecifiers(source)).toEqual([
            '@panneau/ui/internal',
            '@panneau/core/internal',
        ]);
    });

    it('skips the specifiers inside comments', () => {
        const source = [
            "/** A loader (`() => import('./lang/fr.json')`). */",
            '/**',
            " * const x = await import('./ChartField');",
            ' */',
            "// export { default as Agency } from './Agency'",
            "export declare const url = 'https://example.com';",
            "import { a } from './a.js'; // from './b.js'",
        ].join('\n');
        expect(moduleSpecifiers(source)).toEqual(['./a.js']);
    });

    it('reads imports that span several lines', () => {
        const source = "import {\n    a,\n    b,\n} from '@panneau/ui/internal';";
        expect(moduleSpecifiers(source)).toEqual(['@panneau/ui/internal']);
    });
});

describe('internalImportsOfReport', () => {
    it('lists the internal entry points that a report imports from', () => {
        const report = [
            "import { ComponentType } from 'react';",
            "import type { Field } from '@panneau/protocol';",
            "import { GroupedAction } from '@panneau/core/internal';",
            "import type { FieldBinding } from '@panneau/fields/internal';",
            "import { Other } from '@panneau/core/internal';",
        ].join('\n');
        expect(internalImportsOfReport(report)).toEqual([
            '@panneau/core/internal',
            '@panneau/fields/internal',
        ]);
    });

    it('finds nothing in a report of public imports', () => {
        expect(internalImportsOfReport("import { Form } from '@panneau/core';")).toEqual([]);
    });
});

describe('findInternalReferences', () => {
    const dist = resolve('/pkg/dist');
    const files = {
        [resolve(dist, 'index.d.ts')]:
            "export * from './ListView.js';\nexport { toText } from './utils/text.js';",
        [resolve(dist, 'ListView.d.ts')]:
            "import type { Props } from './props.js';\nexport declare function ListView(p: Props): null;",
        [resolve(dist, 'props.d.ts')]:
            "import type { GroupedAction } from '@panneau/core/internal';\nexport type Props = { a: GroupedAction };",
        [resolve(dist, 'utils/text.d.ts')]: "import type { Item } from '@panneau/protocol';",
        [resolve(dist, 'Swatch.d.ts')]:
            "import './Swatch.module.css';\nexport declare function Swatch(): null;",
        // Only the internal entry point reaches this file.
        [resolve(dist, 'internal.d.ts')]: "export * from '@panneau/core/internal';",
    };
    const read = (path) => files[path];

    it('follows the relative specifiers from the entry point', () => {
        expect(findInternalReferences(resolve(dist, 'index.d.ts'), read)).toEqual({
            references: [
                { file: resolve(dist, 'props.d.ts'), specifier: '@panneau/core/internal' },
            ],
            missing: [],
        });
    });

    it('reports the declaration files it could not read, without stylesheets', () => {
        const withGap = {
            ...files,
            [resolve(dist, 'index.d.ts')]:
                "export * from './Swatch.js';\nexport * from './Gone.js';\n/// <reference types=\"@panneau/lists/internal\" />",
        };
        expect(
            findInternalReferences(resolve(dist, 'index.d.ts'), (path) => withGap[path]),
        ).toEqual({
            references: [
                { file: resolve(dist, 'index.d.ts'), specifier: '@panneau/lists/internal' },
            ],
            missing: [resolve(dist, 'Gone.d.ts')],
        });
    });

    it('finds nothing in files the entry point does not reach', () => {
        expect(findInternalReferences(resolve(dist, 'utils/text.d.ts'), read)).toEqual({
            references: [],
            missing: [],
        });
    });

    it('visits each file once, through cycles', () => {
        const cycle = {
            [resolve(dist, 'a.d.ts')]: "export * from './b.js';",
            [resolve(dist, 'b.d.ts')]: "export * from './a.js';",
        };
        expect(findInternalReferences(resolve(dist, 'a.d.ts'), (path) => cycle[path])).toEqual({
            references: [],
            missing: [],
        });
    });
});
