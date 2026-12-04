---
'@panneau/intl': patch
'@panneau/app': patch
---

Suggest a passkey after a login with the password (#648, decision 0125): with `auth.passkeys`, right after a login with the password (and its second factor) or an accepted invitation, a user who has no passkey, in a browser that supports them, sees a dialog with "Add a passkey" and "Not now". Adding one runs the ceremony of the account page, without asking for the password again, since the login just confirmed it; the password dialog only shows if the backend says the confirmation no longer counts. "Not now", or closing the dialog, is remembered by the browser for the user, and the suggestion doesn't come back. Nothing is suggested after a login with a passkey, a provider or a token.

- `@panneau/intl`: the messages of the suggestion, in English and French.
