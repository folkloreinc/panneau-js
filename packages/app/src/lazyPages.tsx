import { type ComponentProps, Suspense, lazy } from 'react';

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

const LazyLoginPage = lazy(async () => ({
    default: (await import('./auth/LoginPage')).LoginPage,
}));
const LazyResetPasswordPage = lazy(async () => ({
    default: (await import('./auth/ResetPasswordPage')).ResetPasswordPage,
}));
const LazyInvitationPage = lazy(async () => ({
    default: (await import('./auth/InvitationPage')).InvitationPage,
}));
const LazyTwoFactorRequiredPage = lazy(async () => ({
    default: (await import('./auth/TwoFactorRequiredPage')).TwoFactorRequiredPage,
}));
const LazyVerifyEmailPage = lazy(async () => ({
    default: (await import('./auth/VerifyEmailPage')).VerifyEmailPage,
}));
const LazyEmailVerificationLinkPage = lazy(async () => ({
    default: (await import('./auth/VerifyEmailPage')).EmailVerificationLinkPage,
}));
const LazyDashboard = lazy(async () => ({
    default: (await import('./dashboard/Dashboard')).Dashboard,
}));
const LazyDashboardGrid = lazy(async () => ({
    default: (await import('./dashboard/Dashboard')).DashboardGrid,
}));
const LazyAccountPage = lazy(async () => ({
    default: (await import('./pages/AccountPage')).AccountPage,
}));
const LazyFlowRoutePage = lazy(async () => ({
    default: (await import('./flows/FlowPage')).FlowRoutePage,
}));
const LazyPasskeySuggestion = lazy(async () => ({
    default: (await import('./auth/PasskeySuggestion')).PasskeySuggestion,
}));

export function LoginPage(props: ComponentProps<typeof LoginPageComponent>) {
    return (
        <Suspense fallback={<AuthSkeleton />}>
            <LazyLoginPage {...props} />
        </Suspense>
    );
}

export function ResetPasswordPage(props: ComponentProps<typeof ResetPasswordPageComponent>) {
    return (
        <Suspense fallback={<AuthSkeleton />}>
            <LazyResetPasswordPage {...props} />
        </Suspense>
    );
}

export function InvitationPage(props: ComponentProps<typeof InvitationPageComponent>) {
    return (
        <Suspense fallback={<AuthSkeleton />}>
            <LazyInvitationPage {...props} />
        </Suspense>
    );
}

export function TwoFactorRequiredPage(
    props: ComponentProps<typeof TwoFactorRequiredPageComponent>,
) {
    return (
        <Suspense fallback={<AuthSkeleton />}>
            <LazyTwoFactorRequiredPage {...props} />
        </Suspense>
    );
}

export function VerifyEmailPage(props: ComponentProps<typeof VerifyEmailPageComponent>) {
    return (
        <Suspense fallback={<AuthSkeleton />}>
            <LazyVerifyEmailPage {...props} />
        </Suspense>
    );
}

export function EmailVerificationLinkPage(
    props: ComponentProps<typeof EmailVerificationLinkPageComponent>,
) {
    return (
        <Suspense fallback={<AuthSkeleton />}>
            <LazyEmailVerificationLinkPage {...props} />
        </Suspense>
    );
}

export function AccountPage(props: ComponentProps<typeof AccountPageComponent>) {
    return (
        <Suspense fallback={<PageSkeleton width="narrow" />}>
            <LazyAccountPage {...props} />
        </Suspense>
    );
}

/** The suggestion of a passkey after a login (decision 0125): nothing shows while its code loads. */
export function PasskeySuggestion(props: ComponentProps<typeof PasskeySuggestionComponent>) {
    return (
        <Suspense fallback={null}>
            <LazyPasskeySuggestion {...props} />
        </Suspense>
    );
}

export function Dashboard(props: ComponentProps<typeof DashboardComponent>) {
    return (
        <Suspense fallback={<DashboardSkeleton definition={props.definition} page={props.page} />}>
            <LazyDashboard {...props} />
        </Suspense>
    );
}

export function DashboardGrid(props: ComponentProps<typeof DashboardGridComponent>) {
    return (
        <Suspense fallback={<DashboardGridSkeleton widgets={props.widgets} />}>
            <LazyDashboardGrid {...props} />
        </Suspense>
    );
}

/** The routes of a flow and of its runs (decision 0132), loaded on first use. */
export function FlowRoutePage(props: ComponentProps<typeof FlowRoutePageComponent>) {
    return (
        <Suspense fallback={<PageSkeleton width="narrow" />}>
            <LazyFlowRoutePage {...props} />
        </Suspense>
    );
}
