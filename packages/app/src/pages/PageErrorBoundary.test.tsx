import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';

import { PanneauRoot } from '@panneau/ui';
import { lazyComponent } from '@panneau/ui/internal';

import { PageErrorBoundary } from './PageErrorBoundary';

function Page() {
    return <p>The page</p>;
}

test('a page whose code failed to load says so, and loads it again on "Try again"', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const load = vi
        .fn<() => Promise<typeof Page>>()
        .mockRejectedValueOnce(new Error('Failed to fetch dynamically imported module'))
        .mockResolvedValue(Page);
    const LazyPage = lazyComponent(load);
    render(
        <PanneauRoot>
            <PageErrorBoundary homeHref="/admin" path="/admin/account">
                <LazyPage />
            </PageErrorBoundary>
        </PanneauRoot>,
    );
    expect(
        await screen.findByRole('heading', { name: 'This page couldn’t be loaded' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload the page' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('The page')).toBeInTheDocument();
    expect(load).toHaveBeenCalledTimes(2);
});

test('a page that throws while it renders keeps the generic error page', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    function Broken(): never {
        throw new Error('broken');
    }
    render(
        <PanneauRoot>
            <PageErrorBoundary homeHref="/admin" path="/admin/account">
                <Broken />
            </PageErrorBoundary>
        </PanneauRoot>,
    );
    expect(
        await screen.findByRole('heading', { name: 'Something went wrong' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reload the page' })).toBeNull();
});
