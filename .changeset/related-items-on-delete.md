---
'@panneau/protocol': minor
'@panneau/actions': minor
'@panneau/lists': minor
'@panneau/app': minor
'@panneau/intl': minor
---

A delete can offer the items that go with the deleted ones (decision 0137): the event created for an order, the variants of a product. An action with `related` lists them, by group, in its dry run; the confirmation of a list and of the header of an item offers each group as a checkbox (unchecked unless the backend offers it checked), and the delete runs at once, as before, when nothing goes with the items. The request names the chosen items in `related`, the toast says what went with the items, and "Undo" puts them back. `@panneau/protocol` adds `related` to `Action`, `ActionRequest`, `ActionResult` (`ActionRelatedGroup`) and its `undo`, and to `run_action` of agents; the mock backend takes `deletesWith`, and the conformance kit checks a delete with related items (`writes.related`).
