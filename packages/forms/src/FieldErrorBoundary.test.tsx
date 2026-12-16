import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { PanneauProvider, definePlugin } from '@panneau/core';
import { lazyFieldEntry } from '@panneau/fields';

import { Form } from './Form';
import { renderForm } from './__fixtures__/render';

describe('field error boundaries', () => {
    it('keeps a broken field from breaking the form', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        let broken = true;
        const plugin = definePlugin({
            id: 'broken',
            fields: {
                map: () => {
                    if (broken) {
                        throw new Error('No map');
                    }
                    return <p>Map</p>;
                },
            },
        });
        renderForm(
            <PanneauProvider plugins={[plugin]}>
                <Form
                    fields={[
                        { name: 'place', type: 'map', label: 'Place' },
                        { name: 'title', type: 'text', label: 'Title' },
                    ]}
                />
            </PanneauProvider>,
        );
        expect(screen.getByText('The field “Place” can’t be displayed.')).toBeInTheDocument();
        await userEvent.type(screen.getByRole('textbox', { name: 'Title' }), 'Still works');
        expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue('Still works');
        broken = false;
        await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
        expect(screen.getByText('Map')).toBeInTheDocument();
    });

    it('loads again a field whose code failed to load', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        // A page opened before its files were replaced on the server, then a load that works
        const load = vi
            .fn<() => Promise<() => ReactNode>>()
            .mockRejectedValueOnce(new TypeError('Failed to fetch dynamically imported module'))
            .mockResolvedValue(() => <p>Map</p>);
        const plugin = definePlugin({ id: 'lazy', fields: { map: lazyFieldEntry(load) } });
        renderForm(
            <PanneauProvider plugins={[plugin]}>
                <Form fields={[{ name: 'place', type: 'map', label: 'Place' }]} />
            </PanneauProvider>,
        );
        expect(
            await screen.findByText(
                'The field “Place” couldn’t be loaded. Try again, or reload the page: unsaved changes will be lost.',
            ),
        ).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Reload the page' })).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
        expect(await screen.findByText('Map')).toBeInTheDocument();
        expect(load).toHaveBeenCalledTimes(2);
    });
});
