---
'@panneau/protocol': minor
'@panneau/ui': minor
'@panneau/intl': minor
'@panneau/app': minor
---

Text and no data in the built-in dashboard widgets ([decision 0117](https://github.com/folkloreinc/panneau-js/blob/v5.x/docs/decisions/0117-text-and-no-data-in-widgets.md)):

- `settings.wrap: true` on a `list` widget shows the whole description of each item, wrapped, instead of one line cut with an ellipsis. An item whose `url` is on another origin opens in a new tab.
- A `table` widget takes columns of text: `{ "key", "label", "type": "text" }`, whose cells are strings (or `null`), written as they are and aligned to the start. They count in the 6 columns of a table.
- The `value` of a `metric` widget can be `null`, for no data: drawn as "—", read "No data", with its help, and without its change, trend, target or parts. A 0 stays a 0.
- `@panneau/ui`: `Tile` takes `descriptionLines` (`1` by default, a number of lines, or `'all'`), and `Stat` takes `value={null}` for no data.
