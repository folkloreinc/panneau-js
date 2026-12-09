---
'@panneau/protocol': patch
'@panneau/app': patch
---

Set the row limit of a dashboard `table` widget with `settings.maxRows` (decision 0128): a positive integer, or `null` for no limit. Without it, a table keeps its 8 rows (`WIDGET_TABLE_MAX_ROWS`), so existing definitions are unchanged. It applies to the data of a table and to its `settings.rows` on resources: `getWidgetSources()` cuts the rows at the limit, `checkWidgetData()` takes it as a third argument (`{ maxRows }`, 8 without it), `getTableMaxRows(widget)` reads it, and lint, the mock backend and conformance check it. The schemas of `settings.rows` and `TableWidgetData.rows` no longer have `maxItems: 8`: their descriptions say the rule, and the checks apply it. A client older than this release ignores `maxRows`: it keeps cutting at 8 rows, and draws the error for table data with more.
