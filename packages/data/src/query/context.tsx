import { type ReactNode, createContext, use } from 'react';

import type { DataAdapter } from '../adapter';

interface DataAdapterContextValue {
    adapter: DataAdapter;
    context: string | undefined;
}

const DataAdapterContext = createContext<DataAdapterContextValue | null>(null);

export interface DataAdapterProviderProps {
    /** The adapter of the hooks below: `createRestAdapter()`, a preset or a custom adapter. */
    adapter: DataAdapter;
    /**
     * The current context that the adapter sends (the value of its `Panneau-Context` header), if
     * any. It keys the definition, so that `useDefinition()` shares the query of whoever loads it
     * for that context, such as the app.
     */
    context?: string;
    children?: ReactNode;
}

/**
 * Provides the adapter used by the query hooks. The hooks also need TanStack Query's
 * `QueryClientProvider` above them.
 */
export function DataAdapterProvider({ adapter, context, children }: DataAdapterProviderProps) {
    return <DataAdapterContext value={{ adapter, context }}>{children}</DataAdapterContext>;
}

/** The adapter of the closest `DataAdapterProvider`. */
export function useDataAdapter(): DataAdapter {
    const value = use(DataAdapterContext);
    if (value === null) {
        throw new Error('useDataAdapter() needs a <DataAdapterProvider> above it.');
    }
    return value.adapter;
}

/**
 * The adapter of the closest `DataAdapterProvider`, or `null` without one: for components that
 * also work without a backend, such as fields that can upload.
 */
export function useOptionalDataAdapter(): DataAdapter | null {
    return use(DataAdapterContext)?.adapter ?? null;
}

/** The current context of the closest `DataAdapterProvider`. Internal. */
export function useDataContext(): string | undefined {
    return use(DataAdapterContext)?.context;
}
