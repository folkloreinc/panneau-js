# 0135: How to connect an agent, on the account page

- Status: accepted
- Date: 2026-12-14
- Extends: [0113](0113-the-connections-of-the-account.md) (the connections of the account)
- Part of: [#6](https://github.com/folkloreinc/panneau-js/issues/6), 5.x (AI agents (MCP))
- Changes: the protocol (`agents.mcp.oauth`, `agents.mcp.helpUrl`)

## Context

The **Connections** card of the account page ([0113](0113-the-connections-of-the-account.md)) shows the address of the MCP server and the personal tokens of the user. It doesn't say what to do with them: which command to run, which setting to open, where the token goes. The steps depend on the client, and on what the server accepts:

- **Clients that take a pasted token** (Claude Code, Cursor, VS Code…): the address of the server and an `Authorization: Bearer …` header.
- **Clients that only take OAuth** (Claude on the desktop and on claude.ai, through a custom connector): the address alone, then an authorization in the browser. They can't use a server that only takes personal tokens.

The definition says whether the user can make a personal token (`agents.mcp.tokens`), but not whether the server accepts OAuth. Without it, the page would offer the steps of Claude's connectors to users whose server refuses them.

Some sites also have their own guide for their users, in their own words: the page should send them there rather than to steps the site doesn't use.

## Decision

- **Two optional fields on `agents.mcp`:**
    - **`oauth`**, a boolean: the server accepts OAuth, with its metadata (`/.well-known/oauth-protected-resource/…`) and dynamic client registration, so a client can connect with the address alone. **Absent means `false`**, as for `tokens`: a backend says so when it does.
    - **`helpUrl`**, a string: the URL of the site's own instructions to connect an agent, a path or an absolute URL.
- **Under the address of the server, a collapsed "How to connect" section**, with a tab per client, the address filled in:
    - **Claude (desktop and claude.ai)**, only with `oauth`: Settings → Connectors → Add custom connector, then the address.
    - **Claude Code**: `claude mcp add --transport http <name> <url> --header "Authorization: Bearer <token>"`.
    - **Other clients (Cursor, VS Code…)**: the JSON of their configuration, a Streamable HTTP server with the `Authorization` header.
    - Each command and block has a button that copies it. **The token is a placeholder** the user replaces (`YOUR_TOKEN`), and the text points to the **New personal token** button when the user can make one. With `oauth` and no `tokens`, the command and the JSON have no header, and the client asks for an authorization.
    - **The name of the server** in the command and the JSON is the `name` of the definition in lowercase letters, digits and dashes (`panneau` when nothing is left), so that two sites don't take the same name in a client.
- **Right after a personal token is made**, the dialog that shows it once also shows the Claude Code command and the JSON with the real token, ready to copy.
- **With `helpUrl`, the section is a link to it** instead of the tabs: the site's instructions replace the app's.

## Consequences

- `@panneau/protocol`: `oauth` and `helpUrl` on `agents.mcp` in `DefinitionSchema` and `definition.schema.json`. The change is additive: `PROTOCOL_VERSION` stays the same.
- `@panneau/app`: the section in the **Connections** card, and the instructions in the dialog of a new token.
- `@panneau/intl`: the texts of the section, in English and in French.
- `laravel-panneau` sends `oauth: true` when the MCP server is on a Passport guard (its OAuth routes are registered), and `helpUrl` from its configuration, when a project sets one.
