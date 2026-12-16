import { Component, type ErrorInfo, type ReactNode } from 'react';

interface FieldErrorBoundaryProps {
    /** What to show instead of the field, with a function that renders it again, and what it threw. */
    fallback: (retry: () => void, error: unknown) => ReactNode;
    onError?: (error: unknown, info: ErrorInfo) => void;
    children?: ReactNode;
}

interface FieldErrorBoundaryState {
    failed: boolean;
    error: unknown;
}

/** Keeps a field that throws from taking the whole form down (decision 0006). */
export class FieldErrorBoundary extends Component<
    FieldErrorBoundaryProps,
    FieldErrorBoundaryState
> {
    override state: FieldErrorBoundaryState = { failed: false, error: null };

    static getDerivedStateFromError(error: unknown): FieldErrorBoundaryState {
        return { failed: true, error };
    }

    override componentDidCatch(error: unknown, info: ErrorInfo) {
        this.props.onError?.(error, info);
    }

    override render() {
        if (this.state.failed) {
            return this.props.fallback(
                () => this.setState({ failed: false, error: null }),
                this.state.error,
            );
        }
        return this.props.children;
    }
}
