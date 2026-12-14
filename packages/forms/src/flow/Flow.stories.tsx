import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import type { Flow as FlowDefinition, FlowRun } from '@panneau/protocol';

import { Flow, type FlowSource } from './Flow';

const FLOW: FlowDefinition = {
    id: 'new-edition',
    label: 'New edition',
    steps: [
        {
            id: 'edition',
            label: 'Year and dates',
            fields: [
                {
                    name: 'year',
                    type: 'number',
                    label: 'Year',
                    settings: { grouping: false },
                    rules: [{ rule: 'required' }],
                },
            ],
        },
        {
            id: 'selection',
            label: 'Selection',
            description: 'The selection of that year, linked to the edition.',
            fields: [
                { name: 'title', type: 'text', label: 'Title', rules: [{ rule: 'required' }] },
            ],
            submitLabel: 'Create the selection',
        },
        {
            id: 'films',
            label: 'Films',
            optional: true,
            fields: [{ name: 'notes', type: 'textarea', label: 'Notes' }],
        },
    ],
};

/** A backend in memory: each step is done, and the next one gets its values. */
function createSource(initial: FlowRun): FlowSource {
    let run = initial;
    const advance = (step: string, values: Record<string, unknown> | null): FlowRun => {
        const index = FLOW.steps.findIndex(({ id }) => id === step);
        const next = FLOW.steps[index + 1]?.id ?? null;
        const year = step === 'edition' ? values?.year : null;
        const updated: FlowRun = {
            ...run,
            status: next === null ? 'finished' : 'open',
            step: next,
            updatedAt: String(Date.now()),
            steps: run.steps.map((runStep) =>
                runStep.id === step
                    ? values !== null
                        ? { ...runStep, status: 'done', values }
                        : { ...runStep, status: 'skipped', reason: 'user' }
                    : runStep.id === next && next === 'selection' && year !== null
                      ? { ...runStep, values: { title: `Selection ${String(year)}` } }
                      : runStep,
            ),
        };
        run = updated;
        return updated;
    };
    return {
        submit: (step, values) => Promise.resolve(advance(step, values)),
        skip: (step) => Promise.resolve(advance(step, null)),
    };
}

const START: FlowRun = {
    id: 'run-1',
    flow: 'new-edition',
    status: 'open',
    step: 'edition',
    steps: FLOW.steps.map(({ id }) => ({ id, status: null, values: {} })),
};

function Example() {
    const [run, setRun] = useState(START);
    const [step, setStep] = useState<string | null>(null);
    const [source] = useState(() => createSource(START));
    if (run.status === 'finished') {
        return <p>Done.</p>;
    }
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
        />
    );
}

const meta = {
    title: 'Forms/Flow',
    component: Example,
} satisfies Meta<typeof Example>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Goes through the steps: the title of the selection comes from the year of the first one. */
export const ThroughTheSteps: Story = {
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.type(canvas.getByRole('textbox', { name: /Year/ }), '2027');
        await userEvent.click(canvas.getByRole('button', { name: 'Continue' }));
        await waitFor(() =>
            expect(canvas.getByRole('heading', { name: 'Selection' })).toHaveFocus(),
        );
        await expect(canvas.getByRole('textbox', { name: /Title/ })).toHaveValue('Selection 2027');
        await userEvent.click(canvas.getByRole('button', { name: 'Create the selection' }));
        await waitFor(() => expect(canvas.getByRole('heading', { name: 'Films' })).toHaveFocus());
        await userEvent.click(canvas.getByRole('button', { name: 'Skip' }));
        await expect(await canvas.findByText('Done.')).toBeVisible();
    },
};

/** Back to the step before, with its values. */
export const Back: Story = {
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.type(canvas.getByRole('textbox', { name: /Year/ }), '2027');
        await userEvent.click(canvas.getByRole('button', { name: 'Continue' }));
        await userEvent.click(await canvas.findByRole('button', { name: 'Back' }));
        await expect(canvas.getByRole('heading', { name: 'Year and dates' })).toBeVisible();
    },
};
