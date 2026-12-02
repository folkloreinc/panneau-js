// Checks that the declarations of the published packages work in a TypeScript project on
// `"module": "NodeNext"`, as Node backends and monorepos use (#140).
//
//     npm run build && npm run test:types
//
// It packs every `@panneau/*` package (`npm pack`), installs the tarballs into an empty ES module
// project with every peer dependency and the types of React, imports every entry point that has
// `types`, and typechecks it with `tsc`, without `skipLibCheck`: a relative specifier that Node's
// resolution can't follow in a `.d.ts` file fails the check, rather than leaving the types it
// re-exports missing.
//
// The internal entry points (`./internal`, decision 0121) are imported too, so that each one
// resolves through its `exports` map. Then the declarations that the public entry points reach,
// in the installed packages, must not reference the internal entry point of any package.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { findInternalReferences, isInternalSubpath } from './internal-api.js';
import { readWorkspacePackages } from './workspaces.js';

const root = resolve(import.meta.dirname, '..');
const work = resolve(root, '.tmp/smoke-types');
const tarballs = resolve(work, 'tarballs');
const app = resolve(work, 'app');

function run(command, args, cwd) {
    console.log(`$ ${command} ${args.join(' ')}`);
    execFileSync(command, args, { cwd, stdio: 'inherit' });
}

function installedVersion(name) {
    return JSON.parse(readFileSync(resolve(root, 'node_modules', name, 'package.json'), 'utf8'))
        .version;
}

const packages = readWorkspacePackages();
for (const { folder, name } of packages) {
    if (!existsSync(resolve(folder, 'dist'))) {
        console.error(`${name} has no dist: run \`npm run build\` first.`);
        process.exit(1);
    }
}

rmSync(work, { recursive: true, force: true });
mkdirSync(tarballs, { recursive: true });
mkdirSync(app, { recursive: true });
run(
    'npm',
    ['pack', '--pack-destination', tarballs, ...packages.flatMap(({ name }) => ['-w', name])],
    root,
);

const packed = Object.fromEntries(
    readdirSync(tarballs).map((file) => {
        const { name } = packages.find(
            (candidate) =>
                file.replace(/-\d+\.\d+\.\d+.*\.tgz$/, '') ===
                candidate.name.replace('@', '').replace('/', '-'),
        );
        return [name, `file:${join(tarballs, file)}`];
    }),
);
const peers = [
    ...new Set(packages.flatMap((pkg) => Object.keys(pkg.peerDependencies ?? {}))),
    '@types/react',
    '@types/react-dom',
    'typescript',
];

writeFileSync(
    resolve(app, 'package.json'),
    `${JSON.stringify(
        {
            name: 'panneau-smoke-types',
            private: true,
            type: 'module',
            dependencies: {
                ...packed,
                ...Object.fromEntries(peers.map((name) => [name, installedVersion(name)])),
            },
            // The packages depend on each other at their shared version: use the tarballs.
            overrides: packed,
        },
        null,
        4,
    )}\n`,
);
writeFileSync(
    resolve(app, 'tsconfig.json'),
    `${JSON.stringify(
        {
            compilerOptions: {
                module: 'NodeNext',
                moduleResolution: 'NodeNext',
                target: 'ES2022',
                lib: ['ESNext', 'DOM', 'DOM.Iterable'],
                jsx: 'react-jsx',
                strict: true,
                noEmit: true,
                skipLibCheck: false,
            },
            include: ['index.ts'],
        },
        null,
        4,
    )}\n`,
);

// Every entry point with types, then types that the main entry points only re-export.
const entryPoints = packages.flatMap(({ name, exports = {} }) =>
    Object.entries(exports)
        .filter(([, target]) => typeof target === 'object' && target.types !== undefined)
        .map(([subpath]) => (subpath === '.' ? name : `${name}${subpath.slice(1)}`)),
);
writeFileSync(
    resolve(app, 'index.ts'),
    [
        ...entryPoints.map(
            (specifier, index) => `import type * as entry${index} from '${specifier}';`,
        ),
        "import { Panneau, createPanneauApp } from '@panneau/app';",
        "import { createRestAdapter } from '@panneau/data';",
        "import { type Definition, validateDefinition } from '@panneau/protocol';",
        "import { Button } from '@panneau/ui';",
        '',
        'export type Checked = Definition;',
        'export const checked = [Panneau, createPanneauApp, createRestAdapter, validateDefinition, Button];',
        '',
    ].join('\n'),
);

run('npm', ['install', '--no-audit', '--no-fund', '--no-package-lock'], app);
run('npx', ['tsc', '-p', 'tsconfig.json'], app);
console.log(
    `The declarations of ${entryPoints.length} entry points typecheck under NodeNext, without skipLibCheck.`,
);

const read = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : undefined);
const publicEntries = packages.flatMap(({ name, exports = {} }) =>
    Object.entries(exports)
        .filter(([subpath, target]) => !isInternalSubpath(subpath) && typeof target === 'object')
        .filter(([, target]) => typeof target.types === 'string')
        .map(([subpath, target]) => ({
            entry: subpath === '.' ? name : `${name}${subpath.slice(1)}`,
            types: resolve(app, 'node_modules', name, target.types),
        })),
);
let leaked = false;
for (const { entry, types } of publicEntries) {
    const { references, missing } = findInternalReferences(types, read);
    for (const { file, specifier } of references) {
        leaked = true;
        console.error(
            `${entry} references ${specifier}, outside semver, in ${file.slice(app.length + 1)}.`,
        );
    }
    for (const file of missing) {
        leaked = true;
        console.error(
            `${entry}: ${file.slice(app.length + 1)} is missing from the package, so its references could not be checked.`,
        );
    }
}
if (leaked) {
    console.error(
        'A public entry point may not rely on an internal entry point (see "Internal entry points" in docs/packages.md).',
    );
    process.exit(1);
}
const internals = entryPoints.filter((specifier) => specifier.endsWith('/internal')).length;
console.log(
    `${internals} internal entry points resolve, and no public declaration references one.`,
);
