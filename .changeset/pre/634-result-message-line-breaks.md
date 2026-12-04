---
'@panneau/ui': patch
'@panneau/actions': patch
---

The message of an action result keeps its line breaks (#634), in its toast and in its details: the title and description of toasts keep the `\n` of their text.
