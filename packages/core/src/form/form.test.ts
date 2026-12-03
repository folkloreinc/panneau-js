import { describe, expect, it, vi } from 'vitest';

import type { Item } from '@panneau/protocol';

import { getResource } from '../__fixtures__/definition';
import { resolveForm } from '../definition/form';
import { type FormOptions, createForm, getDefaultValues } from './form';
import { getItemValues, getProblem, isItem } from './problem';
import { createLocalStore } from './store';

const pages = getResource('pages');
const fields = resolveForm(pages, { mode: 'update' }).fields;

const item: Item = {
    id: '1',
    version: '3',
    abilities: { update: true },
    slug: 'home',
    title: { en: 'Home', fr: 'Accueil' },
    status: 'draft',
    seo: { description: 'Short' },
};

function setup(options: Partial<FormOptions> = {}) {
    return createForm({
        fields,
        values: getItemValues(
            item,
            fields.map((field) => field.name),
        ),
        version: item.version,
        locales: ['en', 'fr'],
        ...options,
    });
}

/** An error like those of `@panneau/data`: an `Error` that carries problem details. */
function problemError(problem: Record<string, unknown>) {
    return Object.assign(new Error(String(problem.title)), {
        problem: { type: 'about:blank', title: 'Error.', ...problem },
    });
}

describe('createForm', () => {
    it('tracks values, nested and localized, and whether they changed', () => {
        const form = setup();
        expect(form.getState()).toMatchObject({ dirty: false, status: 'idle', version: '3' });

        form.setValue('title.en', 'Welcome');
        form.setValue('seo.description', 'Longer');
        expect(form.getValue('title')).toEqual({ en: 'Welcome', fr: 'Accueil' });
        expect(form.getState().dirty).toBe(true);

        form.setValue('title.en', 'Home');
        form.setValue('seo.description', 'Short');
        expect(form.getState().dirty).toBe(false);
    });

    it('starts a new item from the field defaults', () => {
        const form = createForm({ fields: resolveForm(pages).fields, values: { slug: 'new' } });
        expect(form.getState().values).toEqual({ slug: 'new', status: 'draft' });
        expect(getDefaultValues(fields, { status: 'published' })).toEqual({ status: 'published' });
    });

    it('starts a new item from the defaults of the fields of its groups', () => {
        const seo: FormOptions['fields'] = [
            {
                name: 'seo',
                type: 'group',
                fields: [
                    { name: 'robots', type: 'text', default: 'index' },
                    { name: 'title', type: 'text' },
                ],
            },
            { name: 'body', type: 'text' },
        ];
        expect(createForm({ fields: seo }).getState().values).toEqual({
            seo: { robots: 'index' },
        });
        expect(getDefaultValues(seo, { seo: { title: 'Home' } })).toEqual({
            seo: { robots: 'index', title: 'Home' },
        });
        expect(getDefaultValues(seo, { seo: { robots: 'noindex' } })).toEqual({
            seo: { robots: 'noindex' },
        });
        // Nothing to add: the same values
        const values = { seo: { robots: 'noindex' } };
        expect(getDefaultValues(seo, values)).toBe(values);
    });

    it('starts a new item from the defaults of the fields of a compound field', () => {
        const fields: FormOptions['fields'] = [
            {
                name: 'cta',
                type: 'call-to-action',
                fields: [
                    { name: 'label', type: 'text', default: 'Read more' },
                    { name: 'url', type: 'url' },
                ],
            },
        ];
        expect(createForm({ fields }).getState().values).toEqual({
            cta: { label: 'Read more' },
        });
    });

    it('leaves the locales of a localized group alone', () => {
        const fields: FormOptions['fields'] = [
            {
                name: 'seo',
                type: 'group',
                localized: true,
                fields: [{ name: 'robots', type: 'text', default: 'index' }],
            },
            {
                name: 'cta',
                type: 'call-to-action',
                localized: true,
                fields: [{ name: 'label', type: 'text', default: 'Read more' }],
            },
        ];
        // Not `{ seo: { robots: 'index' } }`: `robots` would be taken for a locale
        expect(createForm({ fields }).getState().values).toEqual({});
        const values = { seo: { fr: { robots: 'noindex' }, en: null } };
        expect(getDefaultValues(fields, values)).toBe(values);
    });

    it('shows client errors of touched fields, then of every field after a submit', async () => {
        const onSubmit = vi.fn();
        const form = setup({ onSubmit });
        form.setValue('title.fr', '');
        form.setValue('seo.description', 'Much too long');
        expect(form.getState().errors).toEqual({});

        form.blur('title');
        expect(form.getState().errors).toEqual({ 'title.fr': ['required'] });
        expect(form.getErrors('title')).toEqual([]);
        expect(form.getErrors('title', { nested: true })).toEqual(['required']);

        expect(await form.submit()).toEqual({
            status: 'invalid',
            errors: {
                'title.fr': ['required'],
                'seo.description': ['max'],
            },
        });
        expect(onSubmit).not.toHaveBeenCalled();
        expect(form.getState().status).toBe('invalid');
        expect(form.countErrors(['title', 'status'])).toBe(1);

        form.setValue('title.fr', 'Accueil');
        expect(Object.keys(form.getState().errors)).toEqual(['seo.description']);
    });

    it('keeps the errors that stay the same from one state to the next', () => {
        const form = setup({
            fields: [
                { name: 'title', type: 'text', rules: [{ rule: 'required' }] },
                { name: 'summary', type: 'text', rules: [{ rule: 'max', value: 3 }] },
                { name: 'body', type: 'text' },
            ],
            values: { title: '', summary: 'Too long', body: '' },
        });
        form.validate();
        const before = form.getState().errors;
        expect(Object.keys(before)).toEqual(['title', 'summary']);
        // Another value changes: the same errors object
        form.setValue('body', 'Text');
        expect(form.getState().errors).toBe(before);
        // An error goes away: the other one keeps its array
        form.setValue('summary', 'Ok');
        const after = form.getState().errors;
        expect(after).not.toBe(before);
        expect(after).toEqual({ title: before.title });
        expect(after.title).toBe(before.title);
    });

    it('formats errors with formatError', () => {
        const form = setup({ formatError: (failure, path) => `${path}: ${failure.rule}` });
        form.setValue('title.en', '');
        form.validate();
        expect(form.getState().errors).toEqual({ 'title.en': ['title.en: required'] });
    });

    it('gives formatError the values of the form', () => {
        const formatError = vi.fn(() => 'Invalid.');
        const form = setup({ formatError });
        form.setValue('title.en', '');
        form.validate();
        expect(formatError).toHaveBeenCalledWith(
            { rule: 'required' },
            'title.en',
            form.getState().values,
        );
    });

    it('skips hidden fields and evaluates visibility', () => {
        const form = setup();
        const publishedAt = fields.find((field) => field.name === 'published_at');
        expect(publishedAt).toBeDefined();
        expect(form.isVisible(publishedAt ?? {})).toBe(false);
        expect(form.validate()).toBe(true);

        form.setValue('status', 'published');
        expect(form.isVisible(publishedAt ?? {})).toBe(true);
        expect(form.validate()).toBe(false);
        expect(form.getState().errors).toEqual({ published_at: ['required'] });

        expect(form.isVisible({ visibleWhen: { field: 'description', filled: true } }, 'seo')).toBe(
            true,
        );
    });

    it('submits the values with the version and the changes, then continues from the saved item', async () => {
        const onSubmit = vi.fn(async (values: Record<string, unknown>) => ({
            ...item,
            ...values,
            version: '4',
            title: { en: 'Saved', fr: 'Enregistré' },
        }));
        const form = setup({ onSubmit });
        form.setValue('status', 'published');
        form.setValue('published_at', '2026-10-15T12:00:00Z');

        const result = await form.submit();
        expect(result.status).toBe('submitted');
        expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ status: 'published' }), {
            mode: 'update',
            version: '3',
            changes: { status: 'published', published_at: '2026-10-15T12:00:00Z' },
        });
        expect(form.getState()).toMatchObject({
            status: 'submitted',
            version: '4',
            dirty: false,
            values: { title: { en: 'Saved', fr: 'Enregistré' } },
        });
        expect(form.getState().values).not.toHaveProperty('abilities');
    });

    it('submits a chosen file for a required file field', async () => {
        const onSubmit = vi.fn(async () => 'ok');
        const form = createForm({
            fields: [{ name: 'file', type: 'file', rules: [{ rule: 'required' }] }],
            onSubmit,
        });
        const file = new File(['png'], 'photo.png', { type: 'image/png' });
        form.setValue('file', file);
        expect(form.getState().errors).toEqual({});
        expect(await form.submit()).toEqual({ status: 'submitted', result: 'ok' });
        const [values, context] = onSubmit.mock.calls[0] as unknown as [
            Record<string, unknown>,
            { mode: string; changes: Record<string, unknown> },
        ];
        expect(values.file).toBe(file);
        expect(context.mode).toBe('create');
        expect(context.changes.file).toBe(file);
    });

    it('counts another chosen file as a change', () => {
        const first = new File(['a'], 'a.png', { type: 'image/png' });
        const second = new File(['b'], 'b.png', { type: 'image/png' });
        const form = createForm({
            fields: [{ name: 'file', type: 'file' }],
            values: { file: first },
            version: '1',
        });
        form.setValue('file', second);
        expect(form.getState().dirty).toBe(true);
    });

    it('applies rules limited to the mode of the form', async () => {
        const passwordFields = [
            {
                name: 'password',
                type: 'text',
                rules: [{ rule: 'required' as const, mode: 'create' as const }],
            },
        ];
        const create = createForm({ fields: passwordFields });
        expect(await create.submit()).toMatchObject({ status: 'invalid' });
        const update = createForm({
            fields: passwordFields,
            values: { password: '' },
            version: '1',
            onSubmit: async () => 'ok',
        });
        expect(await update.submit()).toEqual({ status: 'submitted', result: 'ok' });
    });

    it('keeps the values when onSubmit returns something else than an item', async () => {
        const form = setup({ onSubmit: async () => 'ok' });
        form.setValue('status', 'published');
        form.setValue('published_at', '2026-10-15T12:00:00Z');
        expect(await form.submit()).toEqual({ status: 'submitted', result: 'ok' });
        expect(form.getState()).toMatchObject({ dirty: false, version: '3' });
    });

    it('shows server validation errors until their value changes', async () => {
        const form = setup({
            onSubmit: () => {
                throw problemError({
                    status: 422,
                    errors: { slug: ['This slug is taken.'], 'title.en': ['Too common.'] },
                });
            },
        });
        expect(await form.submit()).toMatchObject({ status: 'invalid' });
        expect(form.getState().errors).toEqual({
            slug: ['This slug is taken.'],
            'title.en': ['Too common.'],
        });
        form.setValue('title.en', 'Unique');
        expect(form.getState().errors).toEqual({ slug: ['This slug is taken.'] });
        form.setServerErrors({});
        expect(form.getState().errors).toEqual({});
    });

    describe('moveErrors', () => {
        const blockFields: FormOptions['fields'] = [
            { name: 'blocks', type: 'repeater', fields: [{ name: 'title', type: 'text' }] },
        ];

        it('drops the errors of a removed item and moves those of the next ones', () => {
            const form = createForm({
                fields: blockFields,
                values: { blocks: [{ title: '' }, { title: '' }] },
                version: '1',
            });
            form.subscribe(() => undefined);
            form.setServerErrors({
                'blocks.0.title': ['First is wrong.'],
                'blocks.1.title': ['Second is wrong.'],
            });
            form.blur('blocks.1.title');

            form.moveErrors('blocks', [null, 0]);
            form.setValue('blocks', [{ title: '' }]);

            expect(form.getState().errors).toEqual({ 'blocks.0.title': ['Second is wrong.'] });
            expect([...form.getState().touched]).toEqual(['blocks.0.title']);
        });

        it('moves the errors of an item with it', () => {
            const form = createForm({
                fields: blockFields,
                values: { blocks: [{ title: 'Filled' }, { title: '' }] },
                version: '1',
            });
            form.setServerErrors({ 'blocks.1.title': ['Not found.'] });

            form.moveErrors('blocks', [1, 0]);
            form.setValue('blocks', [{ title: '' }, { title: 'Filled' }]);

            expect(form.getState().errors).toEqual({ 'blocks.0.title': ['Not found.'] });
            // It still goes away when its value changes
            form.setValue('blocks.0.title', 'Typed');
            expect(form.getState().errors).toEqual({});
        });

        it('makes room for an added item, and keeps errors outside the list', () => {
            const form = createForm({
                fields: blockFields,
                values: { slug: 'taken', blocks: [{ title: 'A' }, { title: 'B' }] },
                version: '1',
            });
            form.setServerErrors({ slug: ['Taken.'], 'blocks.1.title': ['Wrong.'] });

            form.moveErrors('blocks', [0, 2]);
            form.setValue('blocks', [{ title: 'A' }, { title: '' }, { title: 'B' }]);

            expect(form.getState().errors).toEqual({
                slug: ['Taken.'],
                'blocks.2.title': ['Wrong.'],
            });
        });

        it('forgets a move that no change followed when new server errors arrive', () => {
            const form = createForm({
                fields: [{ name: 'name', type: 'text' }, ...blockFields],
                values: { name: '', blocks: [{ title: '' }, { title: 'Filled' }] },
                version: '1',
            });
            form.subscribe(() => undefined);

            // A move whose change didn't reach the store
            form.moveErrors('blocks', [1, 0]);
            form.setServerErrors({ 'blocks.0.title': ['Wrong.'] });
            form.setValue('name', 'Ada');

            expect(form.getState().errors).toEqual({ 'blocks.0.title': ['Wrong.'] });
        });

        it('forgets a move that no change followed when a submit gets a 422', async () => {
            const form = createForm({
                fields: [{ name: 'name', type: 'text' }, ...blockFields],
                values: { name: '', blocks: [{ title: '' }, { title: 'Filled' }] },
                version: '1',
                onSubmit: () => {
                    throw problemError({
                        status: 422,
                        errors: { 'blocks.0.title': ['Wrong.'] },
                    });
                },
            });
            form.subscribe(() => undefined);

            // A move whose change didn't reach the store
            form.moveErrors('blocks', [1, 0]);
            expect(await form.submit()).toMatchObject({ status: 'invalid' });
            form.setValue('name', 'Ada');

            expect(form.getState().errors).toEqual({ 'blocks.0.title': ['Wrong.'] });
        });
    });

    it('goes into the conflict status on a 412, then reloads the current item', async () => {
        const current = {
            ...item,
            version: '5',
            status: 'published',
            title: { en: 'Theirs', fr: 'Les leurs' },
        };
        const form = setup({
            onSubmit: () => {
                throw problemError({ status: 412, current });
            },
        });
        form.setValue('title.en', 'Mine');
        expect(await form.submit()).toEqual({ status: 'conflict', current });
        expect(form.getState()).toMatchObject({
            status: 'conflict',
            conflict: { current },
            dirty: true,
        });

        expect(await form.resolveConflict('reload')).toBeNull();
        expect(form.getState()).toMatchObject({
            status: 'idle',
            conflict: null,
            version: '5',
            dirty: false,
            values: { title: { en: 'Theirs', fr: 'Les leurs' } },
        });
        expect(await form.resolveConflict('reload')).toBeNull();
    });

    it('overwrites the current version with the local changes', async () => {
        const current = { ...item, version: '5' };
        const onSubmit = vi
            .fn<(values: Record<string, unknown>, context: { version: string | null }) => unknown>()
            .mockImplementationOnce(() => {
                throw problemError({ status: 412, current });
            })
            .mockImplementationOnce((values) => ({ ...current, ...values, version: '6' }));
        const form = setup({ onSubmit });
        form.setValue('title.en', 'Mine');
        await form.submit();

        const result = await form.resolveConflict('overwrite');
        expect(result?.status).toBe('submitted');
        expect(onSubmit.mock.calls[1]?.[1].version).toBe('5');
        expect(form.getState()).toMatchObject({
            status: 'submitted',
            version: '6',
            values: { title: { en: 'Mine', fr: 'Accueil' } },
        });
    });

    it('keeps other errors for the caller', async () => {
        const failure = new Error('Network down');
        const form = setup({
            onSubmit: () => {
                throw failure;
            },
        });
        expect(await form.submit()).toEqual({ status: 'error', error: failure });
        expect(form.getState()).toMatchObject({ status: 'error', error: failure });
        form.reset();
        expect(form.getState()).toMatchObject({ status: 'idle', error: null });
    });

    it('submits once at a time', async () => {
        let resolve: (value: unknown) => void = () => undefined;
        const onSubmit = vi.fn(() => new Promise((done) => (resolve = done)));
        const form = setup({ onSubmit });
        const first = form.submit();
        const second = form.submit();
        expect(form.getState().status).toBe('submitting');
        resolve(null);
        expect(await first).toBe(await second);
        expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    it('keeps values typed while saving', async () => {
        let resolve: (value: unknown) => void = () => undefined;
        const form = setup({ onSubmit: () => new Promise((done) => (resolve = done)) });
        const submitting = form.submit();
        form.setValue('title.en', 'Typed meanwhile');
        resolve({ ...item, version: '4' });
        await submitting;
        expect(form.getState()).toMatchObject({
            version: '4',
            dirty: true,
            values: { title: { en: 'Typed meanwhile' } },
        });
    });

    describe('refresh', () => {
        const theirs: Item = { ...item, version: '4', title: { en: 'Theirs', fr: 'Les leurs' } };

        it('starts a form without changes over from a newer version', () => {
            const form = setup();
            form.refresh(theirs);
            expect(form.getState()).toMatchObject({
                version: '4',
                dirty: false,
                newer: null,
                values: { title: { en: 'Theirs', fr: 'Les leurs' } },
            });
        });

        it('ignores the version the form already has', () => {
            const form = setup();
            form.setValue('title.en', 'Mine');
            form.refresh({ ...item, title: { en: 'Other', fr: 'Autre' } });
            expect(form.getState()).toMatchObject({
                dirty: true,
                newer: null,
                values: { title: { en: 'Mine' } },
            });
        });

        it('keeps unsaved changes and holds the newer version, then reviews it as a conflict', async () => {
            const form = setup();
            form.setValue('title.en', 'Mine');
            form.refresh(theirs);
            expect(form.getState()).toMatchObject({
                version: '3',
                dirty: true,
                newer: theirs,
                status: 'idle',
                values: { title: { en: 'Mine', fr: 'Accueil' } },
            });

            form.reviewNewer();
            expect(form.getState()).toMatchObject({
                status: 'conflict',
                conflict: { current: theirs },
                newer: null,
            });
            await form.resolveConflict('reload');
            expect(form.getState()).toMatchObject({
                version: '4',
                dirty: false,
                values: { title: { en: 'Theirs', fr: 'Les leurs' } },
            });
        });

        it('saves the unsaved changes over the newer version', async () => {
            const onSubmit = vi.fn(
                (values: Record<string, unknown>, context: { version: string | null }) => ({
                    ...theirs,
                    ...values,
                    version: String(Number(context.version) + 1),
                }),
            );
            const form = setup({ onSubmit });
            form.setValue('title.en', 'Mine');
            form.refresh(theirs);
            form.reviewNewer();
            expect((await form.resolveConflict('overwrite'))?.status).toBe('submitted');
            expect(onSubmit.mock.calls[0]?.[1].version).toBe('4');
            expect(form.getState()).toMatchObject({ version: '5', dirty: false, newer: null });
        });

        it('compares a 412 without the current item with the newer version', async () => {
            const form = setup({
                onSubmit: () => {
                    throw problemError({ status: 412 });
                },
            });
            form.setValue('title.en', 'Mine');
            form.refresh(theirs);
            await form.submit();
            expect(form.getState()).toMatchObject({
                status: 'conflict',
                conflict: { current: theirs },
                newer: null,
            });
        });

        describe('of an item without a version', () => {
            const unversioned: Item = { ...item, version: null };

            function setupUnversioned() {
                return setup({
                    values: getItemValues(
                        unversioned,
                        fields.map((field) => field.name),
                    ),
                    version: null,
                    mode: 'update',
                });
            }

            it('starts a form without changes over from a new item object', () => {
                const form = setupUnversioned();
                form.refresh(unversioned);
                form.refresh({ ...unversioned, title: { en: 'Theirs', fr: 'Les leurs' } });
                expect(form.getState()).toMatchObject({
                    version: null,
                    dirty: false,
                    newer: null,
                    values: { title: { en: 'Theirs', fr: 'Les leurs' } },
                });
            });

            it('keeps unsaved changes, without a newer version to compare with', () => {
                const form = setupUnversioned();
                form.refresh(unversioned);
                form.setValue('title.en', 'Mine');
                form.refresh({ ...unversioned, title: { en: 'Theirs', fr: 'Les leurs' } });
                expect(form.getState()).toMatchObject({
                    version: null,
                    dirty: true,
                    newer: null,
                    status: 'idle',
                    values: { title: { en: 'Mine', fr: 'Accueil' } },
                });
            });
        });

        it('waits for a submit, and keeps what was typed meanwhile', async () => {
            let resolve: (value: unknown) => void = () => undefined;
            const form = setup({ onSubmit: () => new Promise((done) => (resolve = done)) });
            form.setValue('slug', 'saved');
            const submitting = form.submit();
            form.setValue('title.en', 'Typed meanwhile');
            const saved = { ...item, slug: 'saved', version: '4' };
            // The saved item reaches the cache before the submit returns
            form.refresh(saved);
            expect(form.getState()).toMatchObject({ status: 'submitting', newer: null });
            resolve(saved);
            await submitting;
            form.refresh(saved);
            expect(form.getState()).toMatchObject({
                version: '4',
                dirty: true,
                newer: null,
                values: { slug: 'saved', title: { en: 'Typed meanwhile' } },
                initialValues: { slug: 'saved', title: { en: 'Home' } },
            });
        });
    });

    it('reads and writes values through its store, and follows its changes', () => {
        const store = createLocalStore({ title: { en: 'Shared' } });
        const form = createForm({ fields, store, version: '1' });
        const listener = vi.fn();
        const unsubscribe = form.subscribe(listener);

        store.setValue('title.fr', 'Partagé');
        expect(listener).toHaveBeenCalled();
        expect(form.getState().values).toEqual({ title: { en: 'Shared', fr: 'Partagé' } });
        form.setValue('status', 'draft');
        expect(store.getValues()).toMatchObject({ status: 'draft' });
        unsubscribe();

        store.setValue('status', 'published');
        expect(form.getState().values.status).toBe('published');
    });

    it('takes new fields and locales', () => {
        const form = setup();
        const listener = vi.fn();
        form.subscribe(listener);
        form.setValue('title.fr', '');
        form.validate();
        expect(Object.keys(form.getState().errors)).toEqual(['title.fr']);
        listener.mockClear();
        form.setOptions({ locales: ['en'] });
        expect(listener).toHaveBeenCalledTimes(1);
        expect(form.getState().errors).toEqual({});
        form.setOptions({ locales: ['en'], fields: [...fields], onSubmit: () => undefined });
        expect(listener).toHaveBeenCalledTimes(1);
    });

    describe('hold', () => {
        it('waits for the release before it submits, with the value the field set', async () => {
            const onSubmit = vi.fn();
            const form = setup({ onSubmit });
            const release = form.hold('seo');
            expect(form.getState().held).toEqual(['seo']);

            const submitted = form.submit();
            await Promise.resolve();
            expect(onSubmit).not.toHaveBeenCalled();
            expect(form.getState().status).toBe('submitting');

            form.setValue('seo.description', 'Longer');
            release();
            expect(form.getState().held).toEqual([]);
            await expect(submitted).resolves.toMatchObject({ status: 'submitted' });
            expect(onSubmit).toHaveBeenCalledTimes(1);
            expect(onSubmit.mock.calls[0]?.[0]).toMatchObject({
                seo: { description: 'Longer' },
            });
        });

        it('waits for every hold, and releases each one once', async () => {
            const onSubmit = vi.fn();
            const form = setup({ onSubmit });
            const first = form.hold('seo');
            const second = form.hold('seo');
            const submitted = form.submit();
            first();
            first();
            await Promise.resolve();
            expect(form.getState().held).toEqual(['seo']);
            expect(onSubmit).not.toHaveBeenCalled();
            second();
            await submitted;
            expect(onSubmit).toHaveBeenCalledTimes(1);
        });

        it('submits at once when nothing holds it', async () => {
            const onSubmit = vi.fn();
            const form = setup({ onSubmit });
            form.hold('seo')();
            await form.submit();
            expect(onSubmit).toHaveBeenCalledTimes(1);
            expect(form.getState().held).toEqual([]);
        });

        it('cancels a submit that waits for the holds when the form is reset', async () => {
            const onSubmit = vi.fn();
            const form = setup({ onSubmit });
            const release = form.hold('seo');
            const submitted = form.submit();
            await Promise.resolve();
            expect(form.getState().status).toBe('submitting');

            form.reset();
            expect(form.getState().status).toBe('idle');
            await expect(submitted).resolves.toEqual({ status: 'cancelled' });

            // The release doesn't save the values that the reset brought back, and a new submit
            // waits for the hold again
            const again = form.submit();
            release();
            await again;
            expect(onSubmit).toHaveBeenCalledTimes(1);
            await Promise.resolve();
            expect(onSubmit).toHaveBeenCalledTimes(1);
        });
    });
});

describe('problem helpers', () => {
    it('find the problem of an error', () => {
        const problem = { type: 'about:blank', title: 'Nope.', status: 403 };
        expect(getProblem(problem)).toBe(problem);
        expect(getProblem(Object.assign(new Error(), { problem }))).toBe(problem);
        expect(getProblem(Object.assign(new Error(), { problem: 'nope' }))).toBeNull();
        expect(getProblem(new Error())).toBeNull();
        expect(getProblem(null)).toBeNull();
    });

    it('recognize items and read their values', () => {
        expect(isItem(item)).toBe(true);
        expect(isItem({ id: '1', version: null, abilities: {} })).toBe(true);
        expect(isItem({ id: 1, version: '1', abilities: {} })).toBe(false);
        expect(isItem('item')).toBe(false);
        expect(getItemValues(item, ['slug'])).toEqual({ slug: 'home' });
        expect(getItemValues(item)).not.toHaveProperty('id');
    });
});
