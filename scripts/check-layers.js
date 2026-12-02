// Checks the dependencies between packages against the layers of docs/packages.md.
//
//     node scripts/check-layers.js
//
// The table of target packages in docs/packages.md is the only list of allowed dependencies: a
// package may depend on the packages of its last column (`none`, or names in backticks), which
// must all be in rows above it. The check fails when:
//
// - a package depends on a package its row doesn't list, in `dependencies`, `peerDependencies`
//   or `optionalDependencies`;
// - a file in a package's `src/` imports a `@panneau/*` package that its package.json doesn't
//   list (tests and stories may also import its `devDependencies`);
// - a package of `packages/` has no row;
// - a row lists a package that isn't in a row above it, or its last column can't be read.
//
// `devDependencies` aren't checked against the table, but `readWorkspacePackages()` fails on a
// cycle through them. It only uses Node's own modules.
import { readFileSync, readdirSync } from 'node:fs';
import { relative, resolve } from 'node:path';

import { readWorkspacePackages } from './workspaces.js';

const root = resolve(import.meta.dirname, '..');
const SCOPE = '@panneau/';

/** Splits a row of a Markdown table into its trimmed cells. */
function cells(line) {
    return line
        .trim()
        .replace(/^\||\|$/g, '')
        .split('|')
        .map((cell) => cell.trim());
}

/**
 * The rows of the table of target packages, in their order, and the problems of the table.
 *
 * @param {string} markdown The content of docs/packages.md.
 * @returns {{ rows: { name: string, layer: string, allowed: string[] }[], problems: string[] }}
 *   With full names (`@panneau/ui`) in `name` and `allowed`.
 */
export function parseLayerTable(markdown) {
    const lines = markdown.split('\n');
    const header = lines.findIndex((line) =>
        /^\|\s*Package\s*\|.*\|\s*May depend on\s*\|\s*$/.test(line),
    );
    if (header === -1) {
        return {
            rows: [],
            problems: [
                'No table with the columns "Package" and "May depend on" in docs/packages.md',
            ],
        };
    }
    const columns = cells(lines[header]);
    const layerColumn = columns.indexOf('Layer');
    const allowedColumn = columns.indexOf('May depend on');

    const rows = [];
    const problems = [];
    // The rows follow the header and its separator, until the first line that isn't a row.
    for (const line of lines.slice(header + 2)) {
        if (!line.startsWith('|')) {
            break;
        }
        const row = cells(line);
        const name = row[0]?.match(/^`(@panneau\/[a-z0-9-]+)`$/)?.[1];
        if (!name) {
            problems.push(`Can't read the package of the row "${row[0]}"`);
            continue;
        }
        const cell = row[allowedColumn] ?? '';
        const names =
            cell === 'none'
                ? []
                : cell.split(',').map((part) => part.trim().match(/^`([a-z0-9-]+)`$/)?.[1]);
        if (names.some((short) => short === undefined)) {
            problems.push(
                `${name}: its last column must be "none" or names in backticks, not "${cell}"`,
            );
            continue;
        }
        const allowed = names.map((short) => `${SCOPE}${short}`);
        if (rows.some((other) => other.name === name)) {
            problems.push(`${name}: two rows in the table`);
        }
        for (const dependency of allowed) {
            if (!rows.some((other) => other.name === dependency)) {
                problems.push(
                    `${name}: it may depend on ${dependency}, which isn't in a row above`,
                );
            }
        }
        rows.push({ name, layer: row[layerColumn] ?? '', allowed });
    }
    return { rows, problems };
}

/**
 * The problems of the dependencies of `packages` against the `rows` of the table.
 *
 * @param {{ name: string, layer: string, allowed: string[] }[]} rows From `parseLayerTable()`.
 * @param {{
 *     name: string,
 *     dependencies?: Record<string, string>,
 *     peerDependencies?: Record<string, string>,
 *     optionalDependencies?: Record<string, string>,
 *     devDependencies?: Record<string, string>,
 *     imports?: { file: string, name: string, test: boolean }[],
 * }[]} packages With the `@panneau/*` imports of their sources, from `readImports()`.
 */
export function checkLayers(rows, packages) {
    const problems = [];
    for (const pkg of packages) {
        const row = rows.find(({ name }) => name === pkg.name);
        if (!row) {
            problems.push(`${pkg.name} has no row in the table of docs/packages.md`);
            continue;
        }
        const declared = new Set();
        for (const field of ['dependencies', 'peerDependencies', 'optionalDependencies']) {
            for (const dependency of Object.keys(pkg[field] ?? {})) {
                if (!dependency.startsWith(SCOPE)) {
                    continue;
                }
                declared.add(dependency);
                if (!row.allowed.includes(dependency)) {
                    problems.push(
                        `${pkg.name} depends on ${dependency} (${field}), which its row in docs/packages.md doesn't allow`,
                    );
                }
            }
        }
        const dev = new Set(Object.keys(pkg.devDependencies ?? {}));
        for (const { file, name, test } of pkg.imports ?? []) {
            if (name === pkg.name || declared.has(name) || (test && dev.has(name))) {
                continue;
            }
            problems.push(
                dev.has(name)
                    ? `${pkg.name} imports ${name} in ${file}, which is only in its devDependencies`
                    : `${pkg.name} imports ${name} in ${file}, which isn't in its package.json`,
            );
        }
    }
    return problems;
}

/** Files that only tests and stories use, which may import `devDependencies`. */
const TEST_FILE = /\.(test|stories)\.[cm]?[jt]sx?$/;

/**
 * `import … from '@panneau/x'`, `export … from '@panneau/x'`, `import '@panneau/x'` and
 * `import('@panneau/x')`, with or without a subpath.
 */
const IMPORT =
    /(?:^\s*(?:import|export)\b[^'"]*?\bfrom\s*|^\s*import\s*|\bimport\(\s*)['"](@panneau\/[a-z0-9-]+)(?:\/[^'"]*)?['"]/gm;

/**
 * The `@panneau/*` packages that the files in `folder/src` import, without the fixtures
 * (`__fixtures__`), which are code for tests to read, not to run.
 *
 * @returns {{ file: string, name: string, test: boolean }[]} With `file` relative to the root.
 */
export function readImports(folder) {
    const src = resolve(folder, 'src');
    let paths;
    try {
        paths = readdirSync(src, { recursive: true, encoding: 'utf8' });
    } catch {
        return [];
    }
    const imports = [];
    for (const path of paths) {
        if (!/\.[cm]?[jt]sx?$/.test(path) || path.split(/[\\/]/).includes('__fixtures__')) {
            continue;
        }
        const file = resolve(src, path);
        // Without comments, which may name a package in an example.
        const code = readFileSync(file, 'utf8')
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/(^|[^:])\/\/.*$/gm, '$1');
        for (const [, name] of code.matchAll(IMPORT)) {
            imports.push({ file: relative(root, file), name, test: TEST_FILE.test(path) });
        }
    }
    return imports;
}

if (process.argv[1] === import.meta.filename) {
    const { rows, problems } = parseLayerTable(
        readFileSync(resolve(root, 'docs/packages.md'), 'utf8'),
    );
    // It throws on a cycle, through any kind of dependency.
    const packages = readWorkspacePackages().map((pkg) => ({
        ...pkg,
        imports: readImports(pkg.folder),
    }));
    problems.push(...checkLayers(rows, packages));
    for (const problem of problems) {
        console.error(problem);
    }
    console.log(
        problems.length > 0
            ? `\nThe dependencies between packages don't follow the layers of docs/packages.md: ${problems.length} problems.`
            : `The dependencies of the ${packages.length} packages follow the layers of docs/packages.md.`,
    );
    process.exitCode = problems.length > 0 ? 1 : 0;
}
