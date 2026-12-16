import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Component, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { renderField } from '../__fixtures__/render';
import { DefinitionField } from './DefinitionField';
import { FieldLoadError, lazyFieldEntry } from './lazy';
import type { FieldEntryProps } from './types';

function Entry({ field }: FieldEntryProps) {
    return <p>The {field.name} field</p>;
}

/** An error boundary as that of the forms: what failed, and a button that renders it again. */
class Boundary extends Component<{ children: ReactNode }, { error: unknown }> {
    override state: { error: unknown } = { error: null };

    static getDerivedStateFromError(error: unknown) {
        return { error };
    }

    override render() {
        if (this.state.error !== null) {
            return (
                <button type="button" onClick={() => this.setState({ error: null })}>
                    {this.state.error instanceof FieldLoadError ? 'Load again' : 'Broken'}
                </button>
            );
        }
        return this.props.children;
    }
}

describe('lazyFieldEntry', () => {
    it('shows the skeleton of the field while its code loads, then the field', async () => {
        let resolve: (entry: typeof Entry) => void = () => undefined;
        const LazyEntry = lazyFieldEntry(
            () =>
                new Promise((done) => {
                    resolve = done;
                }),
        );
        renderField(
            <LazyEntry
                field={{ name: 'chart', type: 'chart', label: 'Chart' }}
                path="chart"
                value={null}
                onChange={() => undefined}
            />,
        );
        expect(screen.getByRole('status')).toHaveTextContent('Loading…');
        expect(document.querySelector('[aria-busy="true"] .panneau-skeleton')).not.toBeNull();
        resolve(Entry);
        expect(await screen.findByText('The chart field')).toBeInTheDocument();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('loads the code again when the field is tried again after a failed load', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        // The first load fails, as in a page opened before its files were replaced on the server
        const load = vi
            .fn<() => Promise<typeof Entry>>()
            .mockRejectedValueOnce(new TypeError('Failed to fetch dynamically imported module'))
            .mockResolvedValue(Entry);
        const LazyEntry = lazyFieldEntry(load);
        renderField(
            <Boundary>
                <LazyEntry
                    field={{ name: 'chart', type: 'chart', label: 'Chart' }}
                    path="chart"
                    value={null}
                    onChange={() => undefined}
                />
            </Boundary>,
        );
        await userEvent.click(await screen.findByRole('button', { name: 'Load again' }));
        expect(await screen.findByText('The chart field')).toBeInTheDocument();
        expect(load).toHaveBeenCalledTimes(2);
    });

    it('keeps a failed load from starting another one by itself', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        const load = vi
            .fn<() => Promise<typeof Entry>>()
            .mockRejectedValue(new TypeError('Failed to fetch dynamically imported module'));
        const LazyEntry = lazyFieldEntry(load);
        renderField(
            <Boundary>
                <LazyEntry
                    field={{ name: 'chart', type: 'chart', label: 'Chart' }}
                    path="chart"
                    value={null}
                    onChange={() => undefined}
                />
            </Boundary>,
        );
        expect(await screen.findByRole('button', { name: 'Load again' })).toBeInTheDocument();
        expect(load).toHaveBeenCalledTimes(1);
    });

    it('loads the built-in types with heavy code on first use (#346)', async () => {
        renderField(
            <DefinitionField
                field={{ name: 'phone', type: 'tel', label: 'Phone' }}
                path="phone"
                value={null}
                onChange={() => undefined}
            />,
        );
        expect(await screen.findByRole('textbox', { name: 'Phone' })).toBeInTheDocument();
    });
});
