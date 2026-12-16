import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { PanneauRoot } from '../root/PanneauRoot';
import { type OptionValue, Select, type SelectOption } from './Select';

const OPTIONS: SelectOption[] = [
    { value: 'draft', label: 'Draft' },
    { value: 'published', label: 'Published', description: 'Visible on the site' },
    { value: 'archived', label: 'Archived', disabled: true },
];

describe('Select', () => {
    it('picks an option', async () => {
        const onChange = vi.fn();
        render(
            <PanneauRoot>
                <Select label="Status" options={OPTIONS} value={null} onChange={onChange} />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: /Status/ }));
        const listbox = await screen.findByRole('listbox');
        expect(within(listbox).getByRole('option', { name: /Archived/ })).toHaveAttribute(
            'aria-disabled',
            'true',
        );
        await userEvent.click(within(listbox).getByRole('option', { name: /Published/ }));
        expect(onChange).toHaveBeenCalledWith('published');
    });

    it('shows the selected option, and can be emptied unless required', async () => {
        function Controlled() {
            const [value, setValue] = useState<OptionValue | null>('draft');
            return <Select label="Status" options={OPTIONS} value={value} onChange={setValue} />;
        }
        render(
            <PanneauRoot>
                <Controlled />
            </PanneauRoot>,
        );
        const trigger = screen.getByRole('button', { name: /Status/ });
        expect(trigger).toHaveTextContent('Draft');
        await userEvent.click(trigger);
        await userEvent.click(await screen.findByRole('option', { name: 'Select…' }));
        expect(trigger).toHaveTextContent('Select…');
    });

    it('uses its placeholder only when the prop is left out, as a default value', () => {
        render(
            <PanneauRoot>
                <Select label="Left out" options={OPTIONS} />
                <Select label="Own" options={OPTIONS} placeholder="Pick a status" />
                {/* A JavaScript caller can pass null: it is kept, as a default value keeps it. */}
                <Select label="Null" options={OPTIONS} placeholder={null as unknown as string} />
            </PanneauRoot>,
        );
        expect(screen.getByRole('button', { name: /Left out/ })).toHaveTextContent('Select…');
        expect(screen.getByRole('button', { name: /Own/ })).toHaveTextContent('Pick a status');
        expect(screen.getByRole('button', { name: /Null/ })).not.toHaveTextContent('Select…');
    });

    it('has no empty option when required', async () => {
        render(
            <PanneauRoot>
                <Select label="Status" options={OPTIONS} isRequired />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: /Status/ }));
        expect(await screen.findAllByRole('option')).toHaveLength(3);
    });

    it('keeps the type of values', async () => {
        const onChange = vi.fn();
        render(
            <PanneauRoot>
                <Select
                    label="Featured"
                    options={[
                        { value: true, label: 'Yes' },
                        { value: false, label: 'No' },
                    ]}
                    onChange={onChange}
                />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: /Featured/ }));
        await userEvent.click(await screen.findByRole('option', { name: 'No' }));
        expect(onChange).toHaveBeenCalledWith(false);
    });

    it('selects several values with multiple', async () => {
        function Controlled({ onChange }: { onChange: (value: OptionValue[]) => void }) {
            const [value, setValue] = useState<OptionValue[]>(['draft']);
            return (
                <Select
                    multiple
                    label="Statuses"
                    options={OPTIONS}
                    value={value}
                    onChange={(next) => {
                        setValue(next);
                        onChange(next);
                    }}
                />
            );
        }
        const onChange = vi.fn();
        render(
            <PanneauRoot>
                <Controlled onChange={onChange} />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: /Statuses/ }));
        await userEvent.click(await screen.findByRole('option', { name: /Published/ }));
        expect(onChange).toHaveBeenLastCalledWith(['draft', 'published']);
    });

    it('shows the selected option its own way, with its prefix hidden from assistive technologies', async () => {
        const countries: SelectOption[] = [
            { value: 'CA', label: 'Canada +1', prefix: '🇨🇦' },
            { value: 'FR', label: 'France +33', prefix: '🇫🇷' },
        ];
        render(
            <PanneauRoot>
                <Select
                    aria-label="Country"
                    appearance="bare"
                    options={countries}
                    value="CA"
                    renderValue={(option) => `+${option.label.split('+')[1] ?? ''}`}
                    isRequired
                />
            </PanneauRoot>,
        );
        const trigger = screen.getByRole('button', { name: /Country/ });
        expect(trigger).toHaveTextContent('🇨🇦+1');
        expect(trigger).not.toHaveTextContent('Canada');
        expect(within(trigger).getByText('🇨🇦')).toHaveAttribute('aria-hidden', 'true');
        await userEvent.click(trigger);
        const option = await screen.findByRole('option', { name: 'France +33' });
        expect(option).toHaveTextContent('🇫🇷');
    });

    it('marks the selected option with a check at its end, with nothing before the labels', async () => {
        render(
            <PanneauRoot>
                <Select label="Status" options={OPTIONS} value="published" />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: /Status/ }));
        const selected = await screen.findByRole('option', { name: /Published/ });
        const draft = screen.getByRole('option', { name: /Draft/ });
        const empty = screen.getByRole('option', { name: 'Select…' });
        // The label comes first, the check last: an option not chosen keeps no gutter before it
        expect(selected.firstElementChild).toHaveTextContent('Published');
        expect(selected.lastElementChild?.querySelector('svg')).not.toBeNull();
        expect(draft.firstElementChild).toHaveTextContent('Draft');
        expect(draft.querySelector('svg')).toBeNull();
        expect(empty.firstElementChild).toHaveTextContent('Select…');
    });

    it('shows its errors', () => {
        render(<Select label="Status" options={OPTIONS} errors={['Pick a status.']} />);
        expect(screen.getByText('Pick a status.')).toBeInTheDocument();
    });

    it('marks its box as invalid, as a text input', () => {
        const { rerender } = render(<Select label="Status" options={OPTIONS} />);
        const trigger = screen.getByRole('button', { name: /Status/ });
        expect(trigger).not.toHaveAttribute('data-invalid');
        rerender(<Select label="Status" options={OPTIONS} errors={['Pick a status.']} />);
        expect(trigger).toHaveAttribute('data-invalid', 'true');
    });

    it('shows its value read-only, without opening its list', async () => {
        const onChange = vi.fn();
        render(
            <PanneauRoot>
                <Select
                    label="Status"
                    options={OPTIONS}
                    value="draft"
                    onChange={onChange}
                    isReadOnly
                />
            </PanneauRoot>,
        );
        const button = screen.getByRole('button', { name: /Status/ });
        expect(button).toHaveTextContent('Draft');
        expect(button).toBeDisabled();
        // Drawn as read-only rather than faded as a disabled control
        expect(button).toHaveAttribute('data-readonly', 'true');
        await userEvent.click(button);
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
});
