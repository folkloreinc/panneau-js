# 0128: The row limit of a table, set per table

- Status: accepted
- Date: 2026-12-09
- Amends: [0089](0089-combined-widgets.md) (the cap of 8 rows of a `table`)
- Issue: [#672](https://github.com/folkloreinc/panneau-js/issues/672)

## Context

0089 caps a `table` widget at 8 rows, its data and its `settings.rows` on resources alike, to keep a card short and the reads of a table on resources bounded (4 per row). The cap is in the protocol: `getWidgetSources()` drops the rows past the eighth without a word, `checkWidgetData()` refuses data with more and the client draws the error, and the schemas set `maxItems: 8`.

A panel of statistics needs a table of ten rows: the ten parts of one whole, compared in one card. Split in two cards, the comparison the table is for is lost. Nothing in the client needs 8: the table grows with its rows, and scrolls sideways on a phone.

## Decision

- **`settings.maxRows` on a `table`:** a positive integer, the most rows of its data or of its `settings.rows`; `null` for no limit. Without it, the limit stays 8 (`WIDGET_TABLE_MAX_ROWS`, now the default), so the definitions that don't set it are unchanged. A table with data of its own may have `maxRows` as its only setting.
- **The schemas say the rule, the checks apply it.** A JSON Schema can't tie the length of an array to a setting next to it, and the data of a widget doesn't carry its settings: `settings.rows` and `TableWidgetData.rows` lose their `maxItems`, and their descriptions say "at most `maxRows`, 8 without it".
    - The zod schema of a widget refines it: a `table` with more `settings.rows` than its limit is refused, as the `.max(8)` it replaces was, so a client that only parses the definition (`checkDefinition()`, `validateBootConfig()`) still refuses it instead of cutting the rows without a word. The refinement isn't in the OpenAPI document or the JSON Schemas: a backend that validates against them alone counts the rows itself.
    - `getWidgetSources()` cuts `settings.rows` at the limit: at `maxRows` when it is a positive integer, nowhere when it is `null`, at 8 when it is absent or anything else.
    - `checkWidgetData(type, data, { maxRows })` refuses table data with more rows than the limit, by the same rule. The option is optional: without it the limit is 8, so the callers that don't pass it keep the cap. `getTableMaxRows(widget)` reads the limit of a widget.
    - `lintDefinition()` takes `maxRows` on a `table` only.
    - The mock backend refuses table data with more rows than its widget's limit, and conformance fails it.
- **Other caps stay.** The lines of a `series` (`WIDGET_SOURCES_MAX`), the items of a `list` and a `breakdown`, and the columns of a `table` keep their fixed caps. Each can get a setting of its own the same way when a real page needs it.

## Consequences

- A table shows as many rows as its definition says. A table on resources reads 4 times per row: `maxRows` is also the definition's say on that cost, and data of its own stays the way to one request.
- **A client older than `maxRows` doesn't cut at 8: it fails.** Its schema has `.max(8)` on `settings.rows`, so a definition with a `table` of more than 8 `rows` is refused whole, and the admin doesn't load. For a table with data of its own, it ignores `maxRows` and draws the error of the widget for data with more than 8 rows. A backend sends more than 8 `rows`, or more than 8 rows of data, only once its clients are on `@panneau/*` with this decision. `maxRows` alone, at 8 or below, is safe: an older client ignores the key.
- A backend leaves `maxRows` out when a table keeps 8 rows, so its definitions stay the same.
