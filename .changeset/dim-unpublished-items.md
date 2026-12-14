---
'@panneau/core': patch
'@panneau/lists': patch
'@panneau/intl': patch
'@panneau/app': patch
---

Lists dim the items that aren't live (decision 0133). On a resource whose form has a `publication` panel or component, the table, the cards and the gallery show the title of an item that isn't published, or is scheduled for later, in the muted color, with its image at half opacity. The link of the title also has "Not published" as its description, for screen readers, and keeps the title as its name. The rule is the one of the panel's Publish button: the `published` field when the resource has it, or else the status, or else the date. Lists ask for these fields even without their columns. `@panneau/core` has `getItemPublication()` and `isItemLive()`, and `ListView` takes `itemPublication`. Nothing changes for a resource without a publication panel.
