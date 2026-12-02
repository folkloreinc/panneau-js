import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { checkLayers, parseLayerTable, readImports } from './check-layers.js';
import { readWorkspacePackages } from './workspaces.js';

const TABLE = `
| Package | Layer | Content | May depend on |
| --- | --- | --- | --- |
| \`@panneau/protocol\` | Protocol | The contract | none |
| \`@panneau/ui\` | UI primitives | Primitives | none |
| \`@panneau/core\` | Engine | No UI | \`protocol\` |
| \`@panneau/forms\` | Views | Forms | \`protocol\`, \`ui\`, \`core\` |
| \`@panneau/data\` | Data | Adapter | \`protocol\` |

Notes.
`;

const { rows } = parseLayerTable(TABLE);

/** A package with `@panneau/*` dependencies, by short name. */
function pkg(name, { dependencies = [], devDependencies = [], imports = [] } = {}) {
    const versions = (names) =>
        Object.fromEntries(names.map((short) => [`@panneau/${short}`, '5']));
    return {
        name: `@panneau/${name}`,
        dependencies: versions(dependencies),
        devDependencies: versions(devDependencies),
        imports,
    };
}

describe('parseLayerTable', () => {
    it('reads the rows in their order, with the packages each one may depend on', () => {
        expect(parseLayerTable(TABLE)).toEqual({
            rows: [
                { name: '@panneau/protocol', layer: 'Protocol', allowed: [] },
                { name: '@panneau/ui', layer: 'UI primitives', allowed: [] },
                { name: '@panneau/core', layer: 'Engine', allowed: ['@panneau/protocol'] },
                {
                    name: '@panneau/forms',
                    layer: 'Views',
                    allowed: ['@panneau/protocol', '@panneau/ui', '@panneau/core'],
                },
                { name: '@panneau/data', layer: 'Data', allowed: ['@panneau/protocol'] },
            ],
            problems: [],
        });
    });

    it('fails on a package that is not in a row above', () => {
        const table = TABLE.replace(
            '| Engine | No UI | `protocol` |',
            '| Engine | No UI | `forms` |',
        );
        expect(parseLayerTable(table).problems).toEqual([
            "@panneau/core: it may depend on @panneau/forms, which isn't in a row above",
        ]);
    });

    it('fails on a last column it cannot read', () => {
        const table = TABLE.replace(
            '| Data | Adapter | `protocol` |',
            '| Data | Adapter | the packages above |',
        );
        expect(parseLayerTable(table).problems).toEqual([
            '@panneau/data: its last column must be "none" or names in backticks, not "the packages above"',
        ]);
    });

    it('fails without the table', () => {
        expect(parseLayerTable('# Packages\n').problems).toHaveLength(1);
    });
});

describe('checkLayers', () => {
    it('accepts the dependencies that the rows allow', () => {
        expect(
            checkLayers(rows, [
                pkg('protocol'),
                pkg('core', { dependencies: ['protocol'] }),
                pkg('forms', { dependencies: ['protocol', 'core'] }),
            ]),
        ).toEqual([]);
    });

    it('fails on a dependency that the row does not allow', () => {
        expect(checkLayers(rows, [pkg('forms', { dependencies: ['core', 'data'] })])).toEqual([
            "@panneau/forms depends on @panneau/data (dependencies), which its row in docs/packages.md doesn't allow",
        ]);
    });

    it('checks peer and optional dependencies too', () => {
        const core = { name: '@panneau/core', peerDependencies: { '@panneau/ui': '5' } };
        const data = { name: '@panneau/data', optionalDependencies: { '@panneau/core': '5' } };
        expect(checkLayers(rows, [core, data])).toHaveLength(2);
    });

    it('does not check devDependencies against the table', () => {
        expect(checkLayers(rows, [pkg('forms', { devDependencies: ['data'] })])).toEqual([]);
    });

    it('fails on a package without a row', () => {
        expect(checkLayers(rows, [pkg('lists')])).toEqual([
            '@panneau/lists has no row in the table of docs/packages.md',
        ]);
    });

    it('fails on an import of a package that the package.json does not list', () => {
        const imports = [
            { file: 'packages/core/src/a.ts', name: '@panneau/core', test: false },
            { file: 'packages/core/src/b.ts', name: '@panneau/protocol', test: false },
            { file: 'packages/core/src/c.ts', name: '@panneau/ui', test: false },
        ];
        expect(checkLayers(rows, [pkg('core', { dependencies: ['protocol'], imports })])).toEqual([
            "@panneau/core imports @panneau/ui in packages/core/src/c.ts, which isn't in its package.json",
        ]);
    });

    it('lets tests and stories import devDependencies, and nothing else', () => {
        const imports = [
            { file: 'packages/forms/src/Form.stories.tsx', name: '@panneau/data', test: true },
            { file: 'packages/forms/src/Form.tsx', name: '@panneau/data', test: false },
        ];
        expect(checkLayers(rows, [pkg('forms', { devDependencies: ['data'], imports })])).toEqual([
            '@panneau/forms imports @panneau/data in packages/forms/src/Form.tsx, which is only in its devDependencies',
        ]);
    });
});

describe('the packages of this repository', () => {
    it('follow the table of docs/packages.md', () => {
        const markdown = readFileSync(resolve(import.meta.dirname, '../docs/packages.md'), 'utf8');
        const table = parseLayerTable(markdown);
        const packages = readWorkspacePackages().map((workspace) => ({
            ...workspace,
            imports: readImports(workspace.folder),
        }));
        expect(table.problems).toEqual([]);
        expect(checkLayers(table.rows, packages)).toEqual([]);
    });

    it('finds the imports of a package, and tells tests from the code', () => {
        const [forms] = readWorkspacePackages().filter(({ name }) => name === '@panneau/forms');
        const imports = readImports(forms.folder);
        expect(imports).toContainEqual(
            expect.objectContaining({ name: '@panneau/core', test: false }),
        );
        expect(
            imports.filter(({ name }) => name === '@panneau/data').every(({ test }) => test),
        ).toBe(true);
    });
});
