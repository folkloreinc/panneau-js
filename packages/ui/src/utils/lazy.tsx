import {
    type ComponentType,
    type LazyExoticComponent,
    type ReactNode,
    Suspense,
    lazy,
    useState,
} from 'react';

/**
 * Code that loads on first use couldn't be loaded: the network failed, or the page is older than
 * the files on the server. `cause` is what the load threw.
 */
export class CodeLoadError extends Error {
    constructor(cause: unknown) {
        super('Code that loads on first use could not be loaded.', { cause });
        this.name = 'CodeLoadError';
    }
}

/** One load of a component: a failed one is replaced the next time the component mounts. */
interface Load<Props> {
    Loaded: LazyExoticComponent<ComponentType<Props>>;
    failed: boolean;
}

/** What a lazy component takes besides the props of what it loads. */
export interface LazyFallbackProps {
    /** What shows in its place while its code loads: nothing without it. */
    fallback?: ReactNode;
}

/**
 * A component whose code loads on first use, with its `fallback` in its place until then.
 * `React.lazy` keeps a load that failed, so that rendering the component again throws the same
 * error for the life of the page. This one doesn't: a load that fails throws a `CodeLoadError` to
 * the error boundary above, and the component loads its code again the next time it mounts, as
 * the "Try again" of an error boundary does. It has its own `Suspense`: no need for one around it.
 *
 * ```tsx
 * const Chart = lazyComponent(async () => (await import('./Chart')).Chart);
 * <Chart fallback={<ChartSkeleton />} data={data} />
 * ```
 */
export function lazyComponent<Props extends object>(
    load: () => Promise<ComponentType<Props>>,
): (props: Props & LazyFallbackProps) => ReactNode {
    let current: Load<Props> | null = null;
    const start = (): Load<Props> => {
        if (current === null || current.failed) {
            const next: Load<Props> = {
                failed: false,
                Loaded: lazy(async () => {
                    try {
                        return { default: await load() };
                    } catch (cause) {
                        next.failed = true;
                        throw new CodeLoadError(cause);
                    }
                }),
            };
            current = next;
        }
        return current;
    };
    return function LazyComponent({ fallback = null, ...props }: Props & LazyFallbackProps) {
        // The load of this mount: the component keeps it while it is mounted, under its own
        // `Suspense`, so that a failure reaches the error boundary instead of starting another load
        const [{ Loaded }] = useState(start);
        const Component = Loaded as unknown as ComponentType<Props>;
        return (
            <Suspense fallback={fallback}>
                <Component {...(props as unknown as Props)} />
            </Suspense>
        );
    };
}
