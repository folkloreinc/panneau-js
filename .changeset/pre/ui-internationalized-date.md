---
'@panneau/ui': patch
---

Declare `@internationalized/date` as a dependency. `DateRangePicker` imports it, and the build bundled its own copy of it next to React Aria's; with a strict package manager (pnpm without hoisting, Yarn PnP), the import failed.
