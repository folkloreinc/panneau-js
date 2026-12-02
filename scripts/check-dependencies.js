// Fails when the published code of a package imports a package that its package.json doesn't
// declare in `dependencies` or `peerDependencies`.
//
//     node scripts/check-dependencies.js
//
// An undeclared import resolves in this repository, because npm hoists every package to the root
// node_modules, but not for a project: a strict package manager (pnpm, Yarn PnP) fails to resolve
// it, and the build (config/vite.package.ts), which only keeps declared packages external, bundles
// a copy of it in dist/.
//
// The published code is every module of src/ and bin/ except tests, stories and fixtures, which
// may also use `devDependencies` and the root's. Type imports count too: the declarations in dist/
// keep them.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { builtinModules } from 'node:module';
import { relative, resolve } from 'node:path';
import ts from 'typescript';

import { readWorkspacePackages } from './workspaces.js';

const root = resolve(import.meta.dirname, '..');

/** Modules that ship: not tests, stories, fixtures or test helpers. */
export function isPublishedModule(path) {
    return (
        /\.(?:[cm]?[jt]sx?)$/.test(path) &&
        !/\.d\.ts$/.test(path) &&
        !/\.(?:test|stories)\.[cm]?[jt]sx?$/.test(path) &&
        !/(?:^|\/)(?:__fixtures__|__mocks__|test)\//.test(path)
    );
}

/** The package that an import specifier names, or `undefined` for a relative or Node import. */
export function packageName(specifier) {
    if (
        specifier.startsWith('.') ||
        specifier.startsWith('/') ||
        specifier.startsWith('node:') ||
        builtinModules.includes(specifier.split('/')[0] ?? '')
    ) {
        return undefined;
    }
    const parts = specifier.split('/');
    return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

/** The packages that a module imports: static, dynamic, type and re-export imports. */
export function importedPackages(source) {
    const { importedFiles } = ts.preProcessFile(source, true, true);
    return [
        ...new Set(
            importedFiles
                .map(({ fileName }) => packageName(fileName))
                .filter((name) => name !== undefined),
        ),
    ];
}

/** The imports of `files` (`{ path, source }`) that `pkg` doesn't declare. */
export function undeclaredImports(pkg, files) {
    const declared = new Set([
        pkg.name,
        ...Object.keys(pkg.dependencies ?? {}),
        ...Object.keys(pkg.peerDependencies ?? {}),
    ]);
    return files.flatMap(({ path, source }) =>
        importedPackages(source)
            .filter((name) => !declared.has(name))
            .map((name) => ({ path, name })),
    );
}

function listFiles(folder) {
    if (!existsSync(folder)) {
        return [];
    }
    return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
        const path = resolve(folder, entry.name);
        if (entry.isDirectory()) {
            return entry.name === 'node_modules' ? [] : listFiles(path);
        }
        return [path];
    });
}

if (import.meta.filename === process.argv[1]) {
    const problems = readWorkspacePackages().flatMap((pkg) => {
        const files = ['src', 'bin']
            .flatMap((folder) => listFiles(resolve(pkg.folder, folder)))
            .map((path) => relative(root, path))
            .filter(isPublishedModule)
            .map((path) => ({ path, source: readFileSync(resolve(root, path), 'utf8') }));
        return undeclaredImports(pkg, files).map((problem) => ({ ...problem, pkg: pkg.name }));
    });
    for (const { pkg, path, name } of problems) {
        console.error(`${path}: imports ${name}, which ${pkg} doesn't declare`);
    }
    if (problems.length > 0) {
        console.error(
            `\n${problems.length} undeclared imports. Add each package to the dependencies or the peerDependencies of the package that imports it.`,
        );
        process.exit(1);
    }
    console.log('Every package declares the packages its published code imports.');
}
