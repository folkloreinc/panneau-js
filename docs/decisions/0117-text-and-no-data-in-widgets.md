# 0117: Text and no data in the built-in widgets

- Status: proposed
- Date: 2026-12-02
- Issue: [#584](https://github.com/folkloreinc/panneau-js/issues/584)
- Part of: [#6](https://github.com/folkloreinc/panneau-js/issues/6)
- Specifies: [0064](0064-dashboard-widgets.md) and [0089](0089-combined-widgets.md)

## Context

The built-in widgets draw numbers well, and text badly:

- a `list` cuts the description of each item to one line, with an ellipsis: an explanation of a few hundred characters can't be read;
- the cells of a `table` only hold numbers: a reference (a contract number, a code) can't be a column;
- the `value` of a `metric` is a required number: a backend that has no data for the period sends 0, which reads as a real zero.

## Decision

- **`settings.wrap: true` on a `list`** shows the whole description of each item, wrapped, instead of one line. How a widget is drawn belongs to its settings, not to its data (as `stacked`, `goodWhen`, `format`): the backend's data stays the same, and `lintDefinition()` refuses `wrap` on another type. `Tile` gets `descriptionLines`: `1` by default (unchanged), a number above clamps with `line-clamp`, `'all'` wraps. The protocol only exposes the boolean: a clamp would hide what the setting is there to show.
- **A list item whose `url` is on another origin opens in a new tab**, as an external link (`Tile`'s `external`). A relative URL, or an absolute one on the admin's origin, stays in the app.
- **A column of text in a `table`**: `{ "key", "label", "type": "text" }`. Its cells are strings, written as they are, never formatted, aligned to the start by default. `null` is "—", as for a number; a missing cell or an empty string is empty. A string in a column of numbers, or a number in a column of text, is wrong data. A text cell has no tone, word or format: the smallest shape that holds a reference.
- **Text columns count in the 6 columns** of a table (`WIDGET_TABLE_MAX_COLUMNS`). The cap keeps a table readable in a card; a reference takes at least the width of a number, so letting text columns past it would only make the table scroll sooner.
- **`value: null` in a `metric`** means no data. It is drawn as "—", read "No data" by assistive technologies (`Stat` with `value={null}`), with its label and its help, and nothing that compares or draws a number: no change, trend, target or parts, even if the data has them. A 0 stays a real 0. `hideEmpty` hides a `metric` without a value. A `stat` keeps a required number: its value is a count or a sum, which is 0 when there is nothing.

## Consequences

- Additive: data and settings that were valid stay valid and are drawn the same.
- A backend that checks the shapes (`checkWidgetData()`, `WidgetShape` of `laravel-panneau`) accepts the text columns and the `null` value. A client older than this change shows a widget with them as data in the wrong shape.
