import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { Flow as FlowDefinition, FlowRun } from '@panneau/protocol';

import { problemError, renderForm } from '../__fixtures__/render';
import { Flow, type FlowSource, type FlowStepComponentProps } from './Flow';

const FLOW: FlowDefinition = {
    id: 'new-edition',
    label: 'New edition',
    steps: [
        {
            id: 'edition',
            label: 'Year and dates',
            fields: [{ name: 'year', type: 'text', label: 'Year', rules: [{ rule: 'required' }] }],
        },
        {
            id: 'selection',
            label: 'Selection',
            description: 'The selection of that year.',
            fields: [{ name: 'title', type: 'text', label: 'Title' }],
            submitLabel: 'Create the selection',
        },
        {
            id: 'films',
            label: 'Films',
            optional: true,
            fields: [{ name: 'films', type: 'text', label: 'Films' }],
        },
    ],
};

const START: FlowRun = {
    id: 'run-1',
    flow: 'new-edition',
    status: 'open',
    step: 'edition',
    steps: [
        { id: 'edition', status: null, values: {} },
        { id: 'selection', status: null },
        { id: 'films', status: null },
    ],
};

const AT_SELECTION: FlowRun = {
    ...START,
    step: 'selection',
    updatedAt: '2',
    steps: [
        { id: 'edition', status: 'done', values: { year: '2027' } },
        { id: 'selection', status: null, values: { title: 'Selection 2027' } },
        { id: 'films', status: null },
    ],
};

const AT_FILMS: FlowRun = {
    ...START,
    step: 'films',
    updatedAt: '3',
    steps: [
        { id: 'edition', status: 'done', values: { year: '2027' } },
        { id: 'selection', status: 'done', values: { title: 'Selection 2027' } },
        { id: 'films', status: null, values: {} },
    ],
};

function Harness({ initial, source }: { initial: FlowRun; source: FlowSource }) {
    const [run, setRun] = useState(initial);
    const [step, setStep] = useState<string | null>(null);
    return (
        <Flow
            flow={FLOW}
            run={run}
            source={source}
            step={step}
            onStepChange={setStep}
            onRun={(next) => {
                setRun(next);
                setStep(null);
            }}
            stepComponents={{
                connect: ({ submit }: FlowStepComponentProps) => (
                    <button type="button" onClick={() => void submit({ connected: true })}>
                        Connect
                    </button>
                ),
            }}
        />
    );
}

describe('Flow', () => {
    it('draws the progress and the form of the current step, and submits it', async () => {
        const source: FlowSource = {
            submit: vi.fn(() => Promise.resolve(AT_SELECTION)),
            skip: vi.fn(),
        };
        renderForm(<Harness initial={START} source={source} />);
        const nav = screen.getByRole('navigation', { name: 'New edition' });
        expect(within(nav).getAllByRole('listitem')[0]).toHaveAttribute('aria-current', 'step');
        expect(screen.getByRole('heading', { name: 'Year and dates' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
        expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull();
        await userEvent.type(screen.getByRole('textbox', { name: /Year/ }), '2027');
        await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
        await waitFor(() =>
            expect(screen.getByRole('heading', { name: 'Selection' })).toHaveFocus(),
        );
        expect(source.submit).toHaveBeenCalledWith('edition', { year: '2027' });
        expect(screen.getByRole('textbox', { name: /Title/ })).toHaveValue('Selection 2027');
        expect(screen.getByText('The selection of that year.')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Create the selection' })).toBeInTheDocument();
    });

    it('validates on the client, and shows the 422 of the backend on the fields', async () => {
        const source: FlowSource = {
            submit: vi.fn(() =>
                Promise.reject(problemError({ status: 422, errors: { year: ['Already used.'] } })),
            ),
            skip: vi.fn(),
        };
        renderForm(<Harness initial={START} source={source} />);
        await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
        expect(source.submit).not.toHaveBeenCalled();
        await userEvent.type(screen.getByRole('textbox', { name: /Year/ }), '2026');
        await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
        expect(await screen.findByText('Already used.')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Year and dates' })).toBeInTheDocument();
    });

    it('goes back to a step done, and submits it again', async () => {
        const source: FlowSource = {
            submit: vi.fn(() => Promise.resolve(AT_SELECTION)),
            skip: vi.fn(),
        };
        renderForm(<Harness initial={AT_SELECTION} source={source} />);
        await userEvent.click(screen.getByRole('button', { name: 'Back' }));
        expect(screen.getByRole('heading', { name: 'Year and dates' })).toBeInTheDocument();
        expect(screen.getByRole('textbox', { name: /Year/ })).toHaveValue('2027');
        await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
        await waitFor(() =>
            expect(source.submit).toHaveBeenCalledWith('edition', { year: '2027' }),
        );
        expect(await screen.findByRole('heading', { name: 'Selection' })).toBeInTheDocument();
    });

    it('goes back from the progress', async () => {
        const source: FlowSource = { submit: vi.fn(), skip: vi.fn() };
        renderForm(<Harness initial={AT_FILMS} source={source} />);
        await userEvent.click(screen.getByRole('button', { name: /^Year and dates\W+done$/ }));
        expect(screen.getByRole('heading', { name: 'Year and dates' })).toBeInTheDocument();
    });

    it('skips an optional step, the last one, whose button says Finish', async () => {
        const finished: FlowRun = { ...AT_FILMS, status: 'finished', step: null };
        const source: FlowSource = {
            submit: vi.fn(),
            skip: vi.fn(() => Promise.resolve(finished)),
        };
        const { container } = renderForm(<Harness initial={AT_FILMS} source={source} />);
        expect(screen.getByRole('button', { name: 'Finish' })).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: 'Skip' }));
        expect(source.skip).toHaveBeenCalledWith('films');
        await waitFor(() => expect(container.querySelector('form')).toBeNull());
    });

    it('says when a skip fails', async () => {
        const source: FlowSource = {
            submit: vi.fn(),
            skip: vi.fn(() => Promise.reject(new Error('Network'))),
        };
        renderForm(<Harness initial={AT_FILMS} source={source} />);
        await userEvent.click(screen.getByRole('button', { name: 'Skip' }));
        expect(await screen.findByRole('alert')).toHaveTextContent('The step couldn’t be skipped.');
    });

    it('draws a step with a component, which submits it', async () => {
        const flow: FlowDefinition = {
            ...FLOW,
            steps: [{ id: 'connect', label: 'Connect', component: 'connect' }],
        };
        const run: FlowRun = {
            ...START,
            step: 'connect',
            steps: [{ id: 'connect', status: null }],
        };
        const source: FlowSource = { submit: vi.fn(() => Promise.resolve(run)), skip: vi.fn() };
        renderForm(
            <Flow
                flow={flow}
                run={run}
                source={source}
                onRun={vi.fn()}
                stepComponents={{
                    connect: ({ submit }) => (
                        <button type="button" onClick={() => void submit({ connected: true })}>
                            Link the account
                        </button>
                    ),
                }}
            />,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Link the account' }));
        expect(source.submit).toHaveBeenCalledWith('connect', { connected: true });
    });
});
