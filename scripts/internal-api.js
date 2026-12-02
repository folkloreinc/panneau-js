// The `./internal` entry points of the packages (decision 0121): the API that `@panneau/*` packages
// share with each other, outside semver. These helpers keep it from leaking into the public API:
//
// - `scripts/api-report.js` doesn't let a public entry point use a type that only `./internal`
//   exports, and fails when a public report imports from another package's `./internal`;
// - `scripts/smoke-types.js` checks the packed packages: `./internal` resolves through the
//   `exports` map, and the declarations of the public entry points never reference it.
import { dirname, resolve } from 'node:path';

/** The subpath of the internal entry point of a package. */
export const INTERNAL_SUBPATH = './internal';

/** Whether a subpath of an `exports` map is the internal entry point. */
export function isInternalSubpath(subpath) {
    return subpath === INTERNAL_SUBPATH;
}

/**
 * Whether an entry point other than `subpath` exports `name`, so that a public signature of
 * `subpath` may use it without exporting it (the sibling rule of "API reports" in
 * docs/packages.md). `./internal` doesn't count for a public entry point: its users couldn't name
 * that type without importing an entry point outside semver.
 *
 * `entries` lists the entry points of the package, each with the names it exports.
 */
export function isExportedBySibling(entries, name, subpath) {
    return entries.some(
        (entry) =>
            entry.subpath !== subpath &&
            (isInternalSubpath(subpath) || !isInternalSubpath(entry.subpath)) &&
            entry.names.has(name),
    );
}

/** Whether a module specifier names the internal entry point of a `@panneau/*` package. */
export function isInternalSpecifier(specifier) {
    return /^@panneau\/[^/]+\/internal$/.test(specifier);
}

/**
 * The code of a declaration file without its comments. Strings are kept whole: a literal type such
 * as `'image/*'` or `'https://…'` is not the start of a comment.
 */
export function stripComments(source) {
    let code = '';
    let index = 0;
    while (index < source.length) {
        const char = source[index];
        const next = source[index + 1];
        if (char === '/' && next === '*') {
            const end = source.indexOf('*/', index + 2);
            index = end === -1 ? source.length : end + 2;
        } else if (char === '/' && next === '/') {
            const end = source.indexOf('\n', index);
            index = end === -1 ? source.length : end;
        } else if (char === "'" || char === '"' || char === '`') {
            let end = index + 1;
            while (end < source.length && source[end] !== char && source[end] !== '\n') {
                end += source[end] === '\\' ? 2 : 1;
            }
            code += source.slice(index, end + 1);
            index = end + 1;
        } else {
            code += char;
            index += 1;
        }
    }
    return code;
}

/**
 * The module specifiers of a declaration file: `import`, `export … from`, `import()`, `require()`
 * and the `/// <reference types="…" />` and `/// <reference path="…" />` directives.
 */
export function moduleSpecifiers(source) {
    const specifiers = [];
    // Comments are not code: doc comments show `import('./lang/fr.json')` as examples. The
    // reference directives are read before they go.
    const directives = source;
    const code = stripComments(source);
    const patterns = [
        /\b(?:import|export)\s+(?:type\s+)?[^'";]*?\bfrom\s*['"]([^'"]+)['"]/g,
        /\bimport\s*['"]([^'"]+)['"]/g,
        /\bimport\(\s*['"]([^'"]+)['"]\s*\)/g,
        /\brequire\(\s*['"]([^'"]+)['"]\s*\)/g,
    ];
    for (const pattern of patterns) {
        for (const match of code.matchAll(pattern)) {
            specifiers.push(match[1]);
        }
    }
    for (const match of directives.matchAll(
        /^\s*\/\/\/\s*<reference\s+types\s*=\s*['"]([^'"]+)['"]/gm,
    )) {
        specifiers.push(match[1]);
    }
    // A path reference is relative to the file, even without `./`.
    for (const match of directives.matchAll(
        /^\s*\/\/\/\s*<reference\s+path\s*=\s*['"]([^'"]+)['"]/gm,
    )) {
        specifiers.push(match[1].startsWith('.') ? match[1] : `./${match[1]}`);
    }
    return specifiers;
}

/** The `@panneau/*` internal entry points that an API report imports from. */
export function internalImportsOfReport(report) {
    return [...new Set(moduleSpecifiers(report).filter(isInternalSpecifier))].sort();
}

/**
 * Follows the relative specifiers of declaration files from `entry`. Returns each file that
 * references the internal entry point of a `@panneau/*` package, with that specifier
 * (`references`), and the declaration files that a specifier names but that don't exist
 * (`missing`): the check can't vouch for what it couldn't read. Stylesheets are not followed.
 *
 * `read(path)` returns the content of a file, or `undefined` when it doesn't exist.
 */
export function findInternalReferences(entry, read) {
    const references = [];
    const missing = [];
    const seen = new Set();
    const queue = [entry];
    while (queue.length > 0) {
        const file = queue.shift();
        if (seen.has(file)) {
            continue;
        }
        seen.add(file);
        const source = read(file);
        if (source === undefined) {
            missing.push(file);
            continue;
        }
        for (const specifier of moduleSpecifiers(source)) {
            if (isInternalSpecifier(specifier)) {
                references.push({ file, specifier });
            } else if (specifier.startsWith('.') && !/\.css$/.test(specifier)) {
                queue.push(resolveDeclaration(file, specifier));
            }
        }
    }
    return { references, missing };
}

/** The declaration file of a relative specifier: `./a.js` → `a.d.ts`. */
function resolveDeclaration(from, specifier) {
    const path = resolve(dirname(from), specifier);
    if (/\.d\.ts$/.test(path)) {
        return path;
    }
    if (/\.[cm]?js$/.test(path)) {
        return path.replace(/\.([cm]?)js$/, '.d.$1ts');
    }
    return `${path}.d.ts`;
}
