import {
    AUTH_ERROR_PARAM,
    AUTH_PAGE_PATHS,
    EMAIL_UNVERIFIED_PROBLEM_TYPE,
    TWO_FACTOR_REQUIRED_PROBLEM_TYPE,
} from '../constants';
import type { Agents, Auth, User } from '../schemas';
import type { Connection, Problem, TwoFactorStatus } from '../schemas/api';
import { PROBLEM_CONTENT_TYPE } from '../version';

/** A user of the mock backend. */
export interface MockUser {
    /** Defaults to the position of the user in `users`, from 1. */
    id?: string;
    /** Defaults to the email. */
    name?: string;
    email: string;
    password: string;
    /**
     * Whether the user was invited and hasn't chosen a password yet, for `auth.invitations`
     * (decision 0124): `password` doesn't log in, and the backend "sends" the invitation as it
     * starts. Defaults to false.
     */
    invited?: boolean;
    /** Whether the email address is verified, for `auth.emailVerification`. Defaults to true. */
    emailVerified?: boolean;
    /**
     * Whether the user has two-factor authentication, for `auth.twoFactor`: their password login
     * then asks for `twoFactorCode` or a recovery code. Defaults to false.
     */
    twoFactor?: boolean;
    /** Recovery codes of a user with `twoFactor`. Defaults to none. */
    recoveryCodes?: string[];
    /** Whether the backend requires two-factor authentication for the user. Defaults to false. */
    twoFactorRequired?: boolean;
    /**
     * The passkeys of the user, for `auth.passkeys`: the `id` of their credential, and a name. The
     * mock doesn't check signatures: a credential with one of these ids logs in.
     */
    passkeys?: { id: string; name: string }[];
    /**
     * The connections of the user to the MCP server, for `agents.mcp` (decision 0113), the newest
     * first. `type` defaults to `token`, `write` to false. They were made at the epoch and never
     * used or expire.
     */
    connections?: { name: string; type?: Connection['type']; write?: boolean }[];
}

/** An email that the mock backend "sends", with the path of its link under the app's base path. */
export interface MockMail {
    kind: 'password-reset' | 'email-verification' | 'invitation';
    to: string;
    token: string;
    /** The page of the app that the link opens, with its query: `auth/reset-password?token=…`. */
    path: string;
}

/**
 * The auth of the mock backend: its users, and who is logged in. With it, the routes of the
 * `panneau` auth mode answer (`/auth/login`, `/auth/logout`, `/auth/session`, and those of
 * `auth.passwordReset`, `auth.invitations` and `auth.emailVerification`), and the other routes
 * answer `401` to guests.
 */
export interface MockAuthOptions {
    users: MockUser[];
    /** The email of the user logged in at the start. Defaults to the first user; `null`: a guest. */
    loggedIn?: string | null;
    /** Called with each email the backend sends: there is no mailbox. */
    onMail?: (mail: MockMail) => void;
    /** The code of the authenticator app of every user, for `auth.twoFactor`. Defaults to `123456`. */
    twoFactorCode?: string;
    /**
     * The email of the user that each OAuth provider of `auth.providers` logs in, at once, when the
     * app goes to its `redirect` (decision 0052). A provider without one fails with `access`.
     */
    providerUsers?: Record<string, string>;
}

type Values = Record<string, unknown>;

interface Account {
    id: string;
    name: string;
    email: string;
    password: string;
    invited: boolean;
    emailVerified: boolean;
    twoFactor: TwoFactorStatus['status'];
    recoveryCodes: string[];
    twoFactorRequired: boolean;
    passkeys: StoredPasskey[];
    connections: Connection[];
}

interface StoredPasskey {
    id: string;
    credentialId: string;
    name: string;
    createdAt: string;
    lastUsedAt: string | null;
}

/** The secret that the mock backend gives every two-factor setup. */
const SECRET = 'JBSWY3DPEHPK3PXP';

const EMAIL = /^[^\s@]+@[^\s@]+$/;

function json(status: number, body: unknown): Response {
    return new Response(status === 204 ? null : JSON.stringify(body), {
        status,
        headers: status === 204 ? {} : { 'Content-Type': 'application/json' },
    });
}

function problem(status: number, title: string, extra: Partial<Problem> = {}): Response {
    const body: Problem = { type: 'about:blank', title, status, ...extra };
    return new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': PROBLEM_CONTENT_TYPE },
    });
}

function invalid(errors: Record<string, string[]>): Response {
    return problem(422, 'The given data was invalid.', {
        type: 'urn:panneau:problem:validation',
        errors,
    });
}

function randomToken(): string {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
        byte.toString(16).padStart(2, '0'),
    ).join('');
}

/** Text in base64url, without padding, as WebAuthn's JSON form has binary values. */
function base64Url(text: string): string {
    return btoa(text).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
}

/** A credential in the JSON form of the WebAuthn spec: the mock only reads its id. */
function isCredential(value: unknown): value is { id: string } {
    return (
        value !== null &&
        typeof value === 'object' &&
        typeof (value as Record<string, unknown>).id === 'string' &&
        (value as Record<string, unknown>).id !== ''
    );
}

function recoveryCodes(): string[] {
    return Array.from(
        { length: 8 },
        () => `${randomToken().slice(0, 5)}-${randomToken().slice(0, 5)}`,
    );
}

export interface MockAuth {
    /** The current user, as the definition and `/auth/session` give it. */
    user(): User | null;
    /** The answer of a route of `/auth/…`, without its first segment. */
    answer(
        segments: string[],
        method: string,
        readBody: () => Promise<Values>,
        url?: URL,
    ): Promise<Response>;
    /** The answer of a route of `/account/…`, without its first segment, or null for another. */
    account(
        segments: string[],
        method: string,
        readBody: () => Promise<Values>,
    ): Promise<Response> | null;
    /** The answer to a request of another route by the current user, when it is refused. */
    refuse(): Response | null;
}

export function createMockAuth(
    options: MockAuthOptions,
    settings: Auth | undefined,
    agents?: Agents,
): MockAuth {
    let nextPasskey = 1;
    let nextConnection = 1;
    const accounts: Account[] = options.users.map((user, index) => ({
        id: user.id ?? String(index + 1),
        name: user.name ?? user.email,
        email: user.email,
        password: user.password,
        invited: user.invited ?? false,
        emailVerified: user.emailVerified ?? true,
        twoFactor: user.twoFactor === true ? 'enabled' : 'disabled',
        recoveryCodes: [...(user.recoveryCodes ?? [])],
        twoFactorRequired: user.twoFactorRequired ?? false,
        passkeys: (user.passkeys ?? []).map((passkey) => ({
            id: String(nextPasskey++),
            credentialId: passkey.id,
            name: passkey.name,
            createdAt: new Date(0).toISOString(),
            lastUsedAt: null,
        })),
        connections: (user.connections ?? []).map(({ name, type = 'token', write = false }) => ({
            id: `${type}:${nextConnection++}`,
            type,
            name,
            write,
            createdAt: new Date(0).toISOString(),
            lastUsedAt: null,
            expiresAt: null,
        })),
    }));
    const code = options.twoFactorCode ?? '123456';
    // A password login that waits for its second factor
    let pending: { account: Account } | null = null;
    let current: Account | null =
        options.loggedIn === null
            ? null
            : ((options.loggedIn !== undefined
                  ? accounts.find((account) => account.email === options.loggedIn)
                  : accounts[0]) ?? null);
    // Tokens of the links sent, to their account
    const resets = new Map<string, Account>();
    const verifications = new Map<string, Account>();
    const invitations = new Map<string, Account>();

    const find = (email: unknown) =>
        typeof email === 'string'
            ? accounts.find((account) => account.email.toLowerCase() === email.toLowerCase())
            : undefined;
    const userOf = (account: Account): User => ({
        id: account.id,
        name: account.name,
        email: account.email,
        abilities: {},
    });
    const send = (kind: MockMail['kind'], account: Account) => {
        const token = randomToken();
        const query = new URLSearchParams({ token });
        if (kind === 'password-reset') {
            resets.set(token, account);
            query.set('email', account.email);
        } else if (kind === 'invitation') {
            invitations.set(token, account);
            query.set('email', account.email);
        } else {
            verifications.set(token, account);
        }
        const page =
            kind === 'password-reset'
                ? AUTH_PAGE_PATHS.resetPassword
                : kind === 'invitation'
                  ? AUTH_PAGE_PATHS.invitation
                  : AUTH_PAGE_PATHS.verifyEmail;
        options.onMail?.({ kind, to: account.email, token, path: `${page}?${query.toString()}` });
    };

    const routes: Record<string, (body: () => Promise<Values>) => Promise<Response>> = {
        'GET session': () =>
            Promise.resolve(
                current !== null
                    ? json(200, { user: userOf(current) })
                    : problem(401, 'Unauthenticated.'),
            ),
        'POST login': async (body) => {
            const { email, password } = await body();
            const account = find(email);
            if (account === undefined || account.invited || account.password !== password) {
                return invalid({ email: ['These credentials do not match our records.'] });
            }
            if (settings?.twoFactor === true && account.twoFactor === 'enabled') {
                pending = { account };
                return json(202, { twoFactor: true });
            }
            current = account;
            return json(200, { user: userOf(account) });
        },
        'POST logout': () => {
            current = null;
            pending = null;
            return Promise.resolve(json(204, null));
        },
    };
    if (settings?.twoFactor === true) {
        routes['POST two-factor/challenge'] = async (body) => {
            const answer = await body();
            if (pending === null) {
                return invalid({ code: ['The login has expired. Log in again.'] });
            }
            const { account } = pending;
            if (typeof answer.recoveryCode === 'string') {
                const index = account.recoveryCodes.indexOf(answer.recoveryCode);
                if (index === -1) {
                    return invalid({ recoveryCode: ['This recovery code is invalid.'] });
                }
                account.recoveryCodes.splice(index, 1);
            } else if (answer.code !== code) {
                return invalid({ code: ['This code is invalid.'] });
            }
            pending = null;
            current = account;
            return json(200, { user: userOf(account) });
        };
        routes['POST password/confirm'] = async (body) => {
            const { password } = await body();
            if (current === null) {
                return problem(401, 'Unauthenticated.');
            }
            return password === current.password
                ? json(204, null)
                : invalid({ password: ['The password is incorrect.'] });
        };
    }
    if (settings?.passkeys === true) {
        routes['POST passkeys/options'] = () =>
            Promise.resolve(
                json(200, {
                    options: {
                        challenge: randomToken(),
                        timeout: 60000,
                        userVerification: 'preferred',
                        allowCredentials: [],
                    },
                }),
            );
        routes['POST passkeys/login'] = async (body) => {
            const { credential } = await body();
            const id = isCredential(credential) ? credential.id : null;
            const account = accounts.find((candidate) =>
                candidate.passkeys.some((passkey) => passkey.credentialId === id),
            );
            const passkey = account?.passkeys.find((candidate) => candidate.credentialId === id);
            if (account === undefined || passkey === undefined) {
                return invalid({
                    credential: ['This passkey isn’t known. It may have been removed.'],
                });
            }
            passkey.lastUsedAt = new Date().toISOString();
            pending = null;
            current = account;
            return json(200, { user: userOf(account) });
        };
    }
    if (settings?.passwordReset === true) {
        routes['POST password/forgot'] = async (body) => {
            const { email } = await body();
            if (typeof email !== 'string' || !EMAIL.test(email)) {
                return invalid({ email: ['The email field must be a valid email address.'] });
            }
            const account = find(email);
            if (account !== undefined) {
                send('password-reset', account);
            }
            return json(204, null);
        };
        routes['POST password/reset'] = async (body) => {
            const { token, email, password } = await body();
            const account = typeof token === 'string' ? resets.get(token) : undefined;
            if (account === undefined || find(email) !== account) {
                return invalid({ email: ['This password reset token is invalid.'] });
            }
            if (typeof password !== 'string' || password.length < 8) {
                return invalid({ password: ['The password field must be at least 8 characters.'] });
            }
            account.password = password;
            resets.delete(token as string);
            return json(204, null);
        };
    }
    if (settings?.invitations === true) {
        // An invited user chooses their password, and is logged in (decision 0124). An invalid,
        // expired or used link is refused as the token of a password reset.
        routes['POST invitation'] = async (body) => {
            const { token, email, password } = await body();
            const account = typeof token === 'string' ? invitations.get(token) : undefined;
            if (account === undefined || find(email) !== account) {
                return invalid({ email: ['This invitation link is invalid or has expired.'] });
            }
            if (typeof password !== 'string' || password.length < 8) {
                return invalid({ password: ['The password field must be at least 8 characters.'] });
            }
            account.password = password;
            account.invited = false;
            // The link proves the address
            account.emailVerified = true;
            invitations.delete(token as string);
            pending = null;
            current = account;
            return json(204, null);
        };
        for (const account of accounts) {
            if (account.invited) {
                send('invitation', account);
            }
        }
    }
    if (settings?.emailVerification === true) {
        routes['POST email/verification'] = () => {
            if (current === null) {
                return Promise.resolve(problem(401, 'Unauthenticated.'));
            }
            if (!current.emailVerified) {
                send('email-verification', current);
            }
            return Promise.resolve(json(204, null));
        };
        routes['POST email/verify'] = async (body) => {
            const { token } = await body();
            const account = typeof token === 'string' ? verifications.get(token) : undefined;
            if (account === undefined) {
                return invalid({ token: ['This verification link is invalid or has expired.'] });
            }
            account.emailVerified = true;
            verifications.delete(token as string);
            return json(204, null);
        };
    }

    const conflict = (title: string) => problem(409, title);
    const twoFactorRoutes: Record<
        string,
        (account: Account, body: () => Promise<Values>) => Promise<Response> | Response
    > = {
        GET: (account) =>
            json(200, { status: account.twoFactor, required: account.twoFactorRequired }),
        POST: (account) => {
            if (account.twoFactor === 'enabled') {
                return conflict('Two-factor authentication is already on.');
            }
            account.twoFactor = 'pending';
            const label = encodeURIComponent(`Panneau:${account.email}`);
            return json(200, {
                secret: SECRET,
                otpauthUrl: `otpauth://totp/${label}?secret=${SECRET}&issuer=Panneau`,
            });
        },
        DELETE: (account) => {
            if (account.twoFactorRequired) {
                return conflict('Two-factor authentication is required for this account.');
            }
            account.twoFactor = 'disabled';
            account.recoveryCodes = [];
            return json(204, null);
        },
        'POST confirm': async (account, body) => {
            if (account.twoFactor !== 'pending') {
                return conflict('Two-factor authentication isn’t being set up.');
            }
            if ((await body()).code !== code) {
                return invalid({ code: ['This code is invalid.'] });
            }
            account.twoFactor = 'enabled';
            account.recoveryCodes = recoveryCodes();
            return json(200, { recoveryCodes: account.recoveryCodes });
        },
        'POST recovery-codes': (account) => {
            if (account.twoFactor !== 'enabled') {
                return conflict('Two-factor authentication is off.');
            }
            account.recoveryCodes = recoveryCodes();
            return json(200, { recoveryCodes: account.recoveryCodes });
        },
    };
    const accountRoutes: Record<
        string,
        (account: Account, body: () => Promise<Values>) => Promise<Response> | Response
    > = {
        GET: (account) => json(200, { data: userOf(account) }),
        PATCH: async (account, body) => {
            const { name, email } = await body();
            const errors: Record<string, string[]> = {};
            if (typeof name !== 'string' || name.trim() === '') {
                errors.name = ['The name field is required.'];
            }
            if (typeof email !== 'string' || !EMAIL.test(email)) {
                errors.email = ['The email field must be a valid email address.'];
            } else if (find(email) !== undefined && find(email) !== account) {
                errors.email = ['The email has already been taken.'];
            }
            if (Object.keys(errors).length > 0) {
                return invalid(errors);
            }
            const changed = (email as string).toLowerCase() !== account.email.toLowerCase();
            account.name = name as string;
            account.email = email as string;
            if (changed && settings?.emailVerification === true) {
                account.emailVerified = false;
                send('email-verification', account);
            }
            return json(200, { data: userOf(account) });
        },
        'PUT password': async (account, body) => {
            const { currentPassword, password } = await body();
            if (currentPassword !== account.password) {
                return invalid({
                    currentPassword: [
                        'The provided password does not match your current password.',
                    ],
                });
            }
            if (typeof password !== 'string' || password.length < 8) {
                return invalid({ password: ['The password field must be at least 8 characters.'] });
            }
            account.password = password;
            return json(204, null);
        },
    };
    // A provider that logs in at once: it goes to `next`, or comes back with `authError`
    const redirectToProvider = (id: string, url: URL | undefined) => {
        if (!(settings?.providers ?? []).some((provider) => provider.id === id)) {
            return problem(404, 'Not found.');
        }
        const next = url?.searchParams.get('next') ?? '/';
        const local = next.startsWith('/') && !next.startsWith('//') ? next : '/';
        const account = find(options.providerUsers?.[id]);
        if (account === undefined) {
            return new Response(null, {
                status: 302,
                headers: { Location: `/?${AUTH_ERROR_PARAM}=access` },
            });
        }
        current = account;
        return new Response(null, { status: 302, headers: { Location: local } });
    };
    const passkeyOf = ({ id, name, createdAt, lastUsedAt }: StoredPasskey) => ({
        id,
        name,
        authenticator: null,
        createdAt,
        lastUsedAt,
    });
    const passkeyRoutes = async (
        account: Account,
        method: string,
        segments: string[],
        body: () => Promise<Values>,
    ): Promise<Response> => {
        const [, second] = segments;
        if (method === 'GET' && second === undefined) {
            return json(200, { data: account.passkeys.map(passkeyOf) });
        }
        if (method === 'POST' && second === 'options') {
            return json(200, {
                options: {
                    challenge: randomToken(),
                    rp: { name: 'Panneau' },
                    user: {
                        id: base64Url(account.id),
                        name: account.email,
                        displayName: account.name,
                    },
                    pubKeyCredParams: [
                        { type: 'public-key', alg: -7 },
                        { type: 'public-key', alg: -257 },
                    ],
                    authenticatorSelection: {
                        residentKey: 'required',
                        userVerification: 'preferred',
                    },
                    excludeCredentials: account.passkeys.map((passkey) => ({
                        type: 'public-key',
                        id: passkey.credentialId,
                    })),
                    timeout: 60000,
                },
            });
        }
        if (method === 'POST' && second === undefined) {
            const { name, credential } = await body();
            if (!isCredential(credential)) {
                return invalid({ credential: ['This passkey could not be added. Try again.'] });
            }
            const passkey: StoredPasskey = {
                id: String(nextPasskey++),
                credentialId: credential.id,
                name: typeof name === 'string' && name.trim() !== '' ? name : 'Passkey',
                createdAt: new Date().toISOString(),
                lastUsedAt: null,
            };
            account.passkeys.push(passkey);
            return json(201, { data: passkeyOf(passkey) });
        }
        const index = account.passkeys.findIndex((passkey) => passkey.id === second);
        if (method === 'DELETE' && segments.length === 2 && index !== -1) {
            account.passkeys.splice(index, 1);
            return json(204, null);
        }
        return problem(404, 'Not found.');
    };
    // The connections of the account to the MCP server, with `agents.mcp` (decision 0113). The
    // mock doesn't ask for a recent password: it never answers `423`.
    const connectionRoutes = async (
        account: Account,
        method: string,
        segments: string[],
        body: () => Promise<Values>,
    ): Promise<Response> => {
        const [, second] = segments;
        if (method === 'GET' && segments.length === 1) {
            return json(200, { data: account.connections });
        }
        if (method === 'POST' && second === 'tokens' && segments.length === 2) {
            const { name, write } = await body();
            const errors: Record<string, string[]> = {};
            if (typeof name !== 'string' || name.trim() === '') {
                errors.name = ['The name field is required.'];
            }
            if (write !== undefined && typeof write !== 'boolean') {
                errors.write = ['The write field must be true or false.'];
            }
            if (Object.keys(errors).length > 0) {
                return invalid(errors);
            }
            if (agents?.mcp?.tokens !== true) {
                return problem(409, 'Conflict.', {
                    detail: "This account can't make personal tokens.",
                });
            }
            const connection: Connection = {
                id: `token:${nextConnection++}`,
                type: 'token',
                name: name as string,
                write: write === true,
                createdAt: new Date().toISOString(),
                lastUsedAt: null,
                expiresAt: null,
            };
            account.connections.unshift(connection);
            return json(201, { token: `mcp_${randomToken()}`, connection });
        }
        const index = account.connections.findIndex((connection) => connection.id === second);
        if (method === 'DELETE' && segments.length === 2 && index !== -1) {
            account.connections.splice(index, 1);
            return json(204, null);
        }
        return problem(404, 'Not found.');
    };
    const refuseUnverified = (account: Account) =>
        settings?.emailVerification === true && !account.emailVerified
            ? problem(403, 'Your email address is not verified.', {
                  type: EMAIL_UNVERIFIED_PROBLEM_TYPE,
              })
            : null;

    return {
        user: () => (current !== null ? userOf(current) : null),
        account: (segments, method, readBody) => {
            const twoFactor = segments[0] === 'two-factor' && settings?.twoFactor === true;
            const passkeys = segments[0] === 'passkeys' && settings?.passkeys === true;
            const connections = segments[0] === 'connections' && agents?.mcp !== undefined;
            if (!twoFactor && !passkeys && !connections && settings?.account !== true) {
                return null;
            }
            if (current === null) {
                return Promise.resolve(problem(401, 'Unauthenticated.'));
            }
            if (passkeys) {
                const refusedPasskeys = refuse();
                return refusedPasskeys !== null
                    ? Promise.resolve(refusedPasskeys)
                    : passkeyRoutes(current, method, segments, readBody);
            }
            if (connections) {
                const refusedConnections = refuse();
                return refusedConnections !== null
                    ? Promise.resolve(refusedConnections)
                    : connectionRoutes(current, method, segments, readBody);
            }
            const refused = twoFactor ? refuseUnverified(current) : refuse();
            const route = twoFactor
                ? twoFactorRoutes[[method, ...segments.slice(1)].join(' ')]
                : accountRoutes[[method, ...segments].join(' ')];
            if (refused !== null || route === undefined) {
                return Promise.resolve(refused ?? problem(404, 'Not found.'));
            }
            return Promise.resolve(route(current, readBody));
        },
        answer: (segments, method, readBody, url) => {
            if (
                method === 'GET' &&
                segments.length === 3 &&
                segments[0] === 'providers' &&
                segments[2] === 'redirect'
            ) {
                return Promise.resolve(redirectToProvider(segments[1] ?? '', url));
            }
            const route = routes[`${method} ${segments.join('/')}`];
            return route !== undefined
                ? route(readBody)
                : Promise.resolve(problem(404, 'Not found.'));
        },
        refuse,
    };

    function refuse(): Response | null {
        if (current === null) {
            return problem(401, 'Unauthenticated.');
        }
        const unverified = refuseUnverified(current);
        if (unverified !== null) {
            return unverified;
        }
        if (
            settings?.twoFactor === true &&
            current.twoFactorRequired &&
            current.twoFactor !== 'enabled'
        ) {
            return problem(403, 'Two-factor authentication is required for this account.', {
                type: TWO_FACTOR_REQUIRED_PROBLEM_TYPE,
            });
        }
        return null;
    }
}
