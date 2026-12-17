import type { ComponentProps } from 'react';

import { lazyComponent } from '@panneau/ui/internal';

import { AuthSkeleton } from './auth/AuthLayout';
import type { InvitationPage as InvitationPageComponent } from './auth/InvitationPage';
import type { LoginPage as LoginPageComponent } from './auth/LoginPage';
import type { PasskeySuggestion as PasskeySuggestionComponent } from './auth/PasskeySuggestion';
import type { ResetPasswordPage as ResetPasswordPageComponent } from './auth/ResetPasswordPage';
import type { TwoFactorRequiredPage as TwoFactorRequiredPageComponent } from './auth/TwoFactorRequiredPage';
import type {
    EmailVerificationLinkPage as EmailVerificationLinkPageComponent,
    VerifyEmailPage as VerifyEmailPageComponent,
} from './auth/VerifyEmailPage';
import type {
    Dashboard as DashboardComponent,
    DashboardGrid as DashboardGridComponent,
} from './dashboard/Dashboard';
import { DashboardGridSkeleton, DashboardSkeleton } from './dashboard/DashboardSkeleton';
import type { FlowRoutePage as FlowRoutePageComponent } from './flows/FlowPage';
import type { AccountPage as AccountPageComponent } from './pages/AccountPage';
import { PageSkeleton } from './pages/PageSkeleton';

// The pages off the path of lists and forms load on first use, with the skeleton of their shape
// while their code loads (#346): the auth pages, the account page and the dashboards, with the grid
// of widgets of the summaries above lists. The components below take the props of what they load.

const LazyLoginPage = lazyComponent(async () => (await import('./auth/LoginPage')).LoginPage);
const LazyResetPasswordPage = lazyComponent(
    async () => (await import('./auth/ResetPasswordPage')).ResetPasswordPage,
);
const LazyInvitationPage = lazyComponent(
    async () => (await import('./auth/InvitationPage')).InvitationPage,
);
const LazyTwoFactorRequiredPage = lazyComponent(
    async () => (await import('./auth/TwoFactorRequiredPage')).TwoFactorRequiredPage,
);
const LazyVerifyEmailPage = lazyComponent(
    async () => (await import('./auth/VerifyEmailPage')).VerifyEmailPage,
);
const LazyEmailVerificationLinkPage = lazyComponent(
    async () => (await import('./auth/VerifyEmailPage')).EmailVerificationLinkPage,
);
const LazyDashboard = lazyComponent(async () => (await import('./dashboard/Dashboard')).Dashboard);
const LazyDashboardGrid = lazyComponent(
    async () => (await import('./dashboard/Dashboard')).DashboardGrid,
);
const LazyAccountPage = lazyComponent(
    async () => (await import('./pages/AccountPage')).AccountPage,
);
const LazyFlowRoutePage = lazyComponent(
    async () => (await import('./flows/FlowPage')).FlowRoutePage,
);
const LazyPasskeySuggestion = lazyComponent(
    async () => (await import('./auth/PasskeySuggestion')).PasskeySuggestion,
);

export function LoginPage(props: ComponentProps<typeof LoginPageComponent>) {
    return <LazyLoginPage fallback={<AuthSkeleton />} {...props} />;
}

export function ResetPasswordPage(props: ComponentProps<typeof ResetPasswordPageComponent>) {
    return <LazyResetPasswordPage fallback={<AuthSkeleton />} {...props} />;
}

export function InvitationPage(props: ComponentProps<typeof InvitationPageComponent>) {
    return <LazyInvitationPage fallback={<AuthSkeleton />} {...props} />;
}

export function TwoFactorRequiredPage(
    props: ComponentProps<typeof TwoFactorRequiredPageComponent>,
) {
    return <LazyTwoFactorRequiredPage fallback={<AuthSkeleton />} {...props} />;
}

export function VerifyEmailPage(props: ComponentProps<typeof VerifyEmailPageComponent>) {
    return <LazyVerifyEmailPage fallback={<AuthSkeleton />} {...props} />;
}

export function EmailVerificationLinkPage(
    props: ComponentProps<typeof EmailVerificationLinkPageComponent>,
) {
    return <LazyEmailVerificationLinkPage fallback={<AuthSkeleton />} {...props} />;
}

export function AccountPage(props: ComponentProps<typeof AccountPageComponent>) {
    return <LazyAccountPage fallback={<PageSkeleton width="narrow" />} {...props} />;
}

/** The suggestion of a passkey after a login (decision 0125): nothing shows while its code loads. */
export function PasskeySuggestion(props: ComponentProps<typeof PasskeySuggestionComponent>) {
    return <LazyPasskeySuggestion {...props} />;
}

export function Dashboard(props: ComponentProps<typeof DashboardComponent>) {
    return (
        <LazyDashboard
            fallback={<DashboardSkeleton definition={props.definition} page={props.page} />}
            {...props}
        />
    );
}

export function DashboardGrid(props: ComponentProps<typeof DashboardGridComponent>) {
    return (
        <LazyDashboardGrid
            fallback={<DashboardGridSkeleton widgets={props.widgets} />}
            {...props}
        />
    );
}

/** The routes of a flow and of its runs (decision 0132), loaded on first use. */
export function FlowRoutePage(props: ComponentProps<typeof FlowRoutePageComponent>) {
    return <LazyFlowRoutePage fallback={<PageSkeleton width="narrow" />} {...props} />;
}
