---
'@panneau/ui': patch
'@panneau/fields': patch
'@panneau/editor': patch
---

Read-only fields of every type now look read-only, the same way (decision 0138).

- Dates, date-times, numbers, durations and amounts kept the white box of an editable control when read-only: their box lost its read-only state. They are sunken now, as read-only texts already were.
- The box of a read-only control also takes the line of a separator, and hovering no longer darkens it. Themes set it with the new `--panneau-input-bg-readonly` and `--panneau-input-border-color-readonly` tokens.
- A read-only select shows its value at full contrast, without its arrow, instead of the faded look of a disabled one: `Select` takes `isReadOnly`.
- Read-only checkboxes, switches and radios fade their box, track or circle, and keep their label readable.
