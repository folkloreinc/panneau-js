---
'@panneau/ui': patch
---

The options of a list taller than its popover keep their height, and the list scrolls. In a `Select`, a `ComboBox` (so a relation field) or a `Menu` with more options than the popover has room for, the options shrank to the height of a small control: the description of an option was drawn over the label of the next one. The separators of a long menu keep their line too.
