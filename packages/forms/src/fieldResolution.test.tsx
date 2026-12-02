import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PanneauProvider, definePlugin } from '@panneau/core';
import { DefinitionField, type FieldEntryProps, FieldsProvider } from '@panneau/fields';
import type { Field } from '@panneau/protocol';

import { Form } from './Form';
import { renderForm } from './__fixtures__/render';

const TITLE: Field = { name: 'title', type: 'text', label: 'Title' };

function named(name: string) {
    return function Entry({ field }: FieldEntryProps) {
        return <p>{`${name}: ${field.name}`}</p>;
    };
}

/** The field alone, then in a form, inside the same providers. */
function InAndOutOfAForm({
    components,
}: {
    components?: Record<string, ReturnType<typeof named>>;
}) {
    return (
        <>
            <DefinitionField field={TITLE} path="title" value="" onChange={() => undefined} />
            <Form fields={[TITLE]} {...(components !== undefined ? { components } : {})} />
        </>
    );
}

// Issue #556: one precedence for field entries, inside and outside forms
describe('field resolution', () => {
    it('renders a built-in type registered on an outer FieldsProvider the same inside a form', () => {
        renderForm(
            <FieldsProvider components={{ text: named('Outer') }}>
                <InAndOutOfAForm />
            </FieldsProvider>,
        );
        expect(screen.getAllByText('Outer: title')).toHaveLength(2);
        expect(screen.queryByRole('textbox', { name: 'Title' })).not.toBeInTheDocument();
    });

    it('prefers an outer FieldsProvider to a plugin', () => {
        const plugin = definePlugin({ id: 'test.text', fields: { text: named('Plugin') } });
        renderForm(
            <PanneauProvider plugins={[plugin]}>
                <FieldsProvider components={{ text: named('Outer') }}>
                    <InAndOutOfAForm />
                </FieldsProvider>
            </PanneauProvider>,
        );
        expect(screen.getAllByText('Outer: title')).toHaveLength(2);
        expect(screen.queryByText('Plugin: title')).not.toBeInTheDocument();
    });

    it('prefers the components of the form to an outer FieldsProvider', () => {
        renderForm(
            <FieldsProvider components={{ text: named('Outer') }}>
                <InAndOutOfAForm components={{ text: named('Form') }} />
            </FieldsProvider>,
        );
        expect(screen.getByText('Outer: title')).toBeInTheDocument();
        expect(screen.getByText('Form: title')).toBeInTheDocument();
    });

    it('prefers a plugin to a built-in type in a form', () => {
        const plugin = definePlugin({ id: 'test.text', fields: { text: named('Plugin') } });
        renderForm(
            <PanneauProvider plugins={[plugin]}>
                <Form fields={[TITLE]} />
            </PanneauProvider>,
        );
        expect(screen.getByText('Plugin: title')).toBeInTheDocument();
    });

    it('falls back to the built-in type in a form', () => {
        renderForm(<Form fields={[TITLE]} />);
        expect(screen.getByRole('textbox', { name: 'Title' })).toBeInTheDocument();
    });
});
