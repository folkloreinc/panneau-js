---
'@panneau/protocol': patch
'@panneau/app': patch
'@panneau/intl': patch
---

A resource can have `help`: how it works, for the people who use it (decision 0134). It is plain text, with paragraphs separated by a blank line and lines that start with `- ` as a list. The app shows it behind a help button, first among the actions of the header of the list and of the form, in a popover. Nothing shows without it.
