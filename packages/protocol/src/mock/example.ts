import type { DefinitionInput } from '../schemas';

/**
 * A small but complete definition: pages with localized titles, a status, a publication date shown
 * for published pages, an author, an attachment and typed blocks, in tabs and a sidebar, plus
 * authors with a photo, a media library, and a flow that creates an author then their first page.
 * For tests and stories, with `createMockBackend()`.
 */
export function createExampleDefinition(): DefinitionInput {
    return {
        protocol: 1,
        name: 'Test site',
        locale: 'fr',
        locales: ['fr', 'en'],
        api: { baseUrl: '/panneau/api' },
        resources: [
            {
                id: 'pages',
                label: { singular: 'page', plural: 'pages' },
                itemTitle: 'title',
                fields: [
                    {
                        name: 'title',
                        type: 'text',
                        label: 'Titre',
                        localized: true,
                        rules: [{ rule: 'required' }, { rule: 'max', value: 120 }],
                    },
                    {
                        name: 'status',
                        type: 'select',
                        options: [
                            { value: 'draft', label: 'Brouillon' },
                            { value: 'published', label: 'Publiée' },
                        ],
                        rules: [
                            { rule: 'required' },
                            { rule: 'in', value: ['draft', 'published'] },
                        ],
                    },
                    {
                        name: 'published_at',
                        type: 'datetime',
                        visibleWhen: { field: 'status', equals: 'published' },
                        rules: [{ rule: 'required' }],
                    },
                    { name: 'author', type: 'relation', resource: 'authors' },
                    {
                        name: 'blocks',
                        type: 'repeater',
                        types: [
                            {
                                id: 'text',
                                label: 'Texte',
                                fields: [
                                    {
                                        name: 'body',
                                        type: 'richtext',
                                        rules: [{ rule: 'required' }],
                                    },
                                ],
                            },
                            {
                                id: 'image',
                                label: 'Image',
                                fields: [
                                    {
                                        name: 'image',
                                        type: 'media',
                                        rules: [
                                            { rule: 'accept', value: ['image/*'] },
                                            { rule: 'maxSize', value: 1000 },
                                        ],
                                    },
                                ],
                            },
                        ],
                    },
                    {
                        name: 'attachment',
                        type: 'file',
                        label: 'Pièce jointe',
                        rules: [{ rule: 'accept', value: ['application/pdf'] }],
                    },
                    {
                        name: 'slug',
                        type: 'slug',
                        from: 'title',
                        localized: true,
                        check: true,
                        settings: { prefix: 'https://example.com/' },
                    },
                ],
                form: {
                    // One language switch for the localized fields of a page (decision 0108)
                    languageSwitch: true,
                    layout: [
                        {
                            type: 'tabs',
                            children: [
                                {
                                    type: 'tab',
                                    label: 'Contenu',
                                    children: [
                                        { type: 'field', name: 'title' },
                                        { type: 'field', name: 'blocks' },
                                    ],
                                },
                            ],
                        },
                        // The panels of its sidebar (decision 0075): Save, the errors after a
                        // failed save, the publication with Publish, the actions of the page
                        { type: 'sidebar', panel: 'save' },
                        { type: 'sidebar', panel: 'errors' },
                        {
                            type: 'sidebar',
                            panel: 'publication',
                            label: 'Publication',
                            children: [
                                { type: 'field', name: 'status' },
                                { type: 'field', name: 'published_at' },
                            ],
                        },
                        { type: 'sidebar', panel: 'actions' },
                        {
                            type: 'sidebar',
                            label: 'Pièce jointe',
                            children: [{ type: 'field', name: 'attachment' }],
                        },
                    ],
                },
                list: {
                    columns: [
                        { field: 'title', sortable: true },
                        { field: 'status' },
                        { id: 'updated' },
                    ],
                    filters: [
                        { id: 'status', type: 'select' },
                        { id: 'published_at', type: 'date-range', label: 'Publication' },
                    ],
                    sorts: ['title', 'published_at'],
                    defaultSort: 'title',
                    perPage: 20,
                    search: true,
                },
                actions: [
                    {
                        id: 'publish',
                        label: 'Publier',
                        scope: ['item', 'selection'],
                        placement: ['row', 'toolbar'],
                        confirm: { message: 'Publier {count} pages ?' },
                        fields: [{ name: 'notify', type: 'boolean' }],
                        dryRun: true,
                    },
                ],
                abilities: { viewAny: true, create: true },
            },
            {
                id: 'authors',
                label: { singular: 'auteur', plural: 'auteurs' },
                // Titles open the panel of the details, rather than the form.
                open: 'panel',
                // Its create button offers the flow too (decision 0132)
                createFlows: ['new-author'],
                fields: [
                    { name: 'name', type: 'text', rules: [{ rule: 'required' }] },
                    { name: 'photo', type: 'media', accept: ['image/*'] },
                ],
            },
            {
                id: 'media',
                kind: 'media',
                label: { singular: 'média', plural: 'médias' },
                // Of the built-in item actions, only these, in this order
                itemActions: ['edit', 'delete'],
                itemTitle: 'name',
                fields: [
                    {
                        name: 'file',
                        type: 'file',
                        accept: ['image/*', 'video/*', 'application/pdf'],
                        rules: [{ rule: 'required' }],
                    },
                    { name: 'name', type: 'text' },
                    { name: 'alt', type: 'text', localized: true },
                ],
                list: {
                    filters: [
                        {
                            id: 'type',
                            type: 'select',
                            options: [
                                { value: 'image', label: 'Images' },
                                { value: 'video', label: 'Vidéos' },
                                { value: 'document', label: 'Documents' },
                            ],
                        },
                    ],
                    search: true,
                },
                abilities: { viewAny: true, create: true },
            },
            {
                id: 'messages',
                label: { singular: 'message', plural: 'messages' },
                itemTitle: 'subject',
                // Read rather than edited: each message opens its own page, with the number of
                // replies over a period, then its fields (decision 0123)
                open: 'show',
                show: {
                    widgets: [{ id: 'replies', type: 'stat', label: 'Replies' }],
                    period: { options: ['7d', '30d', '90d'], default: '30d' },
                },
                fields: [
                    { name: 'subject', type: 'text', rules: [{ rule: 'required' }] },
                    { name: 'email', type: 'email' },
                    { name: 'body', type: 'textarea' },
                ],
                abilities: { viewAny: true },
            },
        ],
        // A guided flow over two resources (decision 0132): an author, then their first page. What
        // its steps save is up to the mock backend's `flows` option: without it, they keep values.
        flows: [
            {
                id: 'new-author',
                label: 'Nouvel auteur',
                icon: 'user-plus',
                description: 'Un auteur, puis sa première page.',
                steps: [
                    {
                        id: 'author',
                        label: 'Auteur',
                        fields: [{ name: 'name', type: 'text', rules: [{ rule: 'required' }] }],
                    },
                    {
                        id: 'page',
                        label: 'Première page',
                        description: 'Elle est créée en brouillon.',
                        fields: [
                            {
                                name: 'title',
                                type: 'text',
                                label: 'Titre',
                                localized: true,
                                rules: [{ rule: 'required' }, { rule: 'max', value: 120 }],
                            },
                        ],
                        submitLabel: 'Créer la page',
                    },
                    {
                        id: 'photo',
                        label: 'Photo',
                        optional: true,
                        fields: [{ name: 'photo', type: 'media', accept: ['image/*'] }],
                    },
                ],
            },
        ],
        menus: { main: [{ type: 'resources' }, { type: 'link', label: 'Site', url: '/' }] },
        auth: { mode: 'panneau', password: true, providers: [{ id: 'google', label: 'Google' }] },
        uploads: { mode: 'presigned' },
    };
}
