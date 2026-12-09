---
'@panneau/protocol': patch
'@panneau/lists': patch
---

A list filter can have no control: `"control": false` (decision 0129). Such a filter shows neither in the toolbar, nor behind "More filters", nor in the sheet of a narrow list, but its value, set by a link or the URL, still filters the list, shows as a chip that removes it, and counts in "Filtered". A `relation` filter without a control still resolves the labels of its ids for its chip. A list whose only filters have no control shows no toolbar for them. The key is additive: a client older than this release shows the control.
