---
'@panneau/protocol': patch
'@panneau/intl': patch
'@panneau/app': patch
---

The account page explains how to connect an agent to the MCP server (decision 0135). Under the address of the server in the Connections card, a collapsed "How to connect" section has a tab per client, with the address filled in: Claude on the desktop and claude.ai (Settings, Connectors, Add custom connector), Claude Code (the `claude mcp add` command) and the other clients (the JSON of their configuration), each with a button that copies it. The token is a `YOUR_TOKEN` placeholder that points to the "New personal token" button; the dialog that shows a new token fills the real token in the command and the configuration. The definition can say more with two optional fields of `agents.mcp`: `oauth`, whether the server accepts OAuth, which shows the tab of Claude's connectors (they take no pasted token) and drops the header when the user can't make personal tokens, and `helpUrl`, the site's own instructions, which the section links to instead of its tabs. The server takes the name of the Panneau in lowercase letters, digits and dashes in the clients.
