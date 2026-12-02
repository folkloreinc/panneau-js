---
'@panneau/app': patch
---

The lists of the app change their query (filter, sort, page) through the app's history: each query gets its own history entry, so Back and Forward between the queries of a list restore the scroll each one was left at, and the leave guards see those moves (#562). `createHistoryRouter` of `@panneau/core` is unchanged, for lists outside the app.
