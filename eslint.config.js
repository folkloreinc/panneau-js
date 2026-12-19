import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
    globalIgnores([
        'legacy/',
        // Nested local checkouts have their own lint runs.
        '.claude/worktrees/',
        '.tmp/',
        '**/dist/',
        '**/node_modules/',
        '**/temp/',
        'coverage/',
        'storybook-static/',
        'playground-dist/',
        // v4 code that the codemods rewrite, and what they write.
        'packages/codemods/src/__fixtures__/',
    ]),
    js.configs.recommended,
    tseslint.configs.strict,
    reactHooks.configs.flat.recommended,
    {
        languageOptions: {
            ecmaVersion: 2023,
            globals: { ...globals.browser, ...globals.node },
        },
        rules: {
            '@typescript-eslint/consistent-type-imports': 'error',
            '@typescript-eslint/no-unused-vars': [
                'error',
                { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true },
            ],
        },
    },
    {
        // UI packages and the engine end up in product bundles: they take the protocol's runtime
        // helpers from `@panneau/protocol/runtime`, which doesn't load zod, and only types from
        // the main entry point.
        files: ['packages/{core,fields,forms,intl,lists,ui}/src/**/*.{ts,tsx}'],
        ignores: ['**/*.test.{ts,tsx}', '**/*.stories.{ts,tsx}', '**/__fixtures__/**'],
        rules: {
            '@typescript-eslint/no-restricted-imports': [
                'error',
                {
                    paths: [
                        {
                            name: '@panneau/protocol',
                            allowTypeImports: true,
                            message:
                                'Import values from @panneau/protocol/runtime: the main entry point loads zod and its schemas.',
                        },
                    ],
                },
            ],
        },
    },
    {
        // The internal entry points (`@panneau/*/internal`) are outside semver, for the packages
        // only (decision 0121): the playground and the smoke apps use what a project can use.
        files: ['**/*.{js,jsx,mjs,cjs,ts,tsx}'],
        ignores: ['packages/**'],
        rules: {
            'no-restricted-imports': [
                'error',
                {
                    patterns: [
                        {
                            regex: '^@panneau/[^/]+/internal$',
                            message:
                                'The internal entry points are outside semver, for @panneau/* packages only: use the public API (see "Internal entry points" in docs/packages.md).',
                        },
                    ],
                },
            ],
            // `no-restricted-imports` only sees static imports: also `import()`, `require()` and
            // `import x = require()`.
            'no-restricted-syntax': [
                'error',
                ...[
                    'ImportExpression > Literal.source',
                    "CallExpression[callee.name='require'] > Literal.arguments",
                    'TSExternalModuleReference > Literal.expression',
                ]
                    .map(
                        (selector) =>
                            `${selector}[value=/^@panneau\\u002F[^\\u002F]+\\u002Finternal$/]`,
                    )
                    .concat(
                        // A template literal that starts with `@panneau/` and ends with
                        // `/internal`, the name of the package written or built.
                        [
                            'ImportExpression > TemplateLiteral.source',
                            "CallExpression[callee.name='require'] > TemplateLiteral.arguments",
                        ].map(
                            (selector) =>
                                `${selector}:has(> TemplateElement:first-child[value.raw=/^@panneau\\u002F/]):has(> TemplateElement:last-child[value.raw=/\\u002Finternal$/])`,
                        ),
                    )
                    .map((selector) => ({
                        selector,
                        message:
                            'The internal entry points are outside semver, for @panneau/* packages only: use the public API (see "Internal entry points" in docs/packages.md).',
                    })),
            ],
        },
    },
    {
        // The aliases of `variant` on buttons were removed before 5.0 (#349): buttons take a
        // `tone` and an `appearance`. `npx @panneau/codemods button-variants` rewrites them.
        files: ['packages/*/src/**/*.{ts,tsx}'],
        rules: {
            'no-restricted-syntax': [
                'error',
                ...[
                    "JSXAttribute[name.name='variant'] Literal[value=/^(primary|secondary|ghost|danger)$/]",
                    "Property[key.name='variant'] > Literal[value=/^(primary|secondary|ghost|danger)$/]",
                ].map((selector) => ({
                    selector,
                    message:
                        'The `primary`, `secondary`, `ghost` and `danger` variants are gone: give the button a `tone` and an `appearance` (`npx @panneau/codemods button-variants`).',
                })),
            ],
        },
    },
    prettier,
]);
