import { z } from 'zod';

import { AbilitiesSchema, IdSchema, RouteReferenceSchema } from './common';
import { ContextOptionSchema, UserSchema } from './definition';

export const ItemSchema = z
    .looseObject({
        id: IdSchema,
        version: z.string().nullable().meta({
            description: 'Changes on every update. `null` when the backend has no versions.',
        }),
        abilities: AbilitiesSchema,
        type: z.string().min(1).optional().meta({
            description:
                "In a resource with `types`: the id of the item's type (decision 0077). Set when the item is created; updates ignore it.",
        }),
        siteUrl: z.string().min(1).nullable().optional().meta({
            description:
                'The absolute URL of the page of the item on the site, which the built-in action `visit` opens in a new tab, or `null` (or left out) for an item without a page (decision 0131). Read-only: clients never send it.',
        }),
    })
    .meta({
        description: 'An item of a resource. Its other properties are the values of its fields.',
    });

export const PaginationSchema = z.looseObject({
    page: z.number().int().positive(),
    perPage: z.number().int().positive(),
    total: z.number().int().nonnegative(),
    lastPage: z.number().int().positive(),
});

export const CursorPaginationSchema = z
    .looseObject({
        perPage: z.number().int().positive(),
        nextCursor: z.string().min(1).nullable().meta({
            description: 'The `cursor` of the next page, or `null` on the last page.',
        }),
        previousCursor: z.string().min(1).nullable().optional().meta({
            description:
                'The `cursor` of the previous page, or `null` when it is the first page, which has none (and on the first page). Without it, clients go back through the cursors they followed.',
        }),
        total: z.number().int().nonnegative().nullable().optional().meta({
            description: 'How many items match, when the backend counts them.',
        }),
    })
    .meta({
        description:
            'The meta of a page of a list whose `pagination` is `cursor`: no page numbers, and no total unless the backend has one.',
    });

export const ItemResponseSchema = z.looseObject({ data: ItemSchema });

export const ListResponseSchema = z.looseObject({
    data: z.array(ItemSchema),
    meta: z.union([PaginationSchema, CursorPaginationSchema]),
});

export const ProblemSchema = z
    .looseObject({
        type: z.string().meta({ description: 'A URI reference that identifies the problem type.' }),
        title: z.string(),
        status: z.number().int().min(400).max(599),
        detail: z.string().optional(),
        instance: z.string().optional(),
        errors: z
            .record(z.string(), z.array(z.string()))
            .optional()
            .meta({ description: '`422`: messages keyed by the dot path of the invalid value.' }),
        current: ItemSchema.optional().meta({
            description: '`412`: the current version of the item.',
        }),
        param: z.string().optional().meta({
            description:
                "`403` of type `urn:panneau:problem:context`: the param of the context whose value the user can't use.",
        }),
    })
    .meta({ description: 'An error, as RFC 9457 problem details (`application/problem+json`).' });

export const SelectionSchema = z.union([
    z.looseObject({ ids: z.array(IdSchema).min(1) }),
    z.looseObject({
        query: z.looseObject({
            filter: z.record(z.string(), z.unknown()).optional().meta({
                description:
                    'The `filter` of the list query, by filter id: a value, a list of values, or the bounds of a range (`{ "from": "2026-01-01", "to": "2026-01-31" }`).',
            }),
            q: z.string().optional(),
        }),
        except: z.array(IdSchema).optional(),
    }),
]);

export const RelatedItemsSchema = z.record(z.string(), z.array(IdSchema)).meta({
    description:
        'Items that go with the items of an action (decision 0137), by the id of their group in the dry run: `{ "events": ["12"] }`.',
});

export const ActionRequestSchema = z.looseObject({
    selection: SelectionSchema.optional().meta({
        description: 'Omitted for actions on the whole resource.',
    }),
    values: z.record(z.string(), z.unknown()).optional(),
    dryRun: z.boolean().optional().meta({
        description:
            'Answer what the action would do without running it: a `200` action result whose `summary` counts the items that would succeed and those that would be skipped. Only for actions with `dryRun: true`.',
    }),
    review: z.boolean().optional().meta({
        description:
            'Answer what the action will do with these values, without running it (decision 0145): a `200` action result with `review`, the rows it read. The values are validated as for a run. Only for actions with `review: true`, and not with `dryRun`.',
    }),
    related: RelatedItemsSchema.optional().meta({
        description:
            'For an action with `related` (decision 0137): the items that go with the selection to run it on too, by group, among those of its dry run. The backend leaves alone those that no longer go with the selection or that the user can not run it on.',
    }),
});

export const ActionItemResultSchema = z.looseObject({
    id: IdSchema,
    status: z.enum(['failed', 'skipped']),
    message: z.string().optional(),
    reason: z.string().optional().meta({
        description:
            '`skipped`: `forbidden`, `not_found`, `unchanged`, or `in_use` (something else uses the item, so it can’t be deleted).',
    }),
});

export const ActionRelatedGroupSchema = z.looseObject({
    id: z
        .string()
        .min(1)
        .meta({ description: 'The id of the group, the key of `related` in the request.' }),
    resource: z.string().min(1).meta({ description: 'The resource of its items.' }),
    label: z.string().meta({ description: 'What its items are, such as "Events".' }),
    items: z.array(z.looseObject({ id: IdSchema, title: z.string().optional() })).meta({
        description:
            'In a dry run, the items the action would also run on, which the user may run it on: none when the group holds more than `UNDO_LIMIT` (100). In a run, the items it also ran on.',
    }),
    total: z.number().int().nonnegative().meta({ description: 'How many items the group holds.' }),
    checked: z.boolean().optional().meta({
        description:
            'Dry run: the client offers the group checked. Unchecked by default: a group whose items exist only for the item declares it.',
    }),
    undoable: z.boolean().optional().meta({
        description:
            'Dry run: `false` when the undo of the action can not put the items of the group back (their resource has no trash).',
    }),
    results: z.array(ActionItemResultSchema).optional().meta({
        description:
            'Run: the chosen items of the group that the action did not run on, and why: `skipped` with `not_found` (no longer goes with the selection), `forbidden` or `in_use`, or `failed`. The client says so in its toast. Omitted without any.',
    }),
});

const ReviewCellSchema = z.union([z.string(), z.number(), z.boolean(), z.null()]);

export const ActionReviewSchema = z.looseObject({
    columns: z
        .array(
            z.looseObject({
                id: z.string().min(1),
                label: z.string(),
            }),
        )
        .meta({ description: 'The columns of the table, in order.' }),
    rows: z
        .array(
            z.looseObject({
                values: z.record(z.string(), ReviewCellSchema).meta({
                    description: 'The value of each column, by its id. A missing one is empty.',
                }),
                status: z.enum(['failed', 'skipped']).optional().meta({
                    description: 'A row that will not succeed. Without it, the row will succeed.',
                }),
                message: z
                    .string()
                    .optional()
                    .meta({ description: 'Why the row will fail or be skipped.' }),
            }),
        )
        .meta({ description: 'What the action read, one row per line, in order.' }),
    total: z.number().int().nonnegative().optional().meta({
        description:
            'How many rows the action read, when `rows` holds fewer: the client says that only the first ones are shown.',
    }),
    blocked: z.boolean().optional().meta({
        description:
            'The action will not run as reviewed, such as an import that a failed row stops: the client disables its button, and the `message` of the result says why.',
    }),
});

export const ActionResultSchema = z.looseObject({
    message: z.string().optional(),
    summary: z
        .looseObject({
            succeeded: z.number().int().nonnegative(),
            failed: z.number().int().nonnegative(),
            skipped: z.number().int().nonnegative(),
        })
        .optional(),
    results: z
        .array(ActionItemResultSchema)
        .optional()
        .meta({ description: 'The items that did not succeed.' }),
    refresh: z.enum(['none', 'items', 'list']).optional(),
    redirect: z.union([z.string(), RouteReferenceSchema]).nullable().optional(),
    download: z
        .looseObject({
            url: z.string(),
            filename: z.string().optional(),
            expiresAt: z.string().optional(),
        })
        .nullable()
        .optional(),
    review: ActionReviewSchema.optional().meta({
        description:
            'The answer to a review (`review` in the request, decision 0145): what the action will do, as rows in a table. `summary` counts its rows.',
    }),
    related: z.array(ActionRelatedGroupSchema).optional().meta({
        description:
            'For an action with `related` (decision 0137): in a dry run, the groups of items that go with the selection, which the client offers; in a run, the items it also ran on, and those it could not run on (`results`). A group without any is left out.',
    }),
    undo: z
        .looseObject({
            action: z.string().min(1).meta({
                description:
                    'An action of the same resource that undoes this run: `restore` after a `delete` with a trash, or the inverse a project declares (`unarchive`).',
            }),
            items: z.array(IdSchema).min(1).max(100).meta({
                description:
                    'The items the run changed, to run the undo on: not those it skipped or failed. At most `UNDO_LIMIT` (100): a larger run has no `undo`.',
            }),
            params: z
                .record(z.string(), z.unknown())
                .optional()
                .meta({ description: 'The `values` of the request that runs the undo.' }),
            related: RelatedItemsSchema.optional().meta({
                description:
                    'The items that went with the run to put back with the undo, by group: the `related` of the request that runs it (decision 0137).',
            }),
        })
        .optional()
        .meta({
            description:
                'How to undo the run, for an `undoable` action (decision 0063): the client runs it as any action, through the action endpoint, when the user presses "Undo" in the toast of the result. Without it, the run can not be undone.',
        }),
});

export const ActionRunSchema = z.looseObject({
    id: IdSchema,
    action: z.string(),
    resource: z.string(),
    status: z.enum(['queued', 'running', 'succeeded', 'partial', 'failed', 'cancelled']),
    progress: z.number().int().nonnegative(),
    total: z.number().int().nonnegative().nullable(),
    result: ActionResultSchema.optional().meta({ description: 'Set once the run has finished.' }),
    createdAt: z.string().optional(),
    finishedAt: z.string().nullable().optional(),
});

export const ActionRunResponseSchema = z.looseObject({ run: ActionRunSchema });

export const MediaTransformSchema = z
    .looseObject({
        crop: z
            .looseObject({
                x: z.number().int().nonnegative(),
                y: z.number().int().nonnegative(),
                width: z.number().int().positive(),
                height: z.number().int().positive(),
            })
            .optional()
            .meta({
                description:
                    'In whole pixels of the upright original image (after its EXIF orientation), from its top left corner.',
            }),
        rotate: z
            .union([z.literal(0), z.literal(90), z.literal(180), z.literal(270)])
            .optional()
            .meta({ description: 'Clockwise, in degrees.' }),
        flipX: z.boolean().optional().meta({ description: 'Mirrors left to right (horizontal).' }),
        flipY: z.boolean().optional().meta({ description: 'Mirrors top to bottom (vertical).' }),
        focalPoint: z
            .looseObject({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) })
            .optional()
            .meta({
                description:
                    'From 0 to 1, relative to the width and height of the upright original image, not of the crop: changing the crop does not move it. Renderers map it into the transformed image and clamp it to the crop.',
            }),
        base: z.enum(['media', 'original']).optional().meta({
            description:
                "What a transform for one use starts from: the original file by default, or the media's own transform (`media`). With `media`, the crop and the focal point are relative to the media's version instead of the original (decision 0031).",
        }),
        // Return types are written out so that declaration files keep the recursion.
        get baseTransform(): z.ZodOptional<typeof MediaTransformSchema> {
            return MediaTransformSchema.optional().meta({
                description:
                    'With `base: "media"`: the media\'s own transform this one was made on. When the media\'s transform is no longer the same, clients ask to check the crop, and renderers clamp it.',
            });
        },
    })
    .meta({
        description:
            "Non-destructive edits of an image, applied in this order: crop, then rotate, then flip. Renderers ignore the keys they don't know, which editor tools can add.",
    });

export const UploadReferenceSchema = z.looseObject({ upload: z.string().min(1) }).meta({
    description:
        'A file uploaded directly to storage, by the id of its upload: in a file value, such as the `file` of a media, or an action parameter.',
});

export const StoredFileSchema = z
    .looseObject({
        name: z.string().meta({ description: 'The name of the file, as the user knows it.' }),
        url: z.string().nullable().optional().meta({
            description: 'Where to download it. A private file gets a temporary URL.',
        }),
        mime: z.string().nullable().optional(),
        size: z.number().int().nonnegative().nullable().optional(),
        thumbnailUrl: z.string().nullable().optional().meta({
            description:
                'The URL of a preview image, such as the poster of a video or the first page of a PDF. Without one, clients show an image (its `url`, when browsers show its type) or the icon of its type.',
        }),
    })
    .meta({
        description:
            'A file stored by the backend: the value of a `file` field in items. Requests send it back to keep the file, `{ "upload" }` to replace it, or `null` to remove it.',
    });

export const UploadSchema = z
    .looseObject({
        id: z.string().min(1).meta({ description: 'The id of the upload: `upl_…`.' }),
        key: z.string().optional().meta({ description: 'The key of the object in storage.' }),
        name: z.string().optional(),
        mime: z.string().optional(),
        size: z.number().int().nonnegative().optional(),
    })
    .meta({
        description:
            'A file the browser uploaded to storage, before it becomes a media, an import or another value.',
    });

export const UploadResponseSchema = z.looseObject({ data: UploadSchema });

export const UploadSignRequestSchema = z
    .looseObject({
        method: z.enum(['GET', 'POST', 'PUT', 'DELETE']),
        key: z.string().min(1),
        uploadId: z.string().optional().meta({ description: 'The S3 multipart upload.' }),
        partNumber: z.number().int().positive().optional(),
        contentType: z.string().optional(),
        expiresIn: z.number().int().positive().optional(),
    })
    .meta({
        description: "A request of the browser's S3 client to sign (Uppy 6's `signRequest`).",
    });

export const UploadSignResponseSchema = z
    .looseObject({
        url: z.string(),
        key: z
            .string()
            .optional()
            .meta({ description: 'The key the backend chose, for the first request of a file.' }),
        headers: z.record(z.string(), z.string()).optional().meta({
            description: 'Headers the URL was signed with, which the browser sends.',
        }),
        upload: z
            .string()
            .optional()
            .meta({ description: 'The upload the first request of a file created: `upl_…`.' }),
    })
    .meta({ description: 'A presigned request.' });

export const MediaInfoSchema = z
    .looseObject({
        type: z.string().meta({
            description:
                '`image`, `video`, `audio`, `document`, `font`, or another type the backend knows.',
        }),
        mime: z.string().nullable().optional(),
        size: z.number().int().nonnegative().nullable().optional(),
        url: z.string().nullable().optional().meta({
            description:
                'The main file to show or play: a rendition, or the original until it exists.',
        }),
        thumbnailUrl: z.string().nullable().optional(),
        variants: z
            .record(
                z.string(),
                z.looseObject({
                    url: z.string(),
                    width: z.number().optional(),
                    height: z.number().optional(),
                }),
            )
            .optional()
            .meta({ description: 'Named renditions: sizes of an image, qualities of a video.' }),
        width: z.number().nullable().optional(),
        height: z.number().nullable().optional(),
        duration: z.number().nullable().optional().meta({ description: 'In seconds.' }),
        status: z.enum(['pending', 'processing', 'ready', 'failed']).optional().meta({
            description:
                'Where the processing of the file is: `pending` and `processing` until its renditions are made, then `ready` or `failed`. Without it, the media is ready.',
        }),
        error: z
            .looseObject({
                code: z.string().meta({
                    description:
                        'The code of the step that failed, such as a transcoder task code (`timeout`, `input_unreadable`).',
                }),
                message: z.string().optional().meta({ description: 'Why it failed, for people.' }),
            })
            .nullable()
            .optional()
            .meta({
                description:
                    "Why the processing failed, when `status` is `failed`, so that editors see it without the backend's monitoring.",
            }),
        metadata: z.record(z.string(), z.unknown()).optional(),
        transform: MediaTransformSchema.nullable().optional().meta({
            description:
                "The media's own transform, from its library, which clients need to draw a transform for one use made over it (decision 0031).",
        }),
    })
    .meta({
        description:
            'What the backend computed about the file of a media item: the `media` of the items of a `media` resource, and of the values of `media` fields. Read-only: the editable properties of a media are the fields of its resource.',
    });

export const MediaItemSchema = ItemSchema.extend({
    media: MediaInfoSchema,
}).meta({
    description:
        'An item of a resource of kind `media`: the values of its fields (`file`, the original, and those of the project), and the `media` the backend computed.',
});

export const MediaReferenceSchema = z
    .looseObject({
        id: IdSchema,
        resource: z.string().optional().meta({
            description:
                'The library of the media. Required for a field that allows several libraries, since ids are unique only within their resource (decision 0027).',
        }),
        label: z.string().optional().meta({ description: 'The `itemTitle` of the media.' }),
        media: MediaInfoSchema.optional(),
        transform: MediaTransformSchema.nullable().optional().meta({
            description:
                'The edits of the image for this use only: from the original file, or over the media\'s own transform with `base: "media"`.',
        }),
    })
    .meta({
        description:
            'The value of a `media` or `image` field in items: the media, with what lists and fields show, and its edits for this use. Requests send the id, or `{ id, resource, transform }`: `resource` is required when the field allows several libraries.',
    });

export const FieldCheckRequestSchema = z
    .looseObject({
        value: z.string().meta({ description: 'The value to check, as it is typed.' }),
        locale: z
            .string()
            .optional()
            .meta({ description: 'The locale of the value, for a localized field.' }),
        id: IdSchema.nullable()
            .optional()
            .meta({ description: 'The item being edited, or null when creating one.' }),
        values: z.record(z.string(), z.unknown()).optional().meta({
            description:
                "The form's current values, as they would be sent to save, for what the check depends on (a page's parent).",
        }),
    })
    .meta({ description: 'A value of a field with `check`, to check with the backend.' });

export const FieldCheckResponseSchema = z
    .looseObject({
        available: z.boolean().meta({
            description:
                'Whether no other item of the resource, in its scope and the same locale, has the value.',
        }),
        suggestion: z.string().nullable().optional().meta({
            description: 'An available value close to the one checked, when it is taken.',
        }),
        prefix: z.string().nullable().optional().meta({
            description: 'What the field shows in front of the value: the start of its URL.',
        }),
        url: z
            .string()
            .nullable()
            .optional()
            .meta({ description: 'The URL the value gives the item, which the field links to.' }),
        disabled: z.boolean().optional().meta({
            description:
                "The field doesn't apply to this item (the home page has no slug): the field is read-only.",
        }),
    })
    .meta({
        description:
            'What the backend says about a value: not authoritative, since saving still validates it.',
    });

export const SessionSchema = z.looseObject({ user: UserSchema });

export const TwoFactorChallengeSchema = z.looseObject({ twoFactor: z.literal(true) }).meta({
    description:
        'The answer of `POST /auth/login` when a second factor is needed: the login waits for `POST /auth/two-factor/challenge`.',
});

export const TwoFactorStatusSchema = z
    .looseObject({
        status: z.enum(['disabled', 'pending', 'enabled']).meta({
            description: '`pending`: set up, not confirmed with a code yet.',
        }),
        required: z.boolean().meta({
            description: "The backend requires it for this user: it can't be turned off.",
        }),
    })
    .meta({ description: 'The two-factor authentication of the current user.' });

export const TwoFactorSetupSchema = z
    .looseObject({
        secret: z.string().meta({ description: 'The secret, to type in an authenticator app.' }),
        otpauthUrl: z.string().meta({ description: 'The `otpauth://totp/…` URL of the secret.' }),
        qrCode: z.string().optional().meta({
            description:
                'An SVG document of the QR code of `otpauthUrl`. Clients show it as an image, never as markup.',
        }),
    })
    .meta({ description: 'A two-factor authentication to confirm with a code.' });

export const WebAuthnOptionsSchema = z
    .looseObject({
        options: z.record(z.string(), z.unknown()).meta({
            description:
                'The options of `navigator.credentials.get()` or `create()`, in the JSON form of the WebAuthn spec.',
        }),
    })
    .meta({ description: 'The options of a WebAuthn ceremony.' });

export const PasskeySchema = z
    .looseObject({
        id: IdSchema,
        name: z.string(),
        authenticator: z.string().nullable().optional().meta({
            description: 'What keeps it, when the backend knows: "iCloud Keychain", "1Password"…',
        }),
        createdAt: z.string().meta({ description: 'ISO 8601.' }),
        lastUsedAt: z
            .string()
            .nullable()
            .meta({ description: 'ISO 8601, or null before its first login.' }),
    })
    .meta({ description: 'A passkey of the current user.' });

export const ConnectionSchema = z
    .looseObject({
        id: z.string().min(1).meta({
            description:
                'Opaque: clients send it back to revoke the connection, and never parse it.',
        }),
        type: z.enum(['token', 'client']).meta({
            description:
                '`token`: a personal token of the user. `client`: an OAuth client the user authorized, which stands for all its tokens.',
        }),
        name: z.string(),
        write: z.boolean().meta({
            description: 'Whether its agents can use the tools that write.',
        }),
        createdAt: z.string().meta({ description: 'ISO 8601.' }),
        lastUsedAt: z.string().nullable().meta({
            description:
                "ISO 8601, or null when it wasn't used yet or the backend doesn't record it.",
        }),
        expiresAt: z.string().nullable().meta({ description: 'ISO 8601, or null for never.' }),
    })
    .meta({
        description:
            'A connection of the current user to the MCP server (decision 0113): a personal token, or an OAuth client they authorized.',
    });

export const ConnectionsResponseSchema = z
    .looseObject({ data: z.array(ConnectionSchema) })
    .meta({ description: 'The connections of the current user, the newest first.' });

export const ConnectionTokenRequestSchema = z
    .looseObject({
        name: z.string().min(1).meta({ description: 'What the user calls the token.' }),
        write: z.boolean().optional().meta({
            description: 'Whether its agents can use the tools that write. Defaults to false.',
        }),
    })
    .meta({ description: 'A new personal token of the current user.' });

export const ConnectionTokenResponseSchema = z
    .looseObject({
        token: z.string().min(1).meta({
            description: 'The token, in plain text: answered once, never again.',
        }),
        connection: ConnectionSchema,
    })
    .meta({ description: 'A new personal token, and its connection.' });

export const RecoveryCodesSchema = z.looseObject({ recoveryCodes: z.array(z.string()) }).meta({
    description: 'Codes that each log in once in place of a code of the authenticator app.',
});

export const ContextOptionsResponseSchema = z
    .looseObject({ data: z.array(ContextOptionSchema) })
    .meta({ description: 'The first choices of a param of the context that match `q`.' });

export const SearchResponseSchema = z
    .looseObject({
        data: z.array(
            z.looseObject({
                resource: z.string().meta({ description: 'The id of the resource.' }),
                items: z.array(ItemSchema),
                total: z.number().int().nonnegative().optional().meta({
                    description:
                        'How many items of the resource match, when the backend counts them: the list of the resource, searched, shows them all.',
                }),
            }),
        ),
    })
    .meta({
        description:
            'The results of the global search: the resources with results, in the order of the definition.',
    });

export const PreviewResponseSchema = z.looseObject({
    url: z.string(),
    expiresAt: z.string().optional(),
});

export const EmbedValueSchema = z
    .looseObject({
        url: z.string().meta({ description: 'The URL of the video, sound or post.' }),
        type: z.enum(['video', 'audio', 'photo', 'rich', 'link']).optional(),
        title: z.string().optional(),
        provider: z.string().optional().meta({ description: 'The name of the provider.' }),
        thumbnailUrl: z.string().optional(),
        html: z
            .string()
            .optional()
            .meta({ description: 'The HTML that embeds it, from the oEmbed of its provider.' }),
        width: z.number().optional(),
        height: z.number().optional(),
        duration: z.number().nonnegative().optional().meta({
            description:
                'How long the video or the sound lasts, in seconds, when its provider says (Vimeo’s oEmbed does).',
        }),
    })
    .meta({
        description:
            'The value of an `embed` field: its URL, and what the backend got from its oEmbed.',
    });

export const EmbedResponseSchema = z.looseObject({ data: EmbedValueSchema });

export const DashboardPageResponseSchema = z
    .looseObject({
        title: z.string().nullable().optional().meta({
            description:
                'The title of the page for these params, translated: `Stats: My article`. The `label` of the page without it.',
        }),
    })
    .meta({
        description:
            'A dashboard page with `params` for their values (decision 0120): the backend found what they name and lets the user view it.',
    });

export const LocationValueSchema = z
    .looseObject({
        lat: z.number().min(-90).max(90),
        lng: z.number().min(-180).max(180),
        address: z.string().optional(),
    })
    .meta({ description: 'The value of a `location` field: a point, and its address.' });

export const AddressValueSchema = z
    .looseObject({
        street: z.string().optional().meta({ description: 'The number and the street.' }),
        unit: z.string().optional().meta({ description: 'An apartment, a suite or a floor.' }),
        city: z.string().optional(),
        region: z.string().optional().meta({
            description:
                'A value of the `region` type for the country: the code of the region without its country (`QC`) for the countries Panneau knows the regions of, the text as typed for the others.',
        }),
        postalCode: z.string().optional().meta({
            description: 'Normalized for its country: `H2X 1Y4`, `12345-6789`.',
        }),
        country: z
            .string()
            .regex(/^[A-Z]{2}$/)
            .optional()
            .meta({ description: 'An ISO 3166-1 alpha-2 code: `CA`.' }),
        point: z
            .looseObject({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) })
            .optional()
            .meta({ description: 'The place of the address on a map, with `settings.point`.' }),
    })
    .meta({
        description:
            'The value of an `address` field (decision 0054): the parts of a postal address, the empty ones left out.',
    });

export const LinkValueSchema = z
    .looseObject({
        type: z.string().min(1).meta({
            description:
                'The type of the link: `url`, `page`, `email`, `tel`, `file`, or a type of the site.',
        }),
        url: z.string().optional().meta({
            description:
                'The `href` of the link: `https://…`, `mailto:…`, `tel:+…`, or the text of a type of the site. For `page` and `file` links, the URL the backend resolved, in items only.',
        }),
        page: z
            .union([
                z.string(),
                z.looseObject({
                    id: z.string(),
                    resource: z.string().optional(),
                    label: z.string().optional(),
                }),
            ])
            .optional()
            .meta({
                description:
                    '`page` links: the item, `{ "id", "resource", "label" }` in items, its id or `{ "id", "resource" }` in requests.',
            }),
        file: z
            .union([z.string(), z.looseObject({ id: z.string() })])
            .optional()
            .meta({ description: '`file` links: the media, as a `media` value.' }),
        label: z
            .union([z.string(), z.record(z.string(), z.string().nullable())])
            .nullable()
            .optional()
            .meta({
                description:
                    'The words of the link, per locale; a string in a `localized` link field.',
            }),
        newTab: z.boolean().optional().meta({ description: 'The link opens in a new tab.' }),
    })
    .meta({ description: 'The value of a `link` field (decision 0055).' });

export const DateRangeValueSchema = z
    .looseObject({
        start: z.string().nullable().meta({
            description:
                'The first day (`2026-11-04`) or the start (`2026-11-04T23:30:00Z`), or `null` when the range is open at its start.',
        }),
        end: z.string().nullable().meta({
            description:
                'The last day, included, or the end, or `null` when the range is open at its end. On or after the start.',
        }),
        allDay: z
            .boolean()
            .optional()
            .meta({ description: 'The range takes whole days: its bounds are days.' }),
        timeZone: z.string().optional().meta({
            description:
                'The IANA time zone the date-times are shown and typed in (`America/Toronto`), when the field lets the user choose it.',
        }),
    })
    .meta({
        description:
            'The value of a `daterange` field: a start and an end, days or date-times (decision 0053).',
    });

export const MoneyValueSchema = z
    .looseObject({
        amount: z.number().int().meta({
            description:
                'The amount in the minor unit of the currency, its ISO 4217 exponent: `1250` is 12.50 CAD, `1250` is 1,250 JPY.',
        }),
        currency: z
            .string()
            .regex(/^[A-Z]{3}$/)
            .meta({ description: 'An ISO 4217 currency code, in capitals: `CAD`.' }),
    })
    .meta({
        description: 'The value of a `money` field: an amount and its currency (decision 0053).',
    });

export type Item = z.infer<typeof ItemSchema>;
export type Pagination = z.infer<typeof PaginationSchema>;
export type ItemResponse = z.infer<typeof ItemResponseSchema>;
export type CursorPagination = z.infer<typeof CursorPaginationSchema>;
export type ListResponse = z.infer<typeof ListResponseSchema>;
export type ContextOptionsResponse = z.infer<typeof ContextOptionsResponseSchema>;
export type Problem = z.infer<typeof ProblemSchema>;
export type Selection = z.infer<typeof SelectionSchema>;
export type ActionRequest = z.infer<typeof ActionRequestSchema>;
export type ActionItemResult = z.infer<typeof ActionItemResultSchema>;
export type ActionRelatedGroup = z.infer<typeof ActionRelatedGroupSchema>;
export type RelatedItems = z.infer<typeof RelatedItemsSchema>;
export type ActionResult = z.infer<typeof ActionResultSchema>;
export type ActionReview = z.infer<typeof ActionReviewSchema>;
export type ActionRun = z.infer<typeof ActionRunSchema>;
export type ActionRunResponse = z.infer<typeof ActionRunResponseSchema>;
export type MediaTransform = z.infer<typeof MediaTransformSchema>;
export type UploadReference = z.infer<typeof UploadReferenceSchema>;
export type StoredFile = z.infer<typeof StoredFileSchema>;
export type Upload = z.infer<typeof UploadSchema>;
export type UploadResponse = z.infer<typeof UploadResponseSchema>;
export type UploadSignRequest = z.infer<typeof UploadSignRequestSchema>;
export type UploadSignResponse = z.infer<typeof UploadSignResponseSchema>;
export type FieldCheckRequest = z.infer<typeof FieldCheckRequestSchema>;
export type FieldCheckResponse = z.infer<typeof FieldCheckResponseSchema>;
export type MediaInfo = z.infer<typeof MediaInfoSchema>;
export type MediaItem = z.infer<typeof MediaItemSchema>;
export type MediaReference = z.infer<typeof MediaReferenceSchema>;
export type Session = z.infer<typeof SessionSchema>;
export type TwoFactorChallenge = z.infer<typeof TwoFactorChallengeSchema>;
export type TwoFactorStatus = z.infer<typeof TwoFactorStatusSchema>;
export type TwoFactorSetup = z.infer<typeof TwoFactorSetupSchema>;
export type RecoveryCodes = z.infer<typeof RecoveryCodesSchema>;
export type WebAuthnOptions = z.infer<typeof WebAuthnOptionsSchema>;
export type Passkey = z.infer<typeof PasskeySchema>;
export type Connection = z.infer<typeof ConnectionSchema>;
export type ConnectionsResponse = z.infer<typeof ConnectionsResponseSchema>;
export type ConnectionTokenRequest = z.infer<typeof ConnectionTokenRequestSchema>;
export type ConnectionTokenResponse = z.infer<typeof ConnectionTokenResponseSchema>;
export type SearchResponse = z.infer<typeof SearchResponseSchema>;
export type PreviewResponse = z.infer<typeof PreviewResponseSchema>;
export type EmbedValue = z.infer<typeof EmbedValueSchema>;
export type EmbedResponse = z.infer<typeof EmbedResponseSchema>;
export type DashboardPageResponse = z.infer<typeof DashboardPageResponseSchema>;
export type LocationValue = z.infer<typeof LocationValueSchema>;
export type AddressValue = z.infer<typeof AddressValueSchema>;
export type LinkValue = z.infer<typeof LinkValueSchema>;
export type DateRangeValue = z.infer<typeof DateRangeValueSchema>;
export type MoneyValue = z.infer<typeof MoneyValueSchema>;
