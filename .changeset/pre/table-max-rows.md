---
'@panneau/protocol': minor
'@panneau/app': minor
---

Set the row limit of a dashboard `table` widget with `settings.maxRows` (decision 0128): a positive integer, or `null` for no limit. Without it, a table keeps its 8 rows (`WIDGET_TABLE_MAX_ROWS`), so existing definitions are unchanged. It applies to the data of a table and to its `settings.rows` on resources: the schema of a widget refuses more `rows` than the limit, `getWidgetSources()` cuts them at it, `checkWidgetData()` takes it as a third argument (`{ maxRows }`, 8 without it), `getTableMaxRows(widget)` reads it, and lint, the mock backend and conformance check it. The OpenAPI document and the JSON Schemas no longer have `maxItems: 8` on `settings.rows` and `TableWidgetData.rows`: their descriptions say the rule, which JSON Schema can't express.

**Older clients don't cut at 8, they fail:** a client before this release refuses a whole definition with a `table` of more than 8 `settings.rows` (the admin doesn't load), and draws the error of a table widget whose data has more than 8 rows. A backend should send more than 8 rows only once its clients are on this release.
