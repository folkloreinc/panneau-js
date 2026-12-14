import type { Definition, Flow, FlowRun } from '../schemas';
import { FlowRunResponseSchema, FlowRunsResponseSchema } from '../schemas';
import { type Check, UNKNOWN } from './check';
import type { ConformanceRun } from './run';

/** The first field of a step that a submission without values fails: required in every mode. */
function requiredField(flow: Flow, step: string): string | null {
    const fields = flow.steps.find((candidate) => candidate.id === step)?.fields ?? [];
    return (
        fields.find(
            (field) =>
                field.readOnly !== true &&
                field.localized !== true &&
                field.visibleWhen === undefined &&
                field.rules?.some((rule) => rule.rule === 'required' && rule.mode === undefined),
        )?.name ?? null
    );
}

const flowPath = (flow: string) => `/flows/${encodeURIComponent(flow)}/runs`;

/**
 * The guided flows (decision 0132): the open runs of the user, an unknown flow or run, and with
 * `writes`, a run of the first flow the user can start: started, read again, an unknown step, a
 * submission without the values of a required field, and cancelled.
 */
export async function checkFlows(ctx: ConformanceRun): Promise<void> {
    const { options, request, run } = ctx;
    const flows = () => (ctx.state.definition as Definition | null)?.flows ?? [];

    await run('flows.runs', 'GET /flows/runs answers the open runs of the user', async (check) => {
        if (flows().length === 0) {
            check.skip('The definition has no flows.');
            return;
        }
        const reply = await request('/flows/runs?status=open');
        if (check.expectStatus(reply, 200)) {
            const data = check.expectSchema(FlowRunsResponseSchema, reply.body, 'The runs')?.data;
            check.expect(
                (data ?? []).every((summary) => summary.status === 'open'),
                'A run of `status=open` is not open.',
            );
        }
    });

    await run('flows.unknown', 'An unknown flow, and an unknown run, are a 404', async (check) => {
        const [first] = flows();
        if (first === undefined) {
            check.skip('The definition has no flows.');
            return;
        }
        check.expectProblem(await request(flowPath(UNKNOWN), { method: 'POST' }), 404);
        check.expectProblem(await request(`${flowPath(first.id)}/${UNKNOWN}`), 404);
    });

    const flow = flows().find((candidate) => candidate.abilities?.start !== false);
    let started: FlowRun | null = null;
    let existing = false;
    const skipUnlessStarted = (check: Check): boolean => {
        if (options.writes === undefined) {
            check.skip('Write checks are disabled.');
            return true;
        }
        if (flow === undefined) {
            check.skip('The user can start no flow.');
            return true;
        }
        if (started === null) {
            check.skip('No run was started.');
            return true;
        }
        return false;
    };

    await run(
        'flows.start',
        'POST /flows/{flow}/runs starts a run, which GET /flows/{flow}/runs/{run} answers',
        async (check) => {
            if (options.writes === undefined) {
                check.skip('Write checks are disabled.');
                return;
            }
            if (flow === undefined) {
                check.skip('The user can start no flow.');
                return;
            }
            const reply = await request(flowPath(flow.id), { method: 'POST' });
            if (reply.status === 200) {
                // The user's open run, which the kit doesn't cancel
                existing = true;
            } else if (!check.expectStatus(reply, 201)) {
                return;
            }
            const run = check.expectSchema(FlowRunResponseSchema, reply.body, 'The run')?.run;
            if (run === undefined) {
                return;
            }
            started = run;
            check.expect(run.status === 'open', `The run is \`${run.status}\`, not \`open\`.`);
            check.expect(
                run.steps.map((step) => step.id).join() ===
                    flow.steps.map((step) => step.id).join(),
                'The steps of the run are not those of the flow, in their order.',
            );
            if (!existing) {
                check.expect(
                    run.step === flow.steps[0]?.id,
                    `A new run starts at \`${String(flow.steps[0]?.id)}\`, not \`${String(run.step)}\`.`,
                );
            }
            const read = await request(
                `${flowPath(flow.id)}/${encodeURIComponent(String(run.id))}`,
            );
            if (check.expectStatus(read, 200)) {
                const again = check.expectSchema(FlowRunResponseSchema, read.body, 'The run')?.run;
                check.expect(again?.id === run.id, 'GET answers another run.');
            }
        },
    );

    await run(
        'flows.step.unknown',
        'A submission of a step that the flow doesn’t have is a 404',
        async (check) => {
            if (skipUnlessStarted(check) || flow === undefined || started === null) {
                return;
            }
            const reply = await request(
                `${flowPath(flow.id)}/${encodeURIComponent(String(started.id))}/steps/${UNKNOWN}`,
                { method: 'POST', body: JSON.stringify({ values: {} }) },
            );
            check.expectProblem(reply, 404);
        },
    );

    await run(
        'flows.step.invalid',
        'A submission without the value of a required field is a 422, keyed by the field',
        async (check) => {
            if (skipUnlessStarted(check) || flow === undefined || started === null) {
                return;
            }
            const step = started.step;
            const field = step !== null ? requiredField(flow, step) : null;
            if (step === null || field === null) {
                check.skip('The current step has no required field to leave empty.');
                return;
            }
            const reply = await request(
                `${flowPath(flow.id)}/${encodeURIComponent(String(started.id))}/steps/${encodeURIComponent(step)}`,
                { method: 'POST', body: JSON.stringify({ values: {} }) },
            );
            const problem = check.expectProblem(reply, 422);
            if (problem !== null) {
                check.expect(
                    problem.errors?.[field] !== undefined,
                    `The errors don't name the required field \`${field}\`.`,
                );
            }
        },
    );

    await run('flows.cancel', 'DELETE /flows/{flow}/runs/{run} cancels the run', async (check) => {
        if (skipUnlessStarted(check) || flow === undefined || started === null) {
            return;
        }
        if (existing) {
            check.skip('The run was already open: the kit leaves it to the user.');
            return;
        }
        const reply = await request(
            `${flowPath(flow.id)}/${encodeURIComponent(String(started.id))}`,
            { method: 'DELETE' },
        );
        if (check.expectStatus(reply, 200)) {
            const run = check.expectSchema(FlowRunResponseSchema, reply.body, 'The run')?.run;
            check.expect(run?.status === 'cancelled', 'The run is not `cancelled`.');
        }
    });
}
