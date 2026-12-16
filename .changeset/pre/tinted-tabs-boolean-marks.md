---
'@panneau/ui': patch
'@panneau/lists': patch
---

Tabs and the yes/no marks of lists are easier to read. The selected tab is tinted with the accent (`accent-subtle` behind it, the accent as its text, over its indicator), the other tabs are darker than muted text, and a tab under the pointer gets a background: `Tabs` has the tokens `tab-radius`, `tab-color-hover`, `tab-bg-hover` and `tab-bg-selected`, and `tab-color-selected` is now the accent as text. In lists, a `boolean` display shows yes as a bold check in a disc tinted with the success color, and no as a dot instead of a dash.
