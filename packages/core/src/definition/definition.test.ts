import { describe, expect, it } from 'vitest';

import type { Action, Field, Item, LayoutNode, Resource } from '@panneau/protocol';
import { checkValues } from '@panneau/protocol/runtime';

import { createDefinition, getResource } from '../__fixtures__/definition';
import {
    can,
    canUpdateField,
    canViewField,
    canViewPage,
    getActionPlacements,
    getVisibleFields,
    isActionAllowedOn,
    partitionByAction,
} from './abilities';
import { getLayoutFieldNames, resolveFields, resolveForm } from './form';
import { fillActionUrl, getItemActions } from './itemActions';
import { asksConfirmation, getOpenMode, getResourceActions, resolveList } from './list';
import { findResource, resolveResource } from './resource';

const item = (id: string, abilities: Record<string, boolean>): Item => ({
    id,
    version: '1',
    abilities,
});

describe('resolveForm', () => {
    it('appends the fields that no layout node references, and drops unknown fields', () => {
        const form = resolveForm(getResource('pages'));
        expect(getLayoutFieldNames(form.layout)).toEqual([
            'title',
            'status',
            'published_at',
            'slug',
            'seo',
            'views',
            'body',
        ]);
        expect(form.layout.slice(1)).toEqual([
            { type: 'field', name: 'slug' },
            { type: 'field', name: 'seo' },
            { type: 'field', name: 'views' },
            { type: 'field', name: 'body' },
        ]);
        expect(JSON.stringify(form.layout)).not.toContain('removed');
        expect(form.fieldsByName.get('title')?.label).toBe('Title');
    });

    it('applies the create and update modes', () => {
        const create = resolveForm(getResource('pages'), { mode: 'create' });
        expect(create.fieldsByName.has('views')).toBe(false);
        expect(create.fieldsByName.get('slug')?.readOnly).toBeUndefined();

        const update = resolveForm(getResource('pages'), { mode: 'update' });
        expect(update.fieldsByName.has('views')).toBe(true);
        expect(update.fieldsByName.get('slug')?.readOnly).toBe(true);
    });

    it('keeps rules limited to a mode in that mode only, nested fields too', () => {
        const fields = [
            {
                name: 'password',
                type: 'text',
                rules: [
                    { rule: 'required' as const, mode: 'create' as const },
                    { rule: 'min' as const, value: 8 },
                ],
            },
            {
                name: 'blocks',
                type: 'repeater',
                types: [
                    {
                        id: 'quote',
                        label: 'Quote',
                        fields: [
                            {
                                name: 'body',
                                type: 'text',
                                rules: [{ rule: 'required' as const, mode: 'update' as const }],
                            },
                        ],
                    },
                ],
            },
        ];
        const create = resolveFields(fields, [], { mode: 'create' });
        expect(create.fieldsByName.get('password')?.rules).toEqual([
            { rule: 'required' },
            { rule: 'min', value: 8 },
        ]);
        expect(create.fieldsByName.get('blocks')?.types?.[0]?.fields[0]?.rules).toEqual([]);

        const update = resolveFields(fields, [], { mode: 'update' });
        expect(update.fieldsByName.get('password')?.rules).toEqual([{ rule: 'min', value: 8 }]);
        expect(update.fieldsByName.get('blocks')?.types?.[0]?.fields[0]?.rules).toEqual([
            { rule: 'required' },
        ]);

        expect(resolveFields(fields).fields).toEqual(fields);
    });

    it('gives fields the conditions of the layout nodes that hold them (decision 0098)', () => {
        const event = { field: 'type', equals: 'event' };
        const featured = { field: 'featured', equals: true };
        const fields: Field[] = [
            { name: 'type', type: 'select' },
            { name: 'featured', type: 'boolean' },
            { name: 'starts_at', type: 'datetime', rules: [{ rule: 'required' }] },
            { name: 'until', type: 'date', visibleWhen: featured },
            { name: 'venue', type: 'text' },
            { name: 'title', type: 'text' },
        ];
        const layout: LayoutNode[] = [
            {
                type: 'tabs',
                children: [
                    { type: 'tab', label: 'Content', children: [{ type: 'field', name: 'title' }] },
                    {
                        type: 'tab',
                        label: 'Event',
                        visibleWhen: event,
                        children: [
                            { type: 'field', name: 'starts_at' },
                            {
                                type: 'section',
                                visibleWhen: featured,
                                children: [{ type: 'field', name: 'until' }],
                            },
                            { type: 'field', name: 'venue' },
                        ],
                    },
                ],
            },
            // `venue` is also in a section of its own, for places
            {
                type: 'section',
                visibleWhen: { field: 'type', equals: 'place' },
                children: [{ type: 'field', name: 'venue' }],
            },
        ];
        const form = resolveFields(fields, layout);
        expect(form.fieldsByName.get('starts_at')?.visibleWhen).toEqual(event);
        expect(form.fieldsByName.get('until')?.visibleWhen).toEqual({
            all: [{ all: [event, featured] }, featured],
        });
        expect(form.fieldsByName.get('venue')?.visibleWhen).toEqual({
            any: [event, { field: 'type', equals: 'place' }],
        });
        // Fields in no hidden node, or that the layout doesn't place, keep their own
        expect(form.fieldsByName.get('title')?.visibleWhen).toBeUndefined();
        expect(form.fieldsByName.get('type')?.visibleWhen).toBeUndefined();
        expect(form.fields.find((field) => field.name === 'starts_at')).toBe(
            form.fieldsByName.get('starts_at'),
        );
        // The definition itself doesn't change
        expect(fields[2]?.visibleWhen).toBeUndefined();
        // Hidden with its tab, a required field isn't validated
        const values = { type: 'article', title: 'News' };
        expect(checkValues(form.fields, values)).toEqual({});
        expect(Object.keys(checkValues(form.fields, { ...values, type: 'event' }))).toEqual([
            'starts_at',
        ]);
    });

    it('adds the fields of an item type', () => {
        const form = resolveForm(getResource('authors'), { type: 'guest' });
        expect(form.fields.map((field) => field.name)).toContain('website');
        expect(resolveForm(getResource('authors'), { type: 'other' }).fields).toHaveLength(7);
    });

    it('keeps the layout nodes of the fields of the item type, and removes the others', () => {
        const resource: Resource = {
            ...getResource('authors'),
            types: [
                { id: 'guest', label: 'Guest', fields: [{ name: 'website', type: 'url' }] },
                { id: 'staff', label: 'Staff', fields: [{ name: 'office', type: 'text' }] },
            ],
            form: {
                layout: [
                    { type: 'field', name: 'website' },
                    { type: 'field', name: 'office' },
                    { type: 'field', name: 'name' },
                ],
            },
        };
        const layout = resolveForm(resource, { type: 'guest' }).layout.map((node) => node.name);
        expect(layout.slice(0, 2)).toEqual(['website', 'name']);
        expect(layout).not.toContain('office');
    });

    it('leaves out the fields that only items give, even when the layout names them', () => {
        // The URL of a page, shown under its title in relation cards (decision 0071)
        const fields = [
            { name: 'title', type: 'text' },
            { name: 'url', type: 'text', readOnly: true, notInForm: true },
        ];
        const layout = [
            { type: 'row' as const, children: [{ type: 'field' as const, name: 'url' }] },
        ];
        for (const mode of [undefined, 'create', 'update'] as const) {
            const form = resolveFields(fields, layout, mode !== undefined ? { mode } : {});
            expect(form.fields.map((field) => field.name)).toEqual(['title']);
            expect(form.fieldsByName.has('url')).toBe(false);
            expect(form.layout).toEqual([
                { type: 'row', children: [] },
                { type: 'field', name: 'title' },
            ]);
        }
    });

    it('doesn’t append the field that a publication panel sets, unless the panel lists it', () => {
        const fields: Field[] = [
            { name: 'title', type: 'text' },
            { name: 'published', type: 'boolean' },
            { name: 'state', type: 'select' },
        ];
        const panel = (node: Partial<LayoutNode> = {}): LayoutNode[] => [
            { type: 'sidebar', panel: 'publication', children: [], ...node },
        ];
        // Still a field of the form: its value is submitted, and the button sets it
        const form = resolveFields(fields, panel());
        expect(form.fields.map((field) => field.name)).toContain('published');
        expect(getLayoutFieldNames(form.layout)).toEqual(['title', 'state']);
        // The names of the panel's props
        expect(
            getLayoutFieldNames(
                resolveFields(fields, panel({ props: { published: 'state' } })).layout,
            ),
        ).toEqual(['title', 'published']);
        // A panel that lists it shows it, and a sidebar without the panel appends it
        expect(
            getLayoutFieldNames(
                resolveFields(fields, panel({ children: [{ type: 'field', name: 'published' }] }))
                    .layout,
            ),
        ).toEqual(['published', 'title', 'state']);
        expect(
            getLayoutFieldNames(resolveFields(fields, [{ type: 'sidebar', children: [] }]).layout),
        ).toEqual(['title', 'published', 'state']);
    });

    it('leaves out only the field that the button of a publication panel sets', () => {
        const status = (values: string[]): Field => ({
            name: 'status',
            type: 'select',
            options: values.map((value) => ({ value, label: value })),
        });
        const panel = (props?: Record<string, string>): LayoutNode[] => [
            {
                type: 'sidebar',
                panel: 'publication',
                children: [],
                ...(props !== undefined ? { props } : {}),
            },
        ];
        const names = (fields: Field[], layout: LayoutNode[]) =>
            getLayoutFieldNames(resolveFields(fields, layout).layout);
        // The button sets `published`: the status stays
        expect(
            names(
                [{ name: 'published', type: 'boolean' }, status(['draft', 'published'])],
                panel(),
            ),
        ).toEqual(['status']);
        // Without `published`, the button sets the status that has the published option
        expect(names([status(['draft', 'published'])], panel())).toEqual([]);
        expect(names([status(['draft', 'live'])], panel({ publishedStatus: 'live' }))).toEqual([]);
        // Without either, there is no button: the field stays
        expect(names([status(['draft', 'archived'])], panel())).toEqual(['status']);
        expect(names([{ name: 'status', type: 'text' }], panel())).toEqual(['status']);
    });

    it('works without a layout', () => {
        const form = resolveFields([{ name: 'a', type: 'text' }]);
        expect(form.layout).toEqual([{ type: 'field', name: 'a' }]);
    });
});

describe('abilities of fields', () => {
    // The user can't see `published_at`, nor edit `title` (decision 0046).
    const restricted = (): Resource => {
        const pages = getResource('pages');
        return {
            ...pages,
            fields: pages.fields.map((field) =>
                field.name === 'published_at'
                    ? { ...field, abilities: { view: false } }
                    : field.name === 'title'
                      ? { ...field, abilities: { update: false } }
                      : field,
            ),
            list: { ...pages.list, inlineEdit: ['title', 'status'] },
        };
    };

    it('only restrict with false', () => {
        expect(canViewField({})).toBe(true);
        expect(canViewField({ abilities: { update: false } })).toBe(true);
        expect(canViewField({ abilities: { view: false } })).toBe(false);
        expect(canUpdateField({ abilities: { view: true } })).toBe(true);
        expect(canUpdateField({ abilities: { update: false } })).toBe(false);
        expect(canUpdateField({ abilities: { view: false } })).toBe(false);
        expect(getVisibleFields(restricted().fields).map((field) => field.name)).not.toContain(
            'published_at',
        );
        expect(canViewPage({})).toBe(true);
        expect(canViewPage({ abilities: { view: false } })).toBe(false);
    });

    it('leave hidden fields out of forms, and make those the user can’t edit read-only', () => {
        for (const mode of [undefined, 'create', 'update'] as const) {
            const form = resolveForm(restricted(), mode !== undefined ? { mode } : {});
            expect(form.fieldsByName.has('published_at')).toBe(false);
            expect(getLayoutFieldNames(form.layout)).not.toContain('published_at');
            expect(form.fieldsByName.get('title')?.readOnly).toBe(true);
            expect(form.fieldsByName.get('status')?.readOnly).toBeUndefined();
        }
    });

    it('leave hidden fields out of lists, and those the user can’t edit out of inline editing', () => {
        const list = resolveList(restricted());
        expect(list.columns.map((column) => column.id)).toEqual(['title', 'preview']);
        expect(list.sorts).toEqual(['title']);
        expect(list.inlineEdit).toEqual(['status']);
        const authors = getResource('authors');
        const withoutEmail = resolveList({
            ...authors,
            fields: authors.fields.map((field) =>
                field.name === 'email' ? { ...field, abilities: { view: false } } : field,
            ),
        });
        expect(withoutEmail.columns.map((column) => column.id)).toEqual([
            'name',
            'phone',
            'city',
            'country',
        ]);
    });
});

describe('resolveList', () => {
    it('labels a column without a label by its field, then by its key made readable', () => {
        const list = resolveList({
            id: 'posts',
            label: { singular: 'post', plural: 'posts' },
            fields: [
                { name: 'published_at', type: 'date' },
                { name: 'author_id', type: 'text', label: 'Écrit par' },
                { name: 'slug', type: 'text' },
            ],
            list: {
                columns: [
                    { field: 'published_at' },
                    { field: 'author_id' },
                    { field: 'slug', label: '' },
                    { id: 'updated_at' },
                ],
            },
        });
        expect(list.columns.map((column) => column.label)).toEqual([
            'Published at',
            'Écrit par',
            '',
            'Updated at',
        ]);
    });

    it('resolves columns from the fields they show', () => {
        const list = resolveList(getResource('pages'));
        expect(list.columns).toEqual([
            expect.objectContaining({
                id: 'title',
                label: 'Title',
                display: 'text',
                sortable: true,
            }),
            expect.objectContaining({
                id: 'published_at',
                label: 'Published at',
                display: 'date',
                sortable: false,
            }),
            {
                id: 'preview',
                field: null,
                label: 'Preview',
                display: 'link',
                sortable: false,
                align: 'end',
                hidden: false,
                hideable: true,
            },
        ]);
        expect(list).toMatchObject({
            sorts: ['title', 'published_at'],
            defaultSort: ['-published_at', 'title'],
            search: true,
            layouts: ['table'],
            perPage: 10,
            selectable: true,
        });
    });

    it('shows the first fields when there are no columns', () => {
        const list = resolveList(getResource('authors'));
        expect(list.columns.map((column) => column.id)).toEqual(['name', 'email', 'phone', 'city']);
        // The built-in `delete` applies to selections: the list is selectable
        expect(list).toMatchObject({
            perPage: 20,
            perPageOptions: [10, 20, 50, 100],
            defaultSort: [],
            selectable: true,
        });
        // The page sizes of the list, when it sets them
        expect(
            resolveList({ ...getResource('authors'), list: { perPageOptions: [25, 50] } })
                .perPageOptions,
        ).toEqual([25, 50]);
        expect(resolveList({ ...getResource('authors'), itemActions: ['edit'] }).selectable).toBe(
            false,
        );
        // A user who can't delete any item (decision 0046): no checkboxes, no "Delete"
        const undeletable = resolveList({
            ...getResource('authors'),
            actions: [
                {
                    id: 'delete',
                    kind: 'server',
                    scope: ['item', 'selection'],
                    abilities: { run: false },
                },
            ],
        });
        expect(undeletable.selectable).toBe(false);
        expect(undeletable.actions.menu.map((action) => action.id)).toEqual(['duplicate']);
    });

    it('groups the actions the user can run by placement', () => {
        const { actions } = resolveList(getResource('pages'));
        const ids = (list: Action[]) => list.map((action) => action.id);
        // The built-in item actions first, `edit` replaced by the declared one
        expect(ids(actions.row)).toEqual(['show', 'edit', 'visit', 'publish']);
        // `form` is the header of an item: its panel and its form
        expect(ids(actions.form)).toEqual([
            'show',
            'edit',
            'visit',
            'duplicate',
            'delete',
            'publish',
        ]);
        expect(ids(actions.toolbar)).toEqual(['delete', 'publish']);
        expect(ids(actions.menu)).toEqual(['duplicate', 'delete', 'export']);
    });
});

describe('abilities', () => {
    it('allow everything without abilities, and only what is true with them', () => {
        expect(can(undefined, 'create')).toBe(true);
        expect(can({ create: true }, 'create')).toBe(true);
        expect(can({ viewAny: true }, 'create')).toBe(false);
    });

    it('check actions against the abilities of items', () => {
        const actions = getResource('pages').actions ?? [];
        const [edit, publish, , purge] = actions as [Action, Action, Action, Action];
        expect(isActionAllowedOn(publish, item('1', { publish: true }))).toBe(true);
        expect(isActionAllowedOn(publish, item('1', {}))).toBe(false);
        // `edit` is a built-in item action: it needs `update`
        expect(isActionAllowedOn(edit, item('1', {}))).toBe(false);
        expect(isActionAllowedOn(edit, item('1', { update: true }))).toBe(true);
        expect(isActionAllowedOn(edit, item('1', { update: true, edit: false }))).toBe(false);
        expect(isActionAllowedOn(purge, item('1', { purge: true }))).toBe(false);

        const { allowed, skipped } = partitionByAction(publish, [
            item('1', { publish: true }),
            item('2', { publish: false }),
        ]);
        expect(allowed.map((entry) => entry.id)).toEqual(['1']);
        expect(skipped.map((entry) => entry.id)).toEqual(['2']);
    });

    it('place actions by scope when they have no placement', () => {
        expect(
            getActionPlacements({ id: 'a', label: 'A', kind: 'server', scope: ['item'] }),
        ).toEqual(['row', 'form']);
        expect(
            getActionPlacements({
                id: 'a',
                label: 'A',
                kind: 'server',
                scope: ['selection', 'resource'],
            }),
        ).toEqual(['toolbar']);
    });

    it('shows each built-in item action on the items whose ability allows it', () => {
        const authors = { ...getResource('authors'), open: 'panel' };
        const [show, edit, , duplicate, remove] = getResourceActions(authors) as [
            Action,
            Action,
            Action,
            Action,
            Action,
        ];
        const all = item('1', { view: true, update: true, duplicate: true, delete: true });
        [show, edit, duplicate, remove].forEach((action) => {
            expect(isActionAllowedOn(action, all)).toBe(true);
            // A missing ability hides it
            expect(isActionAllowedOn(action, item('1', {}))).toBe(false);
        });
        expect(isActionAllowedOn(show, item('1', { update: true }))).toBe(false);
        expect(isActionAllowedOn(edit, item('1', { view: true, update: false }))).toBe(false);
        expect(isActionAllowedOn(duplicate, item('1', { create: true }))).toBe(false);
        expect(isActionAllowedOn(remove, item('1', { update: true, delete: false }))).toBe(false);
        // Another link is allowed unless the item says otherwise
        const site: Action = { id: 'site', label: 'Site', kind: 'link', url: '/', scope: ['item'] };
        expect(isActionAllowedOn(site, item('1', {}))).toBe(true);
    });

    it('places declared item actions in rows and in the header of items', () => {
        expect(getActionPlacements({ id: 'edit', kind: 'link', scope: ['item'] })).toEqual([
            'row',
            'form',
        ]);
        expect(
            getActionPlacements({ id: 'edit', kind: 'link', scope: ['item'], placement: ['menu'] }),
        ).toEqual(['menu']);
    });
});

describe('asksConfirmation', () => {
    const archive: Action = {
        id: 'archive',
        label: 'Archive',
        kind: 'server',
        scope: ['selection'],
    };

    it('asks when the action sets a confirmation', () => {
        expect(asksConfirmation({ ...archive, confirm: true })).toBe(true);
        expect(asksConfirmation({ ...archive, confirm: false })).toBe(false);
        expect(asksConfirmation(archive)).toBe(false);
        // An undoable action that sets its own confirmation keeps it
        expect(asksConfirmation({ ...archive, undoable: true, confirm: true })).toBe(true);
    });

    it('runs an undoable action at once, up to the limit of the undo', () => {
        const undoable = { ...archive, undoable: true };
        expect(asksConfirmation(undoable, 1)).toBe(false);
        expect(asksConfirmation(undoable, 100)).toBe(false);
        expect(asksConfirmation(undoable, 101)).toBe(true);
        // A queued run finishes later: it can't be undone
        expect(asksConfirmation({ ...undoable, queued: true })).toBe(true);
    });

    it('leaves the confirmation of a server action with parameters to their dialog (#634)', () => {
        const notify: Action = {
            ...archive,
            confirm: { confirmLabel: 'Send' },
            fields: [{ name: 'note', type: 'text' }],
        };
        expect(asksConfirmation(notify)).toBe(false);
        expect(asksConfirmation({ ...notify, confirm: undefined, undoable: true }, 101)).toBe(
            false,
        );
        // Without a field, or handled by a plugin, it still asks first
        expect(asksConfirmation({ ...notify, fields: [] })).toBe(true);
        expect(asksConfirmation({ ...notify, kind: 'client', component: 'notify' })).toBe(true);
    });

    it('leaves the confirmation of a server action with a review to its dialog (decision 0144)', () => {
        const review: Action = { ...archive, review: true, confirm: true };
        expect(asksConfirmation(review)).toBe(false);
        expect(asksConfirmation({ ...review, undoable: true }, 101)).toBe(false);
    });

    it('drops the confirmation of the built-in delete when the declared one is undoable', () => {
        const resource = getResource('authors');
        const remove = (actions: Action[]) =>
            getResourceActions({ ...resource, actions }).find((action) => action.id === 'delete');
        expect(remove([])).toMatchObject({ confirm: true, destructive: true });
        const undoable = remove([
            { id: 'delete', kind: 'server', scope: ['item', 'selection'], undoable: true },
        ]);
        expect(undoable).toMatchObject({ undoable: true, destructive: true, dryRun: true });
        expect(undoable).not.toHaveProperty('confirm');
        expect(asksConfirmation(undoable as Action, 3)).toBe(false);
    });
});

describe('getResourceActions', () => {
    const ids = (actions: Action[]) => actions.map((action) => action.id);

    it('gives every resource the built-in item actions, then those it declares', () => {
        const authors = { ...getResource('authors'), open: 'panel' };
        expect(ids(getResourceActions(authors))).toEqual([
            'show',
            'edit',
            'visit',
            'duplicate',
            'delete',
        ]);
        const remove = getResourceActions(authors)[4];
        expect(remove).toMatchObject({ kind: 'server', destructive: true, confirm: true });
    });

    it('shows the built-in item actions of `itemActions`, in its order', () => {
        const resource = { ...getResource('pages'), itemActions: ['delete', 'edit', 'archive'] };
        expect(ids(getResourceActions(resource))).toEqual([
            'delete',
            'edit',
            'visit',
            'publish',
            'export',
            'purge',
        ]);
        // The declared `edit` replaces the built-in one
        expect(getResourceActions(resource)[1]).toMatchObject({ url: '/pages/{id}' });
        // Left out of `itemActions`, a declared built-in id is left out too
        // `visit` isn't one of `itemActions`: the items that have a `siteUrl` show it (decision 0131)
        expect(ids(getResourceActions({ ...resource, itemActions: [] }))).toEqual([
            'visit',
            'publish',
            'export',
            'purge',
        ]);
    });

    it('gives a declared built-in id the defaults of the built-in one it doesn’t set', () => {
        // As laravel-panneau's `DeleteAction` declares it
        const resource = {
            ...getResource('authors'),
            open: 'panel',
            actions: [
                {
                    id: 'delete',
                    label: 'Delete',
                    kind: 'server',
                    scope: ['item', 'selection'],
                    confirm: { title: 'Delete it?' },
                } satisfies Action,
            ],
        };
        expect(getResourceActions(resource)[4]).toEqual({
            id: 'delete',
            label: 'Delete',
            kind: 'server',
            scope: ['item', 'selection'],
            placement: ['menu', 'toolbar', 'form'],
            destructive: true,
            confirm: { title: 'Delete it?' },
            dryRun: true,
        });
    });

    it('opens items in their form by default, and leaves out `show` there', () => {
        const resource = getResource('authors');
        expect(getOpenMode(resource)).toBe('edit');
        expect(getOpenMode({ ...resource, open: 'edit' })).toBe('edit');
        expect(getOpenMode({ ...resource, open: 'site' })).toBe('edit');
        expect(ids(getResourceActions(resource))).toEqual(['edit', 'visit', 'duplicate', 'delete']);
        expect(ids(resolveList(resource).actions.row)).toEqual(['edit', 'visit']);
        // The panel only when the resource asks for it
        const panel = { ...resource, open: 'panel' };
        expect(getOpenMode(panel)).toBe('panel');
        expect(ids(resolveList(panel).actions.row)).toEqual(['show', 'edit', 'visit']);
    });

    it('opens items in their page with `show`, whose rows have no "View" (decision 0123)', () => {
        const resource = { ...getResource('authors'), open: 'show' };
        expect(getOpenMode(resource)).toBe('show');
        // `show` stays an action of the item, for its form, but not of its rows
        expect(ids(getResourceActions(resource))).toEqual([
            'show',
            'edit',
            'visit',
            'duplicate',
            'delete',
        ]);
        expect(ids(resolveList(resource).actions.row)).toEqual(['edit', 'visit']);
        expect(ids(resolveList(resource).actions.form)).toEqual([
            'show',
            'edit',
            'visit',
            'duplicate',
            'delete',
        ]);
    });
});

describe('resolveResource', () => {
    it('resolves the form, the list and the abilities', () => {
        const definition = createDefinition();
        const pages = findResource(definition, 'pages');
        if (pages === undefined) {
            throw new Error('No pages.');
        }
        const resolved = resolveResource(pages);
        expect(resolved.abilities).toEqual({ viewAny: true, create: false });
        expect(resolved.form.fieldsByName.has('views')).toBe(false);
        expect(resolved.list.columns).toHaveLength(3);
        expect(findResource(definition, 'unknown')).toBeUndefined();
    });

    it('can create items of a resource with types only when one of its types can be', () => {
        const authors = getResource('authors');
        expect(resolveResource(authors).abilities.create).toBe(true);
        const singletons: Resource = {
            ...authors,
            types: (authors.types ?? []).map((type) => ({
                ...type,
                abilities: { create: false },
            })),
        };
        expect(resolveResource(singletons).abilities.create).toBe(false);
    });
});

describe('fillActionUrl', () => {
    it('fills the URL template of a link with the item', () => {
        const edit: Action = {
            id: 'edit',
            label: 'Edit',
            kind: 'link',
            url: '/pages/{id}/edit',
            scope: ['item'],
        };
        expect(fillActionUrl(edit, { id: 'a/b' })).toBe('/pages/a%2Fb/edit');
        expect(
            fillActionUrl(
                { id: 'publish', label: 'Publish', kind: 'server', scope: ['item'] },
                {
                    id: '1',
                },
            ),
        ).toBeNull();
        expect(
            fillActionUrl({ ...edit, url: undefined, route: 'pages.edit' }, { id: '1' }),
        ).toBeNull();
    });
});

describe('getItemActions', () => {
    const resource: Resource = {
        ...getResource('pages'),
        actions: [
            { id: 'publish', label: 'Publish', kind: 'server', scope: ['item', 'selection'] },
            {
                id: 'site',
                label: 'Site',
                kind: 'link',
                url: 'https://example.com/{slug}',
                scope: ['item'],
            },
            { id: 'jobs', label: 'Jobs', kind: 'link', route: 'jobs', scope: ['item'] },
        ],
    };
    // Mixed abilities: it can be viewed, updated, duplicated and published, not deleted
    const page = {
        id: '1',
        slug: 'about',
        abilities: { view: true, update: true, duplicate: true, delete: false, publish: true },
    };
    const getLinkHref = (action: Action, item: { id: string }) =>
        action.id === 'show' || action.id === 'edit' ? `/${action.id}/${item.id}` : null;
    const ids = (actions: { action: Action }[]) => actions.map(({ action }) => action.id);

    it('shows the same actions of an item on every surface, but the one that leads there', () => {
        const row = ids(getItemActions(resource, page, 'row', { getLinkHref }));
        const menu = ids(getItemActions(resource, page, 'menu', { getLinkHref }));
        const panel = ids(getItemActions(resource, page, 'panel', { getLinkHref }));
        const form = ids(getItemActions(resource, page, 'form', { getLinkHref }));
        expect(row).toEqual(['show', 'edit', 'publish', 'site', 'jobs']);
        expect(menu).toEqual(['duplicate']);
        const all = ['show', 'edit', 'duplicate', 'publish', 'site', 'jobs'];
        expect([...row, ...menu].sort()).toEqual([...all].sort());
        expect(panel).toEqual(all.filter((id) => id !== 'show'));
        expect(form).toEqual(all.filter((id) => id !== 'edit'));
    });

    it('resolves links, and runs the other actions', () => {
        const actions = getItemActions(resource, page, 'panel', { getLinkHref });
        const hrefs = Object.fromEntries(actions.map(({ action, href }) => [action.id, href]));
        expect(hrefs).toEqual({
            edit: '/edit/1',
            duplicate: null,
            publish: null,
            site: 'https://example.com/about',
            // A route nothing resolves: the action runner navigates
            jobs: null,
        });
        // A built-in link that nothing resolves is left out
        expect(ids(getItemActions(resource, page, 'row'))).toEqual(['publish', 'site', 'jobs']);
    });

    it('shows no built-in item action on an item without abilities', () => {
        const record = { id: '1', slug: 'about' };
        expect(ids(getItemActions(resource, record, 'row', { getLinkHref }))).toEqual([
            'publish',
            'site',
            'jobs',
        ]);
        expect(ids(getItemActions(resource, record, 'menu', { getLinkHref }))).toEqual([]);
        expect(ids(getItemActions(resource, record, 'form', { getLinkHref }))).toEqual([
            'publish',
            'site',
            'jobs',
        ]);
    });

    it('leaves out the actions the caller filters, and those of `itemActions`', () => {
        const filter = (action: Action) => action.id !== 'duplicate';
        expect(ids(getItemActions(resource, page, 'menu', { filter }))).toEqual([]);
        const fewer = { ...resource, itemActions: ['edit'] };
        expect(ids(getItemActions(fewer, page, 'form', { getLinkHref }))).toEqual([
            'publish',
            'site',
            'jobs',
        ]);
        expect(ids(getItemActions(fewer, page, 'panel', { getLinkHref }))).toEqual([
            'edit',
            'publish',
            'site',
            'jobs',
        ]);
    });

    it('opens the page of an item on the site, on the items that have a `siteUrl` (decision 0131)', () => {
        const url = 'https://example.com/en/about';
        const published = { ...page, siteUrl: url };
        const visit = (actions: { action: Action; href: string | null }[]) =>
            actions.find(({ action }) => action.id === 'visit');
        // After `show` and `edit` in rows, and in the header of the item, in a new tab
        expect(ids(getItemActions(resource, published, 'row', { getLinkHref }))).toEqual([
            'show',
            'edit',
            'visit',
            'publish',
            'site',
            'jobs',
        ]);
        const row = visit(getItemActions(resource, published, 'row', { getLinkHref }));
        expect(row?.href).toBe(url);
        expect(row?.action).toMatchObject({ kind: 'link', newTab: true });
        expect(visit(getItemActions(resource, published, 'form', { getLinkHref }))?.href).toBe(url);
        // Not on an item without a page, nor when the item says `false`
        expect(visit(getItemActions(resource, page, 'row', { getLinkHref }))).toBeUndefined();
        expect(
            visit(getItemActions(resource, { ...page, siteUrl: null }, 'row', { getLinkHref })),
        ).toBeUndefined();
        const hidden = { ...published, abilities: { ...page.abilities, visit: false } };
        expect(visit(getItemActions(resource, hidden, 'row', { getLinkHref }))).toBeUndefined();
        // On an item without abilities: the backend sent the URL
        expect(visit(getItemActions(resource, { id: '1', siteUrl: url }, 'row'))?.href).toBe(url);
        // A declared `visit` replaces it, and still links to the item's page
        const declared: Resource = {
            ...resource,
            actions: [
                {
                    id: 'visit',
                    label: 'See the film',
                    kind: 'link',
                    url: '/ignored/{id}',
                    scope: ['item'],
                    placement: ['menu'],
                },
            ],
        };
        expect(visit(getItemActions(declared, published, 'row', { getLinkHref }))).toBeUndefined();
        const menu = visit(getItemActions(declared, published, 'menu', { getLinkHref }));
        expect(menu?.href).toBe(url);
        expect(menu?.action).toMatchObject({ label: 'See the film', newTab: true });
    });
});
