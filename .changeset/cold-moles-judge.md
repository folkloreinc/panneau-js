---
'@panneau/core': major
'@panneau/lists': major
---

Remove the deprecated `PluginComponent`, `PluginComponentKind`, and `getImageUrl` exports. Use
`PluginKinds[kind]`, `PluginKind`, and `getImageUrl` from `@panneau/protocol/runtime` instead.
