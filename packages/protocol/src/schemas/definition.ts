import { z } from 'zod';

import { RESERVED_ROUTE_SEGMENTS } from '../constants';
import { PROTOCOL_VERSION } from '../version';
import { AbilitiesSchema, IdSchema } from './common';
import { BlockTypeSchema } from './field';
import { FlowSchema } from './flow';
import { ResourceSchema } from './resource';
import { DefinitionThemeSchema } from './theme';
import { OverviewPeriodSchema, WidgetSchema } from './widget';

export const UserSchema = z.looseObject({
    id: IdSchema,
    name: z.string(),
    email: z.string().optional(),
    avatarUrl: z.string().optional(),
    abilities: AbilitiesSchema.optional(),
    resource: z.string().nullable().optional().meta({
        description:
            'The resource of users: its item with this `id` is the profile of the user. Without it, clients look for a resource `users`. `null` when the user has no item they can edit in a resource: clients show no link to a profile.',
    }),
});

export const AuthProviderSchema = z.looseObject({
    id: z.string().min(1),
    label: z.string(),
    url: z.string().optional().meta({
        description:
            'Where the login with this provider starts, with a full navigation. The app adds `next`, the path to come back to.',
    }),
    icon: z.string().optional(),
});

export const AuthTokenSchema = z.looseObject({
    label: z.string().optional().meta({ description: 'Label of the field. Defaults to "Token".' }),
    help: z.string().optional().meta({ description: 'Help under the field: where to find it.' }),
});

export const AuthSchema = z.looseObject({
    mode: z.enum(['panneau', 'external']).meta({
        description: "`panneau`: Panneau's own login pages. `external`: the site handles login.",
    }),
    loginUrl: z
        .string()
        .nullable()
        .optional()
        .meta({ description: '`external`: where unauthenticated users are sent.' }),
    logoutUrl: z.string().nullable().optional().meta({
        description:
            "`external`: where the browser goes to log out, the site's own logout. Without it, the app offers no logout.",
    }),
    password: z.boolean().optional().meta({
        description:
            '`panneau`: a login with an email and a password. Defaults to true without `token`.',
    }),
    token: AuthTokenSchema.optional().meta({
        description:
            '`panneau`: a login with a single secret, such as an access token, sent as `token` to `POST /auth/login`.',
    }),
    providers: z.array(AuthProviderSchema).optional(),
    account: z.boolean().optional().meta({
        description:
            '`panneau`: the account page of the user, on `/account`: their name and email, their password, their two-factor authentication.',
    }),
    passwordReset: z.boolean().optional().meta({
        description:
            '`panneau`: a "Forgot your password?" link on the login page, through `POST /auth/password/forgot` and `POST /auth/password/reset`.',
    }),
    invitations: z.boolean().optional().meta({
        description:
            '`panneau`: invited users choose their password on the page of the app at `{basePath}/auth/invitation?token=…&email=…`, which the link of their invitation opens, through `POST /auth/invitation`. Accepting the invitation logs them in.',
    }),
    twoFactor: z.boolean().optional().meta({
        description:
            '`panneau`: two-factor authentication, which users set up through `/account/two-factor`, and which a password login asks for with a `202`.',
    }),
    passkeys: z.boolean().optional().meta({
        description:
            '`panneau`: logins with a passkey (WebAuthn), which users add on the account page.',
    }),
    emailVerification: z.boolean().optional().meta({
        description:
            "`panneau`: the backend refuses users whose email address isn't verified with a `403` problem of type `urn:panneau:problem:email-unverified`, and verifies it through `POST /auth/email/verification` and `POST /auth/email/verify`.",
    }),
});

export const InterfaceLocaleSchema = z
    .looseObject({
        locale: z.string().min(2).meta({ description: 'BCP 47 locale of the interface.' }),
        label: z.string().meta({
            description: 'The name of the language in that language, such as "Français".',
        }),
        url: z.string().min(1).meta({
            description:
                'Where the browser goes to switch to this locale, with a full navigation. The app adds `next`, the path and query to come back to (decision 0083).',
        }),
    })
    .meta({ description: 'A language the user can switch the interface to.' });

export const MenuItemSchema = z
    .looseObject({
        type: z.string().min(1).meta({
            description:
                'Built-in: `resources`, `resource`, `page`, `flow`, `link`, `separator`, `group`.',
        }),
        label: z.string().optional(),
        icon: z.string().optional(),
        resource: z.string().optional(),
        page: z.string().optional(),
        flow: z.string().optional().meta({
            description:
                '`flow`: the id of a flow of the definition, which the entry starts, or whose open run it continues (decision 0132).',
        }),
        url: z.string().optional(),
        external: z.boolean().optional(),
        collapsible: z.boolean().optional().meta({
            description:
                '`group` with a `label`: the user shows or hides its links, and the browser remembers it (decision 0079).',
        }),
        collapsed: z.boolean().optional().meta({
            description:
                '`group`: collapsible, and closed until the user opens it, unless it holds the current page.',
        }),
        emphasis: z.boolean().optional().meta({
            description: '`resource`, `page` or `link`: its label is bold, for the main entries.',
        }),
        // The return type is written out so that declaration files keep the recursion.
        get children(): z.ZodOptional<z.ZodArray<typeof MenuItemSchema>> {
            return z.array(MenuItemSchema).optional();
        },
    })
    .meta({ description: 'An entry of a menu.' });

export const PageSchema = z.looseObject({
    component: z
        .string()
        .min(1)
        .meta({ description: 'A page provided by a plugin, or a built-in page.' }),
    path: z.string().optional().meta({ description: 'Path of a custom page.' }),
    label: z.string().optional(),
    parent: z
        .union([z.string().min(1), z.looseObject({ resource: z.string().min(1) })])
        .optional()
        .meta({
            description:
                'What the page belongs to (decision 0093): another page of `pages`, or the list of a resource (`{ "resource": "jobs" }`). The app shows it above the title of the page, and keeps it current in the menus when the page is not in them. Not `home`, nor a page with `params`.',
        }),
    props: z.record(z.string(), z.unknown()).optional(),
    params: z
        .array(z.string().regex(/^[A-Za-z_][A-Za-z0-9_]*$/))
        .optional()
        .meta({
            description:
                'Names of the path segments after the page: `["id"]` makes `{basePath}/pages/{page}/{id}`. The component gets them as `params`, and route references (`{ "route": "<page>", "params": { "id": … } }`) can link to the page. A page with `params` is not in menus.',
        }),
    abilities: AbilitiesSchema.optional().meta({
        description:
            'What the current user can do with the page (decision 0046). `view: false` leaves it out of menus, and its route shows a forbidden state; `pages.home` falls back to the built-in home. Without it, the page is allowed.',
    }),
    widgets: z.array(WidgetSchema).optional().meta({
        description:
            'A page whose component is the built-in `dashboard`: its widgets for the user, in order (decision 0084), fed by `GET /dashboard/widgets/{widget}?page={page}`. On `pages.home`, they replace `dashboard.widgets`.',
    }),
    period: OverviewPeriodSchema.optional().meta({
        description:
            'A page whose component is the built-in `dashboard`: one period for its widgets (decision 0084). On `pages.home`, it replaces `dashboard.period`.',
    }),
});

export const ContextOptionSchema = z
    .looseObject({
        value: z.string().min(1),
        label: z.string(),
        description: z.string().optional(),
    })
    .meta({ description: 'A choice of a param of the context.' });

export const ContextParamSchema = z
    .looseObject({
        name: z
            .string()
            .regex(
                new RegExp(`^(?!(?:${RESERVED_ROUTE_SEGMENTS.join('|')})$)[A-Za-z_][A-Za-z0-9_]*$`),
            )
            .meta({
                description:
                    'The name of the param, in the `Panneau-Context` header and in the client routes (`{basePath}/{name}/{value}/…`): an identifier, not a reserved first segment of the routes.',
            }),
        label: z.string(),
        required: z.boolean().optional().meta({
            description:
                'Whether the app needs a value: without one, it shows a page to pick it in place of the page of the route.',
        }),
        fixed: z.boolean().optional().meta({
            description:
                'The backend sets the value from the request, such as its domain: the app shows it without a picker, and leaves it out of the path and of the `Panneau-Context` header. Another value in the header is a `403` context problem. A fixed param has a `value`.',
        }),
        allLabel: z.string().optional().meta({
            description: 'An optional param: the label of no value, such as "All clients".',
        }),
        options: z.array(ContextOptionSchema).optional().meta({
            description:
                'The choices, inline. Without them, the client searches them with `GET /context/{name}/options`.',
        }),
        value: z.string().min(1).nullable().optional().meta({
            description:
                'The value the definition was built for: the one the client sent, checked, or the one the backend chose for a required param.',
        }),
        valueLabel: z
            .string()
            .nullable()
            .optional()
            .meta({ description: 'The label of `value`, for the picker.' }),
    })
    .meta({ description: 'A param of the current context (decision 0045).' });

export const DefinitionContextSchema = z
    .looseObject({
        params: z.array(ContextParamSchema).min(1).meta({
            description:
                'In order: each param depends on the params before it. The params are the same whatever the values.',
        }),
    })
    .meta({
        description:
            'The current context the user picks in the app, sent with every request in the `Panneau-Context` header (decision 0045).',
    });

export const UploadsSchema = z.looseObject({
    mode: z.enum(['multipart', 'tus', 'presigned']).meta({
        description:
            '`multipart`: files go through `POST /media` and the requests that take them. `presigned`: the browser also sends files to storage itself, with URLs that `POST /uploads/sign` signs, then `POST /uploads/{upload}/complete` gives an upload that values reference.',
    }),
    endpoint: z.string().optional().meta({
        description:
            '`presigned`: the base URL of the upload routes, when they are not `{api.baseUrl}/uploads`.',
    }),
    maxSize: z.number().int().positive().optional(),
});

export const AgentsSchema = z
    .looseObject({
        mcp: z
            .looseObject({
                url: z.string().min(1).meta({
                    description:
                        'The URL of the MCP server (Streamable HTTP), which outside clients connect to.',
                }),
                tokens: z.boolean().optional().meta({
                    description:
                        "Whether the user can make a personal token on the account page (`POST /account/connections/tokens`). Without it, clients assume they can't (decision 0113).",
                }),
                oauth: z.boolean().optional().meta({
                    description:
                        "Whether the server accepts OAuth: a client registers itself and the user authorizes it in the browser, without pasting a token. The account page then explains how to add the server to the clients that only take OAuth. Without it, clients assume it doesn't (decision 0135).",
                }),
                helpUrl: z.string().min(1).optional().meta({
                    description:
                        "URL of the site's own instructions to connect an agent, a path or an absolute URL: the account page links to it instead of its own instructions (decision 0135).",
                }),
            })
            .optional()
            .meta({
                description:
                    'The MCP server of the Panneau: the account page lists the connections of the user (`/account/connections`).',
            }),
        assistant: z
            .boolean()
            .optional()
            .meta({ description: 'The assistant inside Panneau is offered to the user.' }),
    })
    .meta({ description: 'What agents can use in the Panneau (decision 0090).' });

export const DefinitionSchema = z
    .looseObject({
        protocol: z.literal(PROTOCOL_VERSION),
        name: z.string(),
        logo: z.string().optional().meta({
            description:
                "URL of the image of the site's logo, a path or an absolute URL: the shell draws it in the square of the logo, on the accent color, instead of the first letter of `name`. A square image, such as an SVG, fits best.",
        }),
        locale: z
            .string()
            .min(2)
            .meta({ description: 'BCP 47 locale of the labels and messages.' }),
        locales: z
            .array(z.string().min(2))
            .min(1)
            .meta({ description: 'Locales of localized content fields.' }),
        interfaceLocales: z.array(InterfaceLocaleSchema).optional().meta({
            description:
                'The languages of the interface, `locale` among them: with two or more, the shell has a switcher (decision 0083). Not the locales of the content, which are `locales`.',
        }),
        api: z.looseObject({ baseUrl: z.string() }),
        resources: z.array(ResourceSchema),
        flows: z.array(FlowSchema).optional().meta({
            description:
                'Guided flows (decision 0132): tasks in several steps, which belong to no resource. Started from a `flow` widget, a `flow` menu entry, the "Flows" group of the palette, the `createFlows` of a resource, a `flow` action, or their route.',
        }),
        blockTypeSets: z.record(z.string().min(1), z.array(BlockTypeSchema)).optional().meta({
            description:
                'Lists of block types shared by `repeater` fields, by key (decision 0094): a repeater names one with `typeSet` rather than repeating its `types`, such as the blocks of every type of page. Their block types can hold repeaters that name other sets, never their own.',
        }),
        pages: z.record(z.string(), PageSchema).optional(),
        menus: z.record(z.string(), z.array(MenuItemSchema)).optional(),
        routes: z.record(z.string(), z.string()).optional().meta({
            description: 'Named paths of the frontend, for `link` actions and redirects.',
        }),
        auth: AuthSchema.optional(),
        dashboard: z
            .looseObject({
                widgets: z.array(WidgetSchema),
                period: OverviewPeriodSchema.optional(),
            })
            .optional()
            .meta({
                description:
                    'The widgets of the home page for the user, in order, when `pages.home` is the `dashboard` (decision 0064): the shorthand of `pages.home.widgets`, which wins when set.',
            }),
        search: z.looseObject({ enabled: z.boolean() }).optional(),
        uploads: UploadsSchema.optional(),
        context: DefinitionContextSchema.optional(),
        theme: DefinitionThemeSchema.optional(),
        user: UserSchema.nullable().optional(),
        agents: AgentsSchema.optional().meta({
            description:
                'What agents can use (decisions 0090 and 0106). Without it, the Panneau has none.',
        }),
    })
    .superRefine((definition, context) => {
        const ids = new Set<string>();
        definition.resources.forEach((resource, index) => {
            if (ids.has(resource.id)) {
                context.addIssue({
                    code: 'custom',
                    message: `Duplicate resource id \`${resource.id}\`.`,
                    path: ['resources', index, 'id'],
                });
            }
            ids.add(resource.id);
        });
        const flowIds = new Set<string>();
        (definition.flows ?? []).forEach((flow, index) => {
            if (flowIds.has(flow.id)) {
                context.addIssue({
                    code: 'custom',
                    message: `Duplicate flow id \`${flow.id}\`.`,
                    path: ['flows', index, 'id'],
                });
            }
            flowIds.add(flow.id);
        });
        const names = new Set<string>();
        definition.context?.params.forEach((param, index) => {
            if (names.has(param.name)) {
                context.addIssue({
                    code: 'custom',
                    message: `Duplicate context param \`${param.name}\`.`,
                    path: ['context', 'params', index, 'name'],
                });
            }
            names.add(param.name);
            if (param.fixed === true && (param.value ?? null) === null) {
                context.addIssue({
                    code: 'custom',
                    message: `The context param \`${param.name}\` is fixed without a value.`,
                    path: ['context', 'params', index, 'value'],
                });
            }
        });
    })
    .meta({ description: 'Everything a frontend needs to render the admin for the current user.' });

export type User = z.infer<typeof UserSchema>;
export type AuthProvider = z.infer<typeof AuthProviderSchema>;
export type AuthToken = z.infer<typeof AuthTokenSchema>;
export type Auth = z.infer<typeof AuthSchema>;
export type InterfaceLocale = z.infer<typeof InterfaceLocaleSchema>;
export type MenuItem = z.infer<typeof MenuItemSchema>;
export type Page = z.infer<typeof PageSchema>;
export type ContextOption = z.infer<typeof ContextOptionSchema>;
export type ContextParam = z.infer<typeof ContextParamSchema>;
export type DefinitionContext = z.infer<typeof DefinitionContextSchema>;
export type Agents = z.infer<typeof AgentsSchema>;
export type Uploads = z.infer<typeof UploadsSchema>;
export type Definition = z.infer<typeof DefinitionSchema>;
/** A definition as a backend writes it, before defaults are applied. */
export type DefinitionInput = z.input<typeof DefinitionSchema>;
