# 0144: A filter's default value

- Status: accepted
- Date: 2026-12-20
- Issues: [#731](https://github.com/folkloreinc/panneau-js/issues/731)
- Changes: the `default` of a filter in the protocol, and the list state of `@panneau/core`

## Context

A filter of a list could declare a `default`, but no client read it: the list opened on every item. Some lists only make sense, or are only fast, with a filter set: the entries of one batch among millions of rows, which the backend only answers for one batch at a time. Such a list opened empty until the user picked a value.

The default sort of a list ([0022](0022-lists-render-core-state.md)) already works this way: it applies until the user sorts, it isn't written to the URL, and going back to it is a click.

## Decision

- **A list opens with the `default` of each filter applied**: in its first request (`filter[batch]=12`), in the filter's control and as its chip, and in "Filtered" ([0127](0127-a-filtered-list-says-so.md)). An empty default (`null`, `""`, `[]`, `{}`) is no default.
- **What the user chooses wins**: a value from the URL or a link, and the view the browser remembers ([0042](0042-list-view-columns-and-remembered-view.md)). A URL that sets other parameters of the list (a page, a sort) but not this filter still gets its default.
- **Removing the value shows every item**, as for any filter: its chip, its control's empty choice, "Clear" of the filters. A default is where the list starts, not a constraint. Since the list without a parameter is the default, "every item" is kept as an empty value, `filter[batch]=`, in the URL and in the remembered view, so that a reload or a link keeps it. That empty value never reaches the backend: the request leaves the filter out.
- **The default isn't written** to the URL or remembered: choosing it again gives the list without the parameter, and `resetQuery()` goes back to the defaults.
- **"All matching" selections** and the calendar carry the filters the list shows, defaults included.

## Consequences

- `ListDefaults` of `@panneau/core` has `filter`, the default values by filter id. `createList()` reads them from the filters of the resolved list, and the `List` of `@panneau/lists` from its `filters`.
- A list that the backend can't answer without a value still offers "every item", which then shows no items. A filter that can't be emptied (`required`) would be a decision of its own.
- The protocol is unchanged: `default` was already a property of `Filter`. Its meaning is now written down.
