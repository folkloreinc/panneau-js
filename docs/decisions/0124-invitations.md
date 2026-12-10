# 0124: Invitations

- Status: accepted, extended by [0125](0125-passkey-suggestion.md): a passkey is suggested once the invitation is accepted
- Date: 2026-12-04
- Issues: [#647](https://github.com/folkloreinc/panneau-js/issues/647), [folkloreinc/laravel-panneau#411](https://github.com/folkloreinc/laravel-panneau/issues/411)
- Part of: [#6](https://github.com/folkloreinc/panneau-js/issues/6)
- Follows: [0048](0048-password-reset-and-email-verification.md), whose password reset it copies

## Context

An admin who adds a user to a Panneau backend has to choose a password for them and pass it on, by a channel that isn't meant for secrets. The usual answer is an invitation: the user is created without a usable password, and gets an email with a link where they choose theirs.

The link has the same problem as the one of a password reset ([0048](0048-password-reset-and-email-verification.md)): it opens in a browser without a session. 0048 chose a page of the app, which calls the API, so that every backend gets the same page, translated and themed like the rest. Invitations follow it, with one difference: accepting an invitation logs the user in. The link proves the address, the user just chose the password, and the invitation is their first visit: sending them to the login page to type both again would be a step for nothing.

How the backend creates users and sends invitations (a command, the users resource, a site's own code) is the backend's business. The protocol only covers the link and what the page sends.

## Decision

### The definition

- **`auth.invitations: true`**, in `panneau` mode, says that the backend sends invitations, and that `POST /auth/invitation` answers. It is optional, and off by default: a backend without it has no invitation page.
- It is part of `auth`, so it is also in the boot config ([0037](0037-login-page-token-and-logout.md)): the page works for a guest, before any definition.

### The link

- **The email links to a page of the app,** `{basePath}/auth/invitation?token=…&email=…`: `AUTH_PAGE_PATHS.invitation`, `auth/invitation`, under the `basePath` of the boot config. `token` and `email` are query params, encoded as in any URL.
- **The token is opaque** to the app: the backend chooses what it is (a password broker token, a signed value), how long it lasts, and how it is stored. The app sends it back as it came.

### The endpoint

`POST /auth/invitation`, with a JSON body of three strings, all required:

```json
{ "token": "…", "email": "grace@example.com", "password": "…" }
```

- **There is no confirmation field.** The page asks for the password twice and checks that both match before sending, as the reset page does. A backend whose rules ask for a confirmation (Fortify's `password_confirmation`) fills it in with the password, as `laravel-panneau` does for the reset.
- The request needs no session: it is made by a guest. A session that is already logged in, as another user, is replaced by the invited user.

The answers:

| Status | When                                                                                                                                      | Body                                                                                                                                                                                        |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `204`  | The password was set. **The user is logged in on the session.**                                                                           | None.                                                                                                                                                                                       |
| `422`  | The link doesn't work: the token is wrong, expired or already used, the email isn't the one of the token, or the user may not use the app | A validation problem (`application/problem+json`, `type` `urn:panneau:problem:validation`) with a message in **`errors.email` or `errors.token`**, exactly as the token of a password reset |
| `422`  | The password is refused by the backend's rules                                                                                            | A validation problem with a message in **`errors.password`**                                                                                                                                |
| `429`  | Too many requests                                                                                                                         | A problem, with `Retry-After`                                                                                                                                                               |

- **A link that doesn't work is refused as the token of a reset.** 0048 says "`errors.email` or `errors.token`", and the reset of `laravel-panneau` answers `errors.email` with the message of Laravel's password broker (`passwords.token`), as Laravel's own reset does. The app treats a message in either field as a link that no longer works; a backend picks the one its stack gives. The backend doesn't say which of the cases it is: wrong, expired and used all read the same, so that the answer tells nothing about which addresses have an invitation.
- **A user that the gate refuses** gets the same `422` as a wrong token, and isn't logged in, as at the reset.
- **The `204` logs in** as `POST /auth/login` does: a new session (its identifier regenerated), not remembered. After it, `GET /auth/session` and the definition answer for the user. The two-factor setup that a backend requires ([0049](0049-two-factor-authentication.md)) comes after, as for any user who logs in without it.
- **The token is used once.** Once the password is set, the same link answers the `422` of a link that doesn't work. A backend may also end an invitation when the user sets a password by another way (a password reset).
- **The address counts as verified.** The link of the invitation went to it: a backend with `auth.emailVerification` should mark it verified when the invitation is accepted, so that the user doesn't get a second link at once.
- `openapi.json` documents it as `acceptInvitation`. The conformance kit checks, when the definition has `auth.invitations`, that a token that doesn't exist is a `422` problem with a message in `errors.token` or `errors.email` (`auth.invitation`), without creating or logging in anyone.

### The page of the app

- At `{basePath}/auth/invitation`, when `auth.invitations` is true (in the boot config or the definition) and the adapter has `acceptInvitation()`. Otherwise the path is an ordinary route of the app, like any other unknown one. Like the reset page, it shows in place of everything else, logged in or not.
- On `AuthLayout`: the email of the link, **read only**, then the password and its confirmation. The page checks that they match before sending.
- **Once accepted,** the app forgets what it loaded for any previous user, and opens its home page as the logged-in user.
- **A link that no longer works** (`errors.email` or `errors.token`) replaces the form with a message that says so, with what to do: ask the person who invited you for a new invitation, or log in if you already chose your password, with a button to the login page. A refused password shows under the password field, and the form stays.
- A link without its token or its email says that it is incomplete, with the same way out.
- `DataAdapter.acceptInvitation()` is optional, as the other auth methods of 0048; `createRestAdapter()` implements it. The mock backend implements the endpoint with its `auth` option: a user with `invited: true` gets an invitation (a `MockMail` of kind `invitation`) when the backend starts, and can't log in until it is accepted.

## Consequences

- `laravel-panneau` sends the invitation email and answers `POST /auth/invitation`, under this contract ([folkloreinc/laravel-panneau#411](https://github.com/folkloreinc/laravel-panneau/issues/411)).
- The app has no endpoint to ask for a new invitation: a guest whose link expired can't prove who they are. Sending a new one is up to whoever invited them, in the backend. With `auth.passwordReset`, the "Forgot your password?" link of the login page also works for an invited user, if the backend lets it.
- Offering a passkey once the password is set, when `auth.passkeys` is on, comes in [0125](0125-passkey-suggestion.md) ([#648](https://github.com/folkloreinc/panneau-js/issues/648)): it needs the user logged in, which this decision gives.
