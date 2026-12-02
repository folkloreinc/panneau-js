---
'@panneau/protocol': patch
---

`checkValues()` checks the sub-fields of a localized group or repeater in each locale (`gallery.fr.0.caption`): a localized field used to stop after its own rules, so these sub-fields were never checked on the client.
