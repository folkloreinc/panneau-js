import { render, screen } from '@testing-library/react';
import { Component, type ReactNode } from 'react';
import { expect, test, vi } from 'vitest';

import { CodeLoadError, lazyComponent } from './lazy';

class Boundary extends Component<{ children?: ReactNode }, { error: unknown }> {
    override state: { error: unknown } = { error: null };

    static getDerivedStateFromError(error: unknown) {
        return { error };
    }

    override render() {
        if (this.state.error !== null) {
            return (
                <button type="button" onClick={() => this.setState({ error: null })}>
                    {this.state.error instanceof CodeLoadError ? 'not loaded' : 'crashed'}
                </button>
            );
        }
        return this.props.children;
    }
}

function Hello({ name }: { name: string }) {
    return <p>Hello {name}</p>;
}

test('a lazy component shows the fallback, then what it loads', async () => {
    const Lazy = lazyComponent(() => Promise.resolve(Hello));
    render(<Lazy name="Ada" fallback={<p>loading</p>} />);
    expect(screen.getByText('loading')).toBeInTheDocument();
    expect(await screen.findByText('Hello Ada')).toBeInTheDocument();
});

test('a load that failed is tried again when the component mounts again', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const load = vi
        .fn<() => Promise<typeof Hello>>()
        .mockRejectedValueOnce(new Error('Failed to fetch dynamically imported module'))
        .mockResolvedValue(Hello);
    const Lazy = lazyComponent(load);
    render(
        <Boundary>
            <Lazy name="Ada" />
        </Boundary>,
    );
    const retry = await screen.findByRole('button', { name: 'not loaded' });
    expect(load).toHaveBeenCalledTimes(1);

    retry.click();
    expect(await screen.findByText('Hello Ada')).toBeInTheDocument();
    expect(load).toHaveBeenCalledTimes(2);
});

test('a load that keeps failing is not tried again until the component mounts again', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const load = vi.fn<() => Promise<typeof Hello>>().mockRejectedValue(new Error('gone'));
    const Lazy = lazyComponent(load);
    render(
        <Boundary>
            <Lazy name="Ada" />
        </Boundary>,
    );
    await screen.findByRole('button', { name: 'not loaded' });
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(load).toHaveBeenCalledTimes(1);
});

test('a loaded component is loaded once, for every mount', async () => {
    const load = vi.fn(() => Promise.resolve(Hello));
    const Lazy = lazyComponent(load);
    const first = render(<Lazy name="Ada" />);
    expect(await screen.findByText('Hello Ada')).toBeInTheDocument();
    first.unmount();
    render(<Lazy name="Grace" />);
    expect(await screen.findByText('Hello Grace')).toBeInTheDocument();
    expect(load).toHaveBeenCalledTimes(1);
});
