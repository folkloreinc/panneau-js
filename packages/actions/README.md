# @panneau/actions

Runs the actions of lists and forms: parameters in a dialog, the action through a data adapter, its result, and queued runs. Why it is its own package: [decision 0023](../../docs/decisions/0023-action-runner.md).

```tsx
import { useQueryClient } from '@tanstack/react-query';

import {
    ActionRunnerProvider,
    ActionRuns,
    useActionPreview,
    useActionRunner,
} from '@panneau/actions';
import { createRestAdapter } from '@panneau/data';
import { invalidateActionResult } from '@panneau/data/query';
import { ListView } from '@panneau/lists';
import { PanneauRoot } from '@panneau/ui';

const adapter = createRestAdapter({ baseUrl: '/panneau/api' });

function App() {
    const client = useQueryClient();
    return (
        <PanneauRoot>
            <ActionRunnerProvider
                adapter={adapter}
                onResult={(result, { resource, target }) =>
                    invalidateActionResult(client, resource, result, target.selection)
                }
                onNavigate={(to) => navigate(typeof to === 'string' ? to : routeUrl(to))}
            >
                <Pages />
                <ActionRuns />
            </ActionRunnerProvider>
        </PanneauRoot>
    );
}

function Pages() {
    const runAction = useActionRunner('pages');
    const previewAction = useActionPreview('pages');
    return (
        <ListView
            list={list}
            items={items}
            columns={columns}
            actions={{ available: actions, onRun: runAction, preview: previewAction }}
        />
    );
}
```

| Export             | Content                                                                                                                                                                     |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@panneau/actions` | `ActionRunnerProvider`, `useActionRunner()`, `useActionPreview()`, `ActionRuns` and `useActionRuns()`, the dialogs (`ParametersDialog`, `ResultsDialog`), and their helpers |

## What the runner does

`useActionRunner(resource)` returns a function that takes a list's `ListActionEvent` (or `{ action, scope: 'item', item }` for the item of a form). Lists confirm the action first, when it asks for it; then the runner:

- **`server` actions:**
    1. asks for the parameters (`fields`, in their `layout`) in a dialog, with the forms of `@panneau/forms`: client validation, then the `422` errors of the action endpoint on the fields. That dialog is the confirmation of an action with parameters, which lists and the header of an item don't ask first (`asksConfirmation()` of `@panneau/core`): the `title` and `message` of its `confirm` head the form, and its `confirmLabel` and `cancelLabel` are those of the buttons;
    2. runs the action through the adapter, with the item or the selection (`ids`, or the list query with exceptions), or nothing for the resource;
    3. shows the result in a toast that names what it was done to (the item by the `itemTitle` of its resource, or the count of items): its `message`, the counts of what didn't succeed, and a "Details" button that lists those items with their message or reason. One toast per action and target: running it again replaces it ([decision 0062](../../docs/decisions/0062-toasts.md));
    4. calls `onResult` (refresh what it changed), opens the `download`, and goes to the `redirect`.
- **Queued runs** (`202`): no toast when they start (the runs button of the shell shows them), the runner checks the run every `pollInterval` until it ends, then shows its result as above, unless `ActionRuns` is on screen and the result says nothing more than its status. `ActionRuns` lists the runs, with their progress, a button to cancel them (when the adapter has `cancelActionRun()`), and one to dismiss them once they have ended.
- **`link` actions** go to their `url` (with `{id}`) or `route`, through `onNavigate`.
- **`client` actions** render the handler that their `component` names: one of `clientActions`, or of the plugins of `PanneauProvider` (`definePlugin({ actions: { 'share-dialog': ShareDialog } })`). It gets `ClientActionProps`, and ends with `onDone(result?)` or `onCancel()`.

**Undo** ([decision 0063](../../docs/decisions/0063-undo-instead-of-a-confirmation.md)). When a result has an `undo`, its toast has "Undo" for about 10 seconds: the runner runs that action of the resource on the items it lists, with its `params`, refreshes through `onResult`, and replaces the toast with a short one that says it was undone (or that it failed). The result of a queued run has no "Undo".

**Dry runs.** `useActionPreview(resource)` is the `preview` of a list's `actions`. For an action that declares `dryRun`, on every item matching a query ("Select all N items"), it asks the backend what the action would do without running it (`"dryRun": true`), so that the list's confirmation says how many items will really be skipped: the list only knows the abilities of the current page. `previewAction(adapter, resource, target)` does the same outside of React.

The function resolves with what happened (`{ status: 'done', result }`, `{ status: 'queued', run }` or `{ status: 'navigated', to }`), with `false` when the user cancelled the parameters (a list then keeps its selection), and rejects when the action failed (a list then shows it in a toast).

## The adapter

The runner only needs the action methods of a `DataAdapter`: `runAction()`, `getActionRun()` and, to cancel runs, `cancelActionRun()`. `createRestAdapter()` of `@panneau/data` has them. A product with its own API implements those three, and errors with a `problem` for validation errors (`422`). The runner doesn't need TanStack Query.

## Where to put it

Inside `PanneauRoot` (dialogs and toasts render there), and above the router of an app, so that it follows runs from page to page. It only knows the runs that it started.

The package layout, scripts and API reports are explained in [`docs/packages.md`](../../docs/packages.md).
