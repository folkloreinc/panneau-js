import { z } from 'zod';

import { PROTOCOL_VERSION } from '../version';
import { AuthSchema, DefinitionSchema } from './definition';

export const BootConfigSchema = z
    .looseObject({
        protocol: z.literal(PROTOCOL_VERSION),
        apiBaseUrl: z.string().min(1).meta({
            description:
                'URL of the API (`/panneau/api`), where the app fetches `{apiBaseUrl}/definition`. A path or an absolute URL.',
        }),
        basePath: z
            .string()
            .regex(/^\/([^/?#]+(\/[^/?#]+)*)?\/?$/, 'A path that starts with `/`.')
            .meta({
                description:
                    'Path of the app in the site (`/panneau`, or `/` on its own domain). Client routes are under it.',
            }),
        locale: z
            .string()
            .min(2)
            .meta({ description: 'BCP 47 locale of the UI, used before the definition loads.' }),
        // The type is written out so that declaration files reference the definition's schema.
        definition: DefinitionSchema.optional().meta({
            description:
                'The definition for the current user, inlined so the app skips the first `GET /definition`.',
        }) as z.ZodOptional<typeof DefinitionSchema>,
        auth: AuthSchema.optional().meta({
            description:
                'The `auth` of the definition, for the login page of the `panneau` auth mode, which shows before the definition can be loaded.',
        }),
        loginUrl: z.string().nullable().optional().meta({
            description:
                'Where to send unauthenticated users when the API answers `401` before the definition is loaded. Afterwards, `auth.loginUrl` of the definition is used.',
        }),
    })
    .meta({
        description:
            'What a server writes in the page so the app can start, in the element `#panneau-boot`.',
    });

export type BootConfig = z.infer<typeof BootConfigSchema>;
/** A boot config as a backend writes it, before defaults are applied. */
export type BootConfigInput = z.input<typeof BootConfigSchema>;
