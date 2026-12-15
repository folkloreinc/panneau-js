# 0137: Deleting the items that go with an item

- Status: proposed
- Date: 2026-12-15
- Extends: [0017](0017-actions.md) (the dry run of an action), [0063](0063-undo-instead-of-a-confirmation.md) (the undo of `delete`)

## Context

Some items exist only for another one: the event created for an order, the variants of a product, the answers of a form, the sessions of a course. When an editor deletes the item, the others stay behind, out of sight: an event with no order still shows on the site, a variant with no product still counts in a stock. Editors delete them by hand, if they remember, from another list. Some sites delete them in a `deleting` hook, without telling the editor, and without a way to keep one.

The backend knows which items go with an item: a relation of its model, or a filter of the other list on the item, the same filters that say where an item is used ([0130](0130-where-an-item-is-used.md)). The editor knows whether they still want them. Panneau should ask, at the moment of the delete, and delete the chosen ones with the item, under the same rules as if they had deleted them one by one.

## Decision

### What the backend declares

- **A resource declares groups of related items** for the delete of its items: for each group, its id, the resource of its items, a label, and whether it is offered checked. The items of a group are those of the other resource that a filter of its list finds on the item (the filters of [0130](0130-where-an-item-is-used.md)), or that the resource gives itself. Children and dependents are the usual groups; a parent too, when it exists only for its item.
- **The definition says it on the action:** `"related": true` on the `delete` of such a resource. The action must answer dry runs (`"dryRun": true`), which the built-in `delete` does. Only `delete` (and its undo, `restore`) uses it for now; the protocol keeps it on actions, so that an action of a project ("Archive", with its children) can use it later.

### How the client learns them: the dry run

- **The dry run of the action lists the related items** of its selection, in `related` of its result, one entry per group: `{ "id": "events", "resource": "events", "label": "Events", "items": [{ "id": "12", "title": "…" }], "total": 1, "checked": true, "undoable": true }`. A group without items is left out.
- **Not in the item:** every read of every item would pay for a question asked only before a delete. **Not a new endpoint:** the dry run already answers "what would this action do" for a selection of ids or a query, with the policies of each item, and lists already ask it before they confirm.
- **Only the items the user may delete** are listed, by the policy of their own resource, and not those that are already in the selection.

### What the editor sees

- **Before a delete with `related`,** the client asks the dry run, for one item as for a selection. Without any related item, nothing changes: the delete of a resource with a trash runs at once, with "Undo" in its toast.
- **With related items, the delete asks first,** even when it is undoable: the editor has a choice to make, and a toast can't hold it. The confirmation lists each group as a checkbox, "Also delete", with its label and its count, and the titles of its first five items, then "and N more". Its button is the action's label.
- **Unchecked by default.** A deletion the editor didn't choose is worse than an item left behind, which they can still delete. A group whose items exist only for the item, such as the event created for an order, declares `"checked": true`.
- **A group is all or nothing:** one checkbox per group, not per item. Keeping some of them is done by hand afterwards, or by deleting the item alone.
- **Bulk deletes** ask the same way: the groups gather the related items of every selected item, without repeating one, and a query selection gets them from its dry run, as it gets its counts.

### How it runs and how it is undone

- **The request names the chosen items:** `"related": { "events": ["12"] }`, by group. The backend deletes those that are still related to the selection, with the `delete` of their own resource: its policy, its hooks, its trash, its check of items in use. An item that is no longer related, or that the user can no longer delete, is left alone.
- **The result says what went with the items:** `related` lists the groups and the items deleted with them, so that the toast can say "Deleted with 1 event".
- **The undo puts them back:** the `undo` of the result carries `related` too, with the items deleted in the groups whose resource has a trash, and `restore` restores them with the `restore` of their resource, by its policy. A group whose resource has no trash is `"undoable": false`: the confirmation says next to it that its items can't be put back.

### Limits

- **One level.** The related items are deleted by their resource's `delete`, but their own related items are not offered.
- **At most `UNDO_LIMIT` (100) items in a group.** A larger group is listed with its count and no items, and can't be checked: its items are deleted from their own list.
- **Shared items.** A group finds items related to the item, not items related only to it: an event of two orders is offered with each of them. A resource that cares gives its items itself and leaves the shared ones out.
- **Items that fail.** A related item that its resource can't delete when the action runs (in use, forbidden since the dry run) is left alone and isn't reported, as the dry run had nothing more to say about it.

## Consequences

- `@panneau/protocol`: `related` on `Action`, on `ActionRequest`, on `ActionResult` (`ActionRelatedGroup`) and on its `undo`, in the JSON Schema, the OpenAPI spec and `docs/protocol.md`. The mock backend lets a resource declare related groups (`deletesWith`), answers them in the dry run of `delete`, deletes them with it and restores them with its undo. The conformance kit deletes an item with its related items, checks that they are gone, runs the undo and checks that they are back.
- `@panneau/lists`: a list asks the dry run of an action with `related` for an item or a selection, and its confirmation lists the groups, with their checkboxes, and sends the chosen ones (`related` of `ListActionEvent`).
- `@panneau/app`: the header of an item does the same with its actions.
- `@panneau/actions`: the request of a run carries the chosen related items (`related` of `ActionTarget`), `previewAction()` asks the dry run of an action with `related` for an item or ids too, and the toast of the result says what was deleted with the items. The undo sends `related` back.
- `@panneau/intl`: the messages of the groups, in English and French.
- `laravel-panneau`: `Resource::deletesWith()` declares the groups (`DeletesWith::filter()`, `DeletesWith::using()`), the built-in `delete` and `restore` run on the chosen related items, and `run_action` of agents takes `related`.
