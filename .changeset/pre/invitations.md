---
'@panneau/protocol': patch
'@panneau/data': patch
'@panneau/intl': patch
'@panneau/app': patch
---

Invitations (#647, decision 0124): with `auth.invitations`, a user that the backend invited without a usable password opens the link of their email on a page of the app, `{basePath}/auth/invitation?token=…&email=…` (`AUTH_PAGE_PATHS.invitation`). The page shows the email, read only, asks for a password twice, and sends `{ "token", "email", "password" }` to `POST /auth/invitation`: the backend answers `204` and logs the user in, and the app opens its home page. A link that expired or was already used (a `422` with `errors.email` or `errors.token`, as the token of a password reset) says so, with a way to the login page.

- `@panneau/protocol`: `auth.invitations` in the definition and the boot config, `AUTH_PAGE_PATHS.invitation`, the `acceptInvitation` operation in `openapi.json`, the `auth.invitation` conformance check, and invited users in the mock backend (`invited: true`, a `MockMail` of kind `invitation`).
- `@panneau/data`: `DataAdapter.acceptInvitation()`, optional, implemented by the REST adapter, and its `InvitationAcceptance` type.
