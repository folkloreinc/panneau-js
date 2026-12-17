import { Component, type ReactNode } from 'react';

import { CodeLoadError } from '@panneau/ui/internal';

import { ErrorPage } from './ErrorPage';

interface PageErrorBoundaryProps {
    /** The path of the home page, for the error page's link. */
    homeHref: string;
    /** The current path: going to another one renders the page again. */
    path: string;
    children?: ReactNode;
}

interface PageErrorBoundaryState {
    failed: boolean;
    /** Code of the page didn't load: the page says so, and offers to reload. */
    notLoaded: boolean;
}

/**
 * Keeps a page that throws while it renders from taking the shell down: the error page takes its
 * place, with the sidebar still there. "Try again", or going to another path, renders it again,
 * which loads again the code that didn't load.
 * Without a `key`: a list keeps its state while the panel of an item opens and closes.
 */
export class PageErrorBoundary extends Component<PageErrorBoundaryProps, PageErrorBoundaryState> {
    override state: PageErrorBoundaryState = { failed: false, notLoaded: false };

    static getDerivedStateFromError(error: unknown): PageErrorBoundaryState {
        return { failed: true, notLoaded: error instanceof CodeLoadError };
    }

    override componentDidUpdate(previous: PageErrorBoundaryProps) {
        if (this.state.failed && previous.path !== this.props.path) {
            this.setState({ failed: false, notLoaded: false });
        }
    }

    override render() {
        if (this.state.failed) {
            return (
                <ErrorPage
                    kind={this.state.notLoaded ? 'not-loaded' : 'error'}
                    homeHref={this.props.homeHref}
                    onRetry={() => this.setState({ failed: false, notLoaded: false })}
                />
            );
        }
        return this.props.children;
    }
}
