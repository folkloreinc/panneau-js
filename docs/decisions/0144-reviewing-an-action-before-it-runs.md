# 0144: Reviewing an action before it runs

- Status: proposed
- Date: 2026-12-21
- Issue: [#788](https://github.com/folkloreinc/panneau-js/issues/788)
- Extends [0017](0017-actions.md) and [0023](0023-action-runner.md).

## Context

An import reads a file, or rows pasted in a text field, and saves what it read. Before it saves anything, the person who runs it needs to see what was read: one row per line, the lines that will fail and why, those that will be skipped (already there). Spreadsheets kept by hand have free-form cells, and an import that guesses wrong is hard to undo.

The dry run of [0017](0017-actions.md) can't say it: it comes before the parameters, and only counts items of a selection. Without a review, a project runs its import with a "save" checkbox left unchecked and puts what it read in the `message` of the result: plain text, which the person reads in a toast, and a second run with the box checked that nothing ties to the first.

The file of an import doesn't need direct uploads: without them, the parameters are sent in `multipart/form-data` ([protocol, Actions](../protocol.md#actions)).

## Decision

- **Opt-in, per action.** An action declares `"review": true`. The client only sends `review` to actions that declare it, since a backend that ignores the field would run the action. A review of an action that doesn't declare it answers `400` and runs nothing.
- **The request** is the request of a run, with `"review": true`: the same selection, the same values, files in `multipart/form-data` as for a run. The backend validates the values (a `422` keyed by paths inside `values`, as for a run) and runs nothing: nothing changes, nothing is queued, and the answer is never `202`. It can also refuse what it read with a `422` on the field (a file it can't read).
- **The answer** is a `200` action result with `review`:
    - `columns`: `{ id, label }`, in order;
    - `rows`: `values` by column id (a string, a number, a boolean or `null`), and, for a row that won't succeed, `status` (`failed` or `skipped`) and, optionally, `message`. A row without `status` will succeed;
    - `total`: how many rows were read, when the backend sends fewer (it may cap them);
    - `blocked`: the action won't run as reviewed, for instance because a failed row stops the whole import. `message` says why.

    `summary` counts the rows that will succeed, fail and be skipped, and `message` says what was read.

- **The parameters dialog has two steps.** Its button says "Review". The answer replaces the form with the summary and the table, whose failed and skipped rows have a badge and their message, and two buttons: "Back", which shows the form again with its values, and the action's own button, which runs it with the values that were reviewed. That button is disabled, with the reason next to it, when the review is `blocked` or when no row will succeed. A `422` of the run shows on the fields of the form, as without a review, and another error above them. The focus goes to the review when it shows, and back to the form's button, or its first field in error, when the form comes back. The dialog doesn't close while a review or a run is sent. ⌘ Enter in the review runs it, as its button does.
- **Agents.** `run_action` doesn't review yet: the confirmation it asks for keeps its dry run or its count.

## Consequences

- `@panneau/protocol`: `review` on actions and in action requests, `review` in action results (`ActionReview`).
- `@panneau/actions`: the review step of `ParametersDialog`, and `ActionRunnerProvider` opens the dialog for an action with `review` even without parameters.
- `laravel-panneau` answers reviews from a `review()` method of its actions ([laravel-panneau#471](https://github.com/folkloreinc/laravel-panneau/issues/471)).
- An import that a project wrote with a "save" checkbox becomes a review and a run.
