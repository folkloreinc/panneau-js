# 0125: Suggesting a passkey after a login with the password

- Status: accepted
- Date: 2026-12-04
- Issues: [#648](https://github.com/folkloreinc/panneau-js/issues/648), [#6](https://github.com/folkloreinc/panneau-js/issues/6)
- Changes: the app of [0051](0051-passkeys.md), which only offered passkeys on the account page; follows [0124](0124-invitations.md)

## Context

With `auth.passkeys`, a user only finds passkeys on the account page ([0051](0051-passkeys.md)): few go there, so most keep logging in with their password. The moment to offer one is right after they typed it: the browser just proved it can log them in, and the backend just confirmed the password, which adding a passkey needs ([0049](0049-two-factor-authentication.md)). Accepting an invitation ([0124](0124-invitations.md)) is the same moment, for a user who chose their password a second ago.

Nothing new is needed from the backend. The app knows how the user logged in, because it did it itself: the login form, the second factor of a login with the password, the invitation page, or the passkey button. A provider (OAuth) logs in through full page loads, outside the app. `GET /account/passkeys` says whether the user has any. And `laravel-panneau` counts a login with the password, its second factor and an accepted invitation as a confirmation of the password (`PasswordConfirmation`, 3 hours by default).

## Decision

- **When:** right after a login with the password (with its second factor, if any) or an accepted invitation, when `auth.passkeys` is on, the adapter can list and add passkeys, the browser has WebAuthn, the list of the user's passkeys is empty, and the user didn't answer "Not now" in this browser. Never after a login with a passkey, with a provider, or with a token, nor on a reload of a page where the user was already logged in.
- **What:** a small dialog, "Log in faster with a passkey", with what a passkey is, "Add a passkey" and "Not now", and, with `auth.account`, that the account page can add one later. Not a toast: a toast has one action, closes by itself after about 10 seconds, and the choice of a toast that left would be lost; the suggestion asks for a decision, once, and the prompt of the browser that follows is modal anyway. Not a card in the page: the login lands on any page (the one the user opened), and the layouts of lists, forms and dashboards have no common place for it.
- **"Not now"**, or closing the dialog, is remembered by the browser for this user and this app (`localStorage`, `panneau:passkey-suggestion:{basePath}:{user id}`): the suggestion doesn't come back. The account page keeps its way to add one.
- **"Add a passkey"** runs the ceremony of the account page (`useAddPasskey()`, shared by both), with the default name of the passkey (the browser and the system). It doesn't ask for the password: only if the backend answers that the confirmation of the login no longer counts (a `423`) does the password dialog show, as on the account page. Once added, a toast says so and the dialog closes. Cancelling the prompt of the browser leaves the dialog open; an error shows in it.
- The suggestion is loaded on first use, with the WebAuthn code, outside the initial bundle. While its code and the list of passkeys load, nothing shows: it isn't content of the page.

## Consequences

- No change to the protocol, the adapter or the definition.
- A user who removes their last passkey gets the suggestion again after their next login with the password, unless they answered "Not now" before.
- A login that goes on to a `next` page outside the app (an OAuth authorization of the backend, [#508](https://github.com/folkloreinc/panneau-js/issues/508)) leaves the app at once: nothing is suggested then.
- "Not now" is per browser: on another device, the suggestion shows once there too, which is where a passkey would be added anyway.
