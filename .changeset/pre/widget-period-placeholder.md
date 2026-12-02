---
'@panneau/app': patch
---

When the period of a dashboard changes, a widget no longer keeps the data of the previous period while the next one loads or after its request fails: it shows its skeleton, then its error, until the data of the new period arrives. A widget that follows its list still keeps its data while the list's other filters change.
