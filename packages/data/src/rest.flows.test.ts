import { describe, expect, it } from 'vitest';

import type { FlowRun } from '@panneau/protocol';

import { BASE_URL, createStubFetch, jsonResponse } from './__fixtures__/backend';
import { ValidationError } from './errors';
import { createRestAdapter } from './rest';

const RUN: FlowRun = {
    id: 'run 1',
    flow: 'new-edition',
    status: 'open',
    step: 'edition',
    steps: [{ id: 'edition', status: null }],
};

describe('createRestAdapter, guided flows (decision 0132)', () => {
    it('sends the requests of the flow endpoints', async () => {
        const { fetch, requests } = createStubFetch((request) =>
            new URL(request.url).pathname.endsWith('/flows/runs')
                ? jsonResponse(200, { data: [RUN] })
                : jsonResponse(
                      request.method === 'POST' && request.url.endsWith('/runs') ? 201 : 200,
                      {
                          run: RUN,
                      },
                  ),
        );
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });
        expect(await adapter.startFlow?.('new-edition')).toEqual({ run: RUN, resumed: false });
        expect(await adapter.getFlowRun?.('new-edition', 'run 1')).toEqual(RUN);
        expect(await adapter.getOpenFlowRuns?.()).toEqual([RUN]);
        await adapter.getOpenFlowRuns?.({ flow: 'new-edition' });
        expect(
            await adapter.submitFlowStep?.('new-edition', 'run 1', 'edition', {
                values: { year: 2027 },
            }),
        ).toEqual(RUN);
        await adapter.submitFlowStep?.('new-edition', 'run 1', 'films', { skip: true });
        await adapter.cancelFlowRun?.('new-edition', 'run 1');
        await adapter.cancelFlowRun?.('new-edition', 'run 1', { discard: true });
        expect(
            requests.map((request) => {
                const url = new URL(request.url);
                return `${request.method} ${url.pathname}${url.search}`;
            }),
        ).toEqual([
            'POST /panneau/api/flows/new-edition/runs',
            'GET /panneau/api/flows/new-edition/runs/run%201',
            'GET /panneau/api/flows/runs?status=open',
            'GET /panneau/api/flows/runs?status=open&flow=new-edition',
            'POST /panneau/api/flows/new-edition/runs/run%201/steps/edition',
            'POST /panneau/api/flows/new-edition/runs/run%201/steps/films',
            'DELETE /panneau/api/flows/new-edition/runs/run%201',
            'DELETE /panneau/api/flows/new-edition/runs/run%201?discard=true',
        ]);
        expect(await requests[4]?.json()).toEqual({ values: { year: 2027 } });
        expect(await requests[5]?.json()).toEqual({ skip: true });
    });

    it('says when the run was already open', async () => {
        const { fetch } = createStubFetch(() => jsonResponse(200, { run: RUN }));
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });
        expect(await adapter.startFlow?.('new-edition')).toEqual({ run: RUN, resumed: true });
    });

    it('fails a step with a ValidationError keyed by its fields', async () => {
        const { fetch } = createStubFetch(() =>
            jsonResponse(
                422,
                {
                    type: 'urn:panneau:problem:validation',
                    title: 'The given data was invalid.',
                    status: 422,
                    errors: { year: ['Required.'] },
                },
                'application/problem+json',
            ),
        );
        const adapter = createRestAdapter({ baseUrl: BASE_URL, fetch });
        const error = await adapter
            .submitFlowStep?.('new-edition', 'run 1', 'edition', { values: {} })
            .catch((caught: unknown) => caught);
        expect(error).toBeInstanceOf(ValidationError);
    });
});
