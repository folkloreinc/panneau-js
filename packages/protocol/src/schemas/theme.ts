import { z } from 'zod';

/** Names of tones, palette colors, components and variants: they become CSS class names. */
const Name = z.string().regex(/^[a-z0-9-]+$/);

export const ThemeTokensSchema = z
    .record(z.string().regex(/^[a-zA-Z0-9_-]+$/), z.string().regex(/^[^{};<]*$/))
    .meta({
        description:
            'CSS variables without the leading `--`, and their values: `{ "panneau-color-accent": "#05f" }`. Values cannot contain `{`, `}`, `;` or `<`.',
    });

export const ToneValuesSchema = z.looseObject({
    text: z.string().meta({ description: 'Text and icons on surfaces.' }),
    subtle: z.string().meta({ description: 'Background of the subtle appearance.' }),
    border: z.string().meta({ description: 'Border of the subtle appearance.' }),
    outline: z.string().meta({ description: 'Border of the outline appearance.' }),
    solid: z.string().meta({ description: 'Background of the solid appearance.' }),
    solidHover: z.string().meta({ description: 'Background of the solid appearance on hover.' }),
    solidText: z.string().meta({ description: 'Text on the solid appearance.' }),
});

export const ToneInputSchema = z
    .union([
        z.string().meta({ description: 'One color, from which Panneau derives the others.' }),
        ToneValuesSchema.extend({ dark: ToneValuesSchema.partial().optional() }),
    ])
    .meta({ description: 'A tone: one color, or every value with dark scheme overrides.' });

export const ThemeFontFaceSchema = z
    .looseObject({
        family: z.string().regex(/^[^{}<;"\\]+$/),
        src: z
            .string()
            .regex(/^[^{}<]+$/)
            .meta({
                description: "The `src` descriptor: `url(/fonts/geist.woff2) format('woff2')`.",
            }),
        weight: z
            .string()
            .regex(/^[^{}<;]*$/)
            .optional(),
        style: z
            .string()
            .regex(/^[^{}<;]*$/)
            .optional(),
        display: z.enum(['auto', 'block', 'swap', 'fallback', 'optional']).optional(),
        unicodeRange: z
            .string()
            .regex(/^[^{}<;]*$/)
            .optional(),
    })
    .meta({ description: 'A font face, written as an `@font-face` rule.' });

export const ThemeFontStylesheetSchema = z
    .looseObject({ stylesheet: z.string().min(1) })
    .meta({ description: 'A hosted stylesheet that declares font faces.' });

export const ThemeFontSchema = z.union([ThemeFontFaceSchema, ThemeFontStylesheetSchema]);

const themeShape = {
    label: z.string().optional(),
    tokens: ThemeTokensSchema.meta({
        description:
            'Tokens of the light scheme, or of both schemes when `dark` does not set them.',
    }),
    dark: ThemeTokensSchema.optional().meta({
        description: 'Tokens that change in the dark scheme.',
    }),
    palette: z
        .record(Name, z.string().regex(/^[^{};<]*$/))
        .optional()
        .meta({
            description:
                'Raw colors, written as `--panneau-palette-<name>`: tokens and tones use them with `var(--panneau-palette-<name>)`.',
        }),
    tones: z.record(Name, ToneInputSchema).optional().meta({
        description: 'Tones added or redefined by the theme, applied by `panneau-tone-<name>`.',
    }),
    components: z
        .record(Name, z.looseObject({ variants: z.record(Name, ThemeTokensSchema).optional() }))
        .optional()
        .meta({
            description:
                'Named variants of components: tokens applied by `panneau-<component>-variant-<name>`.',
        }),
    densities: z
        .looseObject({
            compact: ThemeTokensSchema.optional(),
            comfortable: ThemeTokensSchema.optional(),
            touch: ThemeTokensSchema.optional(),
        })
        .optional()
        .meta({
            description:
                'Tokens of each density (`panneau-control-height`…), which change with the density of the root.',
        }),
    fonts: z.array(ThemeFontSchema).optional().meta({
        description: 'Font faces and font stylesheets, added to the page once.',
    }),
};

export const ThemeSchema = z
    .looseObject(themeShape)
    .meta({ description: 'A theme of `@panneau/ui`, as plain data (decision 0024).' });

export const DefinitionThemeSchema = z
    .looseObject({
        ...themeShape,
        tokens: themeShape.tokens.optional(),
        colorScheme: z.enum(['light', 'dark', 'auto']).optional(),
        density: z.enum(['compact', 'comfortable', 'touch', 'auto']).optional(),
        lockDensity: z.boolean().optional().meta({
            description:
                "Whether the density is the definition's only: `true` hides the user's choice of a density (decision 0104).",
        }),
        navigation: z.enum(['sidebar', 'dock']).optional().meta({
            description:
                'Where the app shows the `main` menu: `sidebar` (the default), a column on the left, or `dock`, a dock at the bottom of the window (decision 0076).',
        }),
        extends: z
            .union([z.string(), z.array(z.string())])
            .optional()
            .meta({
                description:
                    'Themes registered by plugins, by id, that this theme builds on, in order: its own values override theirs.',
            }),
    })
    .meta({ description: 'The theme of the admin: a theme, built on themes of plugins.' });

export type ThemeTokens = z.infer<typeof ThemeTokensSchema>;
export type ToneValues = z.infer<typeof ToneValuesSchema>;
export type ToneInput = z.infer<typeof ToneInputSchema>;
export type Theme = z.infer<typeof ThemeSchema>;
export type DefinitionTheme = z.infer<typeof DefinitionThemeSchema>;
export type ThemeFontFace = z.infer<typeof ThemeFontFaceSchema>;
export type ThemeFontStylesheet = z.infer<typeof ThemeFontStylesheetSchema>;
export type ThemeFont = z.infer<typeof ThemeFontSchema>;
