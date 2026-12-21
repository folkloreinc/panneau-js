---
'@panneau/protocol': patch
'@panneau/actions': patch
'@panneau/intl': patch
'@panneau/core': patch
---

Review an action before it runs (decision 0144). An action declares `review: true`: its parameters dialog then asks for a review (`"review": true` in the request), and shows what the action will do, as rows in a table, with the rows that will fail or be skipped and why, before it runs with the values that were reviewed. "Back" shows the parameters again, with their values. The action's button is disabled, with the reason next to it, when the review is `blocked` or when no row is ready. `@panneau/protocol` adds `review` to actions, to action requests and to action results (`ActionReview`), and `ParametersDialog` takes `onReview`, and `asksConfirmation()` of `@panneau/core` leaves an action with `review` to that dialog.
