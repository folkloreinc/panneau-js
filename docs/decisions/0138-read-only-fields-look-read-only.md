# 0138: Read-only fields look read-only, whatever their type

- Status: proposed
- Date: 2026-12-16
- Extends: [0020](0020-default-theme-and-icons.md) (the default theme)

## Context

A form shows fields nobody edits in it: a computed value (`readOnly`), a field the user can't update (`abilities.update: false`, [0046](0046-abilities-in-the-ui.md)), a value another field decides. Each control had its own idea of that state. Texts were sunken. Dates, date-times, numbers, durations and amounts were not: they passed `data-readonly` to a group that sets that attribute itself, from its own prop, so their box stayed white and looked like a field to fill in. Selects were disabled, their value faded. Checkboxes, switches and radios only changed their cursor.

A form with a read-only text next to a read-only date showed two different things for the same state, and the date invited an edit that did nothing.

## Decision

- **Two states, with one look each, for every type.**
    - **Read-only**: the value is shown, and is still read, selected, copied and reached by the keyboard. Nothing edits it here.
    - **Disabled**: the control doesn't apply for now. It is skipped by the keyboard.
- **A read-only control with a box** (text, text area, number, duration, amount, date, date-time, time, date range, select, combo box, tags, rich text) draws it sunken, with the line of a separator instead of the line of a control, and hovering doesn't change it. Its text keeps the text color: it is never faded. It keeps its focus ring.
    - The look lives in one place, the shared control of `@panneau/ui` (`Field.module.css`, on `[data-readonly]` and `[readonly]`), with two tokens of the input: `--panneau-input-bg-readonly` and `--panneau-input-border-color-readonly`. A control marks its box with `data-readonly` and gets the look; it doesn't style the state itself.
    - **It offers nothing to change the value**: no calendar button, steppers, arrow of a list, clear or remove button. Typing, the arrow keys and the wheel don't change it.
- **A read-only control without a box** (checkbox, switch, radio) fades its mark (the box, the track, the circle) as a disabled one does, and keeps its label in the text color, with the default cursor.
- **A control that has no read-only state of its own** is disabled to be read-only, and drawn as read-only when it has a box: the button of a select (`Select` takes `isReadOnly`). Sliders and segmented controls keep the disabled look: they have no box, and their value reads from the position of a mark.
- **Disabled** stays as it was: the control faded (its opacity lowered), with the `not-allowed` cursor.
- **Fields without a control** (relations, files, media, repeaters) already show their value alone, without their buttons to add, remove or reorder: unchanged.

## Consequences

- `@panneau/ui`: the read-only look of the shared control, the `bg-readonly` and `border-color-readonly` tokens of `inputTokens`, `Select` takes `isReadOnly`, `DatePicker` and `NumberInput` give `isReadOnly` to their group, and `Checkbox`, `Switch` and `RadioGroup` fade their mark. A theme can set `--panneau-readonly-mark-opacity`.
- `@panneau/fields`: the `select` type gives `readOnly` to its select instead of disabling it.
- `@panneau/editor`: the rich text field reads the same two tokens.
- The story `Fields/All types/Read-only` checks that the box of every type is marked and drawn read-only: a new type that forgets the state fails it.
- No change to the protocol or to backends: a field is read-only from `readOnly` or `abilities.update`, as before.
