import { describe, expect, it } from 'vitest';

import {
    importedPackages,
    isPublishedModule,
    packageName,
    undeclaredImports,
} from './check-dependencies.js';

describe('packageName', () => {
    it('names the package of an import, scoped or not, without its subpath', () => {
        expect(packageName('react')).toBe('react');
        expect(packageName('react-dom/client')).toBe('react-dom');
        expect(packageName('@internationalized/date')).toBe('@internationalized/date');
        expect(packageName('@panneau/ui/named-icons')).toBe('@panneau/ui');
    });

    it('leaves out relative and Node imports', () => {
        expect(packageName('./Button.module.css')).toBeUndefined();
        expect(packageName('../shared')).toBeUndefined();
        expect(packageName('node:fs')).toBeUndefined();
        expect(packageName('path')).toBeUndefined();
    });
});

describe('importedPackages', () => {
    it('finds static, type, dynamic and re-export imports, once each', () => {
        const source = [
            "import { toCalendarDate } from '@internationalized/date';",
            "import type { CalendarDate } from '@internationalized/date';",
            "export { Button } from 'react-aria-components';",
            "const leaflet = await import('leaflet');",
            "import styles from './Picker.module.css';",
        ].join('\n');
        expect(importedPackages(source)).toEqual([
            '@internationalized/date',
            'react-aria-components',
            'leaflet',
        ]);
    });

    it('leaves out module augmentations', () => {
        expect(
            importedPackages("declare module '@panneau/core' { interface PluginKinds {} }"),
        ).toEqual([]);
    });
});

describe('isPublishedModule', () => {
    it('keeps modules and leaves out tests, stories, fixtures and stylesheets', () => {
        expect(isPublishedModule('packages/ui/src/date-range-picker/DateRangePicker.tsx')).toBe(
            true,
        );
        expect(isPublishedModule('packages/ui/bin/check-theme.js')).toBe(true);
        expect(isPublishedModule('packages/ui/src/Button.test.tsx')).toBe(false);
        expect(isPublishedModule('packages/ui/src/Button.stories.tsx')).toBe(false);
        expect(isPublishedModule('packages/codemods/src/__fixtures__/v4/Field.jsx')).toBe(false);
        expect(isPublishedModule('packages/ui/src/Button.module.css')).toBe(false);
        expect(isPublishedModule('packages/ui/src/env.d.ts')).toBe(false);
    });
});

describe('undeclaredImports', () => {
    const pkg = {
        name: '@panneau/ui',
        dependencies: { '@panneau/intl': '5.0.0' },
        peerDependencies: {
            react: '^19.2.0',
            'react-dom': '^19.2.0',
            'react-aria-components': '^1.22.0',
        },
        devDependencies: { '@internationalized/date': '^3.12.4' },
    };

    it('reports a package that is neither a dependency nor a peer dependency', () => {
        const files = [
            {
                path: 'packages/ui/src/DateRangePicker.tsx',
                source: [
                    "import { useState } from 'react';",
                    "import { DateRangePicker } from 'react-aria-components';",
                    "import { toCalendarDate } from '@internationalized/date';",
                ].join('\n'),
            },
        ];
        expect(undeclaredImports(pkg, files)).toEqual([
            { path: 'packages/ui/src/DateRangePicker.tsx', name: '@internationalized/date' },
        ]);
    });

    it('accepts dependencies, peer dependencies and the package itself', () => {
        const files = [
            {
                path: 'packages/ui/src/index.ts',
                source: [
                    "import { messages } from '@panneau/intl';",
                    "export type { NamedIconLoader } from '@panneau/ui/named-icons';",
                    "import { createRoot } from 'react-dom/client';",
                ].join('\n'),
            },
        ];
        expect(undeclaredImports(pkg, files)).toEqual([]);
    });
});
