import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { withPanneauMessages } from '@panneau/intl';
import type { Field, Item } from '@panneau/protocol';
import { Button, Dialog } from '@panneau/ui';

import { Form } from './Form';
import { problemError, renderForm } from './__fixtures__/render';

const FIELDS: Field[] = [
    { name: 'name', type: 'text', label: 'Name', rules: [{ rule: 'required' }] },
    { name: 'email', type: 'email', label: 'Email', rules: [{ rule: 'email' }] },
    { name: 'bio', type: 'textarea', label: 'Bio', rules: [{ rule: 'max', value: 5 }] },
];

describe('Form without a definition', () => {
    it('renders fields in order and submits their values', async () => {
        const onSubmit = vi.fn();
        const onSubmitted = vi.fn();
        renderForm(<Form fields={FIELDS} onSubmit={onSubmit} onSubmitted={onSubmitted} />);
        const textboxes = screen.getAllByRole('textbox');
        expect(textboxes.map((input) => input.getAttribute('name'))).toEqual([
            'name',
            'email',
            'bio',
        ]);
        await userEvent.type(screen.getByRole('textbox', { name: /Name/ }), 'Ada');
        expect(screen.getByRole('status')).toHaveTextContent('Unsaved changes');
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        await waitFor(() => expect(onSubmitted).toHaveBeenCalled());
        expect(onSubmit).toHaveBeenCalledWith(
            { name: 'Ada' },
            expect.objectContaining({ mode: 'create', version: null, changes: { name: 'Ada' } }),
        );
        expect(await screen.findByText('Saved')).toBeInTheDocument();
        expect(screen.queryByText('Unsaved changes')).not.toBeInTheDocument();
    });

    it('shows client errors, a summary, and focuses the first invalid field', async () => {
        const onSubmit = vi.fn();
        renderForm(
            <Form
                fields={FIELDS}
                values={{ email: 'nope', bio: 'Too long' }}
                onSubmit={onSubmit}
            />,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        expect(onSubmit).not.toHaveBeenCalled();
        const summary = await screen.findByRole('alert');
        expect(summary).toHaveTextContent('3 errors prevent saving');
        expect(
            within(summary)
                .getAllByRole('listitem')
                .map((item) => item.textContent),
        ).toEqual([
            'Name: This field is required.',
            'Email: This value must be an email address.',
            'Bio: At most 5 characters.',
        ]);
        const name = screen.getByRole('textbox', { name: /Name/ });
        await waitFor(() => expect(name).toHaveFocus());
        expect(name).toHaveAccessibleDescription('This field is required.');
        await userEvent.type(name, 'Ada');
        expect(name).not.toHaveAttribute('aria-invalid');
        expect(summary).toHaveTextContent('2 errors prevent saving');
        await userEvent.click(within(summary).getByRole('button', { name: 'Bio' }));
        await waitFor(() => expect(screen.getByRole('textbox', { name: 'Bio' })).toHaveFocus());
    });

    it('shows the locale of the first error, and marks the locales in error', async () => {
        renderForm(
            <Form
                fields={[
                    {
                        name: 'title',
                        type: 'text',
                        label: 'Title',
                        localized: true,
                        rules: [{ rule: 'required' }],
                    },
                ]}
                locales={['en', 'fr']}
                values={{ title: { en: 'Summer' } }}
                onSubmit={vi.fn()}
            />,
        );
        const title = screen.getByRole('group', { name: 'Title' });
        expect(within(title).queryByRole('textbox', { name: 'French' })).toBeNull();
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        const french = await within(title).findByRole('textbox', { name: 'French' });
        await waitFor(() => expect(french).toHaveFocus());
        expect(within(title).getByRole('radio', { name: 'French, has errors' })).toBeChecked();
        expect(within(title).queryByRole('textbox', { name: 'English' })).toBeNull();
    });

    it('saves a localized field required in some locales without the others', async () => {
        const onSubmit = vi.fn();
        renderForm(
            <Form
                fields={[
                    {
                        name: 'title',
                        type: 'text',
                        label: 'Title',
                        localized: true,
                        rules: [{ rule: 'required', locales: ['fr'] }],
                    },
                ]}
                locales={['fr', 'en']}
                values={{ title: { fr: 'Été' } }}
                onSubmit={onSubmit}
            />,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        await waitFor(() => expect(onSubmit).toHaveBeenCalled());
        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('lists the errors of a localized field in the order of the locales', async () => {
        renderForm(
            <Form
                fields={[
                    {
                        name: 'title',
                        type: 'text',
                        label: 'Title',
                        localized: true,
                        rules: [{ rule: 'required' }],
                    },
                ]}
                locales={['fr', 'en']}
                onSubmit={vi.fn()}
            />,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        const summary = await screen.findByRole('alert');
        expect(
            within(summary)
                .getAllByRole('listitem')
                .map((item) => item.textContent),
        ).toEqual(['Title (fr): This field is required.', 'Title (en): This field is required.']);
        await waitFor(() => expect(screen.getByRole('textbox', { name: 'French' })).toHaveFocus());
    });

    it('lists the errors of nested fields by locale, by block type and by part', async () => {
        renderForm(
            <Form
                fields={[
                    {
                        name: 'blocks',
                        type: 'repeater',
                        label: 'Blocks',
                        types: [
                            {
                                id: 'quote',
                                label: 'Quote',
                                fields: [{ name: 'body', type: 'text', label: 'Quote' }],
                            },
                            {
                                id: 'text',
                                label: 'Text',
                                fields: [
                                    {
                                        name: 'body',
                                        type: 'text',
                                        label: 'Text',
                                        localized: true,
                                        rules: [{ rule: 'required' }],
                                    },
                                ],
                            },
                        ],
                    },
                    {
                        name: 'venue',
                        type: 'address',
                        label: 'Venue',
                        settings: { countries: ['CA'] },
                    },
                ]}
                values={{
                    blocks: [{ type: 'text' }],
                    venue: { street: '1 Main', city: 'Montreal', country: 'CA', postalCode: '1' },
                }}
                locales={['fr', 'en']}
                onSubmit={vi.fn()}
            />,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        const summary = await screen.findByRole('alert');
        expect(
            within(summary)
                .getAllByRole('listitem')
                .map((item) => item.textContent.split(':')[0]),
        ).toEqual(['Blocks › 1 › Text (fr)', 'Blocks › 1 › Text (en)', 'Venue › Postal code']);
    });

    it('shows the inputs of a localized field whose condition holds', async () => {
        renderForm(
            <Form
                fields={[
                    { name: 'published', type: 'boolean', label: 'Published' },
                    {
                        name: 'title',
                        type: 'text',
                        label: 'Title',
                        localized: true,
                        visibleWhen: { field: 'published', equals: true },
                    },
                ]}
                locales={['fr', 'en']}
                values={{ published: true, title: { fr: 'Bonjour', en: 'Hello' } }}
                onSubmit={vi.fn()}
            />,
        );
        const title = screen.getByRole('group', { name: 'Title' });
        expect(within(title).getByRole('textbox', { name: 'French' })).toHaveValue('Bonjour');
        await userEvent.click(within(title).getByRole('radio', { name: 'English' }));
        expect(within(title).getByRole('textbox', { name: 'English' })).toHaveValue('Hello');
        await userEvent.click(screen.getByRole('checkbox', { name: 'Published' }));
        expect(screen.queryByRole('group', { name: 'Title' })).toBeNull();
        expect(screen.queryByRole('textbox')).toBeNull();
    });

    it('shows the inputs of a localized field of a block whose condition holds', async () => {
        renderForm(
            <Form
                fields={[
                    {
                        name: 'blocks',
                        type: 'repeater',
                        label: 'Blocks',
                        types: [
                            {
                                id: 'text',
                                label: 'Text',
                                fields: [
                                    { name: 'titled', type: 'boolean', label: 'Titled' },
                                    {
                                        name: 'title',
                                        type: 'text',
                                        label: 'Title',
                                        localized: true,
                                        visibleWhen: { field: 'titled', equals: true },
                                    },
                                ],
                            },
                        ],
                    },
                ]}
                locales={['fr', 'en']}
                values={{ blocks: [{ type: 'text', titled: true, title: { fr: 'Bonjour' } }] }}
                onSubmit={vi.fn()}
            />,
        );
        // The repeater loads its code first
        await screen.findByRole('checkbox', { name: 'Titled', hidden: true });
        await userEvent.click(screen.getByRole('button', { name: /Text/, expanded: false }));
        const title = screen.getByRole('group', { name: 'Title' });
        expect(within(title).getByRole('textbox', { name: 'French' })).toHaveValue('Bonjour');
        await userEvent.click(screen.getByRole('checkbox', { name: 'Titled' }));
        expect(screen.queryByRole('group', { name: 'Title' })).toBeNull();
    });

    it('lays out short fields that no layout places side by side', () => {
        renderForm(<Form fields={FIELDS} layout={[{ type: 'field', name: 'bio' }]} />);
        // The layout places the bio; the others flow after it.
        const bio = screen.getByRole('textbox', { name: 'Bio' });
        const name = screen.getByRole('textbox', { name: /Name/ });
        expect(bio.compareDocumentPosition(name) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        expect(name.closest('[data-panneau-path]')?.parentElement?.parentElement).toBe(
            screen.getByRole('textbox', { name: 'Email' }).closest('[data-panneau-path]')
                ?.parentElement?.parentElement,
        );
    });

    it('saves without the required fields of a hidden section (decision 0098)', async () => {
        const onSubmit = vi.fn();
        renderForm(
            <Form
                fields={[
                    { name: 'title', type: 'text', label: 'Title' },
                    { name: 'event', type: 'boolean', label: 'Event' },
                    {
                        name: 'starts_on',
                        type: 'date',
                        label: 'Starts on',
                        rules: [{ rule: 'required' }],
                    },
                ]}
                layout={[
                    { type: 'field', name: 'title' },
                    { type: 'field', name: 'event' },
                    {
                        type: 'section',
                        label: 'Dates',
                        visibleWhen: { field: 'event', equals: true },
                        children: [{ type: 'field', name: 'starts_on' }],
                    },
                ]}
                values={{ title: 'News' }}
                onSubmit={onSubmit}
            />,
        );
        expect(screen.queryByText('Starts on')).not.toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
        // Shown, the section's field is required
        await userEvent.click(screen.getByRole('checkbox', { name: 'Event' }));
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        expect(await screen.findByRole('alert')).toHaveTextContent('1 error prevents saving');
        expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    it('saves a required file chosen without direct uploads', async () => {
        const onSubmit = vi.fn();
        const onSubmitted = vi.fn();
        const { container } = renderForm(
            <Form
                fields={[
                    { name: 'file', type: 'file', label: 'File', rules: [{ rule: 'required' }] },
                ]}
                onSubmit={onSubmit}
                onSubmitted={onSubmitted}
            />,
        );
        const chosen = new File(['png'], 'photo.png', { type: 'image/png' });
        // The file field loads its code first
        const input = await waitFor(() => {
            const found = container.querySelector<HTMLInputElement>('input[type="file"]');
            if (found === null) {
                throw new Error('No file input.');
            }
            return found;
        });
        await userEvent.upload(input, chosen);
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        await waitFor(() => expect(onSubmitted).toHaveBeenCalled());
        expect(screen.queryByText('This field is required.')).not.toBeInTheDocument();
        expect(onSubmit).toHaveBeenCalledWith(
            { file: chosen },
            expect.objectContaining({ mode: 'create' }),
        );
    });

    it('marks a field required in the mode of its rule only, inferred from the version', async () => {
        const fields: Field[] = [
            {
                name: 'password',
                type: 'text',
                label: 'Password',
                settings: { secret: true },
                rules: [{ rule: 'required', mode: 'create' }],
            },
        ];
        const onSubmit = vi.fn();
        // Without a mode or a version, the form creates an item
        const { unmount } = renderForm(<Form fields={fields} onSubmit={onSubmit} />);
        expect(screen.getByLabelText(/Password/)).toBeRequired();
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Password: This field is required.',
        );
        unmount();

        const onSubmitted = vi.fn();
        renderForm(
            <Form
                fields={fields}
                version="1"
                values={{ password: 'secret' }}
                onSubmit={onSubmit}
                onSubmitted={onSubmitted}
            />,
        );
        expect(screen.getByLabelText(/Password/)).not.toBeRequired();
        await userEvent.clear(screen.getByLabelText(/Password/));
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        await waitFor(() => expect(onSubmitted).toHaveBeenCalled());
    });

    it('shows client errors of a field once it lost focus', async () => {
        renderForm(<Form fields={FIELDS} />);
        const name = screen.getByRole('textbox', { name: /Name/ });
        await userEvent.click(name);
        expect(name).not.toHaveAttribute('aria-invalid');
        await userEvent.tab();
        expect(name).toHaveAttribute('aria-invalid', 'true');
    });

    // The entries of the address and link fields load on first use (#346). Their first `import()`
    // can take seconds on a busy runner (#457): it happens in a hook, with its own timeout, and not
    // in the 5 s of the test below.
    beforeAll(async () => {
        await Promise.all([import('@panneau/fields/address'), import('@panneau/fields/link')]);
    });

    it('shows the errors of the parts of an address and a link under their inputs', async () => {
        const onSubmit = vi.fn();
        renderForm(
            <Form
                fields={[
                    { name: 'venue', type: 'address', label: 'Venue' },
                    { name: 'cta', type: 'link', label: 'Button', settings: { types: ['email'] } },
                ]}
                values={{
                    venue: { city: 'Montréal', postalCode: '12345', country: 'CA' },
                    cta: { type: 'email', url: 'mailto:nope' },
                }}
                onSubmit={onSubmit}
            />,
        );
        await userEvent.click(await screen.findByRole('button', { name: 'Save' }));
        expect(onSubmit).not.toHaveBeenCalled();
        const summary = await screen.findByRole('alert');
        expect(summary).toHaveTextContent('3 errors prevent saving');
        await waitFor(() =>
            expect(
                screen.getByRole('textbox', { name: /Postal code/ }),
            ).toHaveAccessibleDescription('This value must be a postal code of its country.'),
        );
        expect(screen.getByRole('textbox', { name: /^Address/ })).toHaveAccessibleDescription(
            'This field is required.',
        );
        expect(screen.getByRole('textbox', { name: /Email address/ })).toHaveAccessibleDescription(
            'This value must be an email address.',
        );
        expect(screen.getByRole('group', { name: 'Venue' })).not.toHaveAccessibleDescription();
    });

    it('shows the errors of the server, by path', async () => {
        const onSubmit = vi.fn(async () => {
            throw problemError({
                status: 422,
                errors: { email: ['This email is already used.'] },
            });
        });
        renderForm(
            <Form
                fields={FIELDS}
                values={{ name: 'Ada', email: 'ada@example.com' }}
                onSubmit={onSubmit}
            />,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        const email = screen.getByRole('textbox', { name: 'Email' });
        await waitFor(() =>
            expect(email).toHaveAccessibleDescription('This email is already used.'),
        );
        await userEvent.type(email, 'x');
        expect(email).not.toHaveAttribute('aria-invalid');
    });

    it('moves the errors of the server with the items of a repeater', async () => {
        const onSubmit = vi.fn(async () => {
            throw problemError({
                status: 422,
                errors: {
                    'blocks.0.title': ['The first title is wrong.'],
                    'blocks.1.title': ['The second title is wrong.'],
                },
            });
        });
        renderForm(
            <Form
                fields={[
                    {
                        name: 'blocks',
                        type: 'repeater',
                        label: 'Blocks',
                        fields: [{ name: 'title', type: 'text', label: 'Title' }],
                    },
                ]}
                layout={[
                    {
                        type: 'section',
                        label: 'Content',
                        collapsible: true,
                        children: [{ type: 'field', name: 'blocks' }],
                    },
                ]}
                values={{ blocks: [{ title: '' }, { title: '' }] }}
                onSubmit={onSubmit}
            />,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        const summary = await screen.findByRole('alert');
        expect(summary).toHaveTextContent('2 errors prevent saving');
        expect(screen.getByRole('button', { name: /^Content/ })).toHaveAccessibleName(
            'Content 2 errors',
        );

        await userEvent.click(screen.getByRole('button', { name: 'Remove item 1' }));
        await waitFor(() => expect(summary).toHaveTextContent('1 error prevents saving'));
        expect(
            within(summary)
                .getAllByRole('listitem')
                .map((item) => item.textContent),
        ).toEqual([expect.stringContaining('The second title is wrong.')]);
        expect(screen.getByRole('button', { name: /^Content/ })).toHaveAccessibleName(
            'Content 1 error',
        );
        expect(screen.getByRole('textbox', { name: /Title/ })).toHaveAccessibleDescription(
            'The second title is wrong.',
        );
    }, 20_000);

    it('shows a network error with a retry', async () => {
        const onSubmit = vi
            .fn()
            .mockRejectedValueOnce(new Error('Failed to fetch'))
            .mockResolvedValueOnce(undefined);
        renderForm(<Form fields={FIELDS} values={{ name: 'Ada' }} onSubmit={onSubmit} />);
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        const alerts = await screen.findAllByText('The changes could not be saved.');
        expect(alerts.length).toBeGreaterThan(0);
        expect(screen.getByText('Failed to fetch')).toBeInTheDocument();
        await userEvent.click(
            screen.getAllByRole('button', { name: 'Try again' })[0] as HTMLElement,
        );
        await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2));
        expect(await screen.findByText('Saved')).toBeInTheDocument();
    });

    it('says "Saved" in its footer, not in a toast, until the values change', async () => {
        const onSubmit = vi.fn().mockResolvedValue(undefined);
        renderForm(<Form fields={FIELDS} values={{ name: 'Ada' }} onSubmit={onSubmit} />);
        await userEvent.type(screen.getByRole('textbox', { name: /Name/ }), ' L.');
        expect(screen.getByRole('status')).toHaveTextContent('Unsaved changes');
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Saved'));
        expect(screen.queryByRole('region', { name: 'Notifications' })).not.toBeInTheDocument();
        await userEvent.type(screen.getByRole('textbox', { name: /Name/ }), '!');
        expect(screen.getByRole('status')).toHaveTextContent('Unsaved changes');
    });

    it('doesn’t say "Unsaved changes" while it saves them, and says it again for later edits', async () => {
        let release: () => void = () => undefined;
        const onSubmit = vi.fn(() => new Promise<void>((resolve) => (release = () => resolve())));
        renderForm(<Form fields={FIELDS} values={{ name: 'Ada' }} onSubmit={onSubmit} />);
        const name = screen.getByRole('textbox', { name: /Name/ });
        await userEvent.type(name, ' L.');
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
        expect(screen.getByRole('status')).not.toHaveTextContent('Unsaved changes');
        // Typed while saving: unsaved once the save ends
        await userEvent.type(name, '!');
        act(() => release());
        await waitFor(() =>
            expect(screen.getByRole('status')).toHaveTextContent('Unsaved changes'),
        );
    });

    it('says "Saved" when it starts over from the item it just saved', () => {
        renderForm(<Form fields={FIELDS} values={{ name: 'Ada' }} saved />);
        expect(screen.getByRole('status')).toHaveTextContent('Saved');
    });

    it('says "Saved" in a toast when it has no footer', async () => {
        renderForm(
            <>
                <Form
                    id="headless"
                    fields={FIELDS}
                    values={{ name: 'Ada' }}
                    submitLabel={null}
                    onSubmit={vi.fn().mockResolvedValue(undefined)}
                />
                <button type="submit" form="headless">
                    Save elsewhere
                </button>
            </>,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Save elsewhere' }));
        expect(await screen.findByRole('alertdialog')).toHaveTextContent('Saved');
    });

    it('translates rule messages and the UI', async () => {
        renderForm(<Form fields={FIELDS} />, {
            locale: 'fr',
            messages: withPanneauMessages('fr'),
        });
        await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
        expect(await screen.findByRole('alert')).toHaveTextContent(
            '1 erreur empêche l’enregistrement',
        );
        expect(screen.getByRole('textbox', { name: /Name/ })).toHaveAccessibleDescription(
            'Ce champ est obligatoire.',
        );
    });

    it('can hide the submit button, and add actions', () => {
        renderForm(
            <Form
                fields={FIELDS}
                submitLabel={null}
                actions={<button type="button">Cancel</button>}
            />,
        );
        expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    });

    it('submits only itself when it is in a dialog of another form', async () => {
        const outer = vi.fn();
        const inner = vi.fn();
        // The dialog renders in a portal: React still bubbles its events through it (#146).
        renderForm(
            <Form
                fields={[{ name: 'name', type: 'text', label: 'Name' }]}
                onSubmit={outer}
                aria-label="Project"
                actions={
                    <Dialog title="New key" isOpen>
                        <Form
                            fields={[{ name: 'key', type: 'text', label: 'Key' }]}
                            onSubmit={inner}
                            submitLabel="Create the key"
                        />
                    </Dialog>
                }
            />,
        );
        await userEvent.click(await screen.findByRole('button', { name: 'Create the key' }));
        await waitFor(() => expect(inner).toHaveBeenCalledTimes(1));
        expect(outer).not.toHaveBeenCalled();
    });
});

describe('Form with an item', () => {
    const ITEM: Item = { id: '1', version: '1', abilities: { update: true }, name: 'Ada' };

    /** A form whose item someone else saves, as a refetch brings it. */
    function Harness() {
        const [item, setItem] = useState(ITEM);
        return (
            <>
                <Button onPress={() => setItem({ ...item, version: '2', name: 'Ada King' })}>
                    Save elsewhere
                </Button>
                <Form
                    fields={FIELDS}
                    values={{ name: ITEM.name }}
                    version={ITEM.version}
                    item={item}
                />
            </>
        );
    }

    it('takes a newer version of the item without unsaved changes', async () => {
        renderForm(<Harness />);
        const name = screen.getByRole('textbox', { name: /Name/ });
        await userEvent.click(screen.getByRole('button', { name: 'Save elsewhere' }));
        expect(name).toHaveValue('Ada King');
        expect(screen.queryByText('A newer version of this item was saved')).toBeNull();
    });

    it('keeps unsaved changes over a newer version, and compares them with it', async () => {
        renderForm(<Harness />);
        const name = screen.getByRole('textbox', { name: /Name/ });
        await userEvent.type(name, ' Lovelace');
        await userEvent.click(screen.getByRole('button', { name: 'Save elsewhere' }));
        expect(name).toHaveValue('Ada Lovelace');
        const notice = screen
            .getByText('A newer version of this item was saved')
            .closest<HTMLElement>('[role="status"]');
        if (notice === null) {
            throw new Error('The notice is not a status');
        }
        await userEvent.click(within(notice).getByRole('button', { name: 'Compare' }));
        const dialog = await screen.findByRole('alertdialog', {
            name: 'Someone else saved this item',
        });
        await userEvent.click(within(dialog).getByRole('button', { name: 'Save mine anyway' }));
        await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
        expect(name).toHaveValue('Ada Lovelace');
        expect(screen.queryByText('A newer version of this item was saved')).toBeNull();
    });
});
