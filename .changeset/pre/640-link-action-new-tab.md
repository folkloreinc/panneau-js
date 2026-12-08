---
'@panneau/protocol': patch
'@panneau/actions': patch
'@panneau/lists': patch
'@panneau/app': patch
---

A `link` action with `"newTab": true` opens in a new tab, without access to the admin (`target="_blank"`, `rel="noopener noreferrer"`), such as the page of an item on the site (#640). Its buttons and the items of the menus of rows and of the toolbar are links with that target, as are the links of actions to other sites, which buttons already opened in a new tab. Without a link (a `route` that the app doesn't resolve), `ActionRunnerProvider` opens it during the click: `onNavigate` gets `{ newTab: true }` as its second argument, and its default opens URLs with `window.open()`. The "Go to…" palette opens such an action of the current item in a new tab too.
