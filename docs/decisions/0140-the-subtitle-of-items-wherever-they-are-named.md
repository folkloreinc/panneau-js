# 0140: The subtitle of items, wherever they are named

- Status: proposed
- Date: 2026-12-18
- Extends: [0029](0029-go-to-palette.md) and [0067](0067-relation-cards.md) (the `itemSubtitle` of resources), [0136](0136-list-requests-ask-only-for-the-fields-shown.md) (the fields that lists ask for)
- Part of: [#6](https://github.com/folkloreinc/panneau-js/issues/6)
- Changes: the table, the cards and the gallery of lists, the `list` widgets of dashboards, and the tooltips of subtitles

## Context

Some items are titled by an identifier that says nothing to a person: an order by its number (`ORD-2026-0195`), an invoice, a ticket or a booking by its code. The title is right: it is what people quote on the phone and in emails, and what they search for. But a list of numbers doesn't say who each one is for, and people open the items one by one to find the one they want.

The protocol already has the answer: `itemSubtitle` names the field shown under the title of an item ([0029](0029-go-to-palette.md)). The results of "Go to…", the options of relation pickers and the cards of related items show it ([0067](0067-relation-cards.md)). Lists didn't: the one place where people look at many items at once named them by their number only. The `list` widgets of dashboards didn't either.

A tooltip on the number, or a popover on hover, was considered. It hides the answer behind a gesture, one item at a time, and doesn't work on touch screens or for someone scanning a list.

Subtitles can be long: the name of an organization and of a person, 50 to 70 characters, more than the title.

## Decision

- **The principle.** A resource whose title is an opaque identifier (a number, a code) declares an `itemSubtitle` that says who or what the item is for: a customer, an organization and a person, a place. The title stays the identifier. The subtitle shows wherever the item is named in a list of items: lists, search results, pickers, the cards of related items and the `list` widgets. When the subtitle combines several values ("Northside College · Ada Lovelace"), the backend gives it as one field, out of forms (`notInForm`, [0071](0071-fields-out-of-forms.md)).
- **Lists show it under the title**, as text, in a smaller size and the muted color of text: in the cell of the title of the table, and under the title of the cards and of the gallery. The calendar, whose events are small, doesn't. An item without one, or with an empty value, shows its title only. A localized value shows in the locale of the interface, a reference by its label, as the title does (`toText()`).
- **One line, cut.** The subtitle takes one line, cut with an ellipsis, and its whole text is its tooltip (`title`). In the table, it widens the column of titles up to 24rem, then is cut: it never makes the table wider than its list, nor pushes the other columns out. The cards of related items and the results of "Go to…" already cut it on one line, and now have the tooltip too. The options of a picker keep their whole subtitle, on as many lines as it takes: choosing an item needs it whole.
- **Lists ask for it.** The field of the subtitle is one of the fields that a list asks for ([0136](0136-list-requests-ask-only-for-the-fields-shown.md)), except in the calendar, and so is it for a `list` widget.
- **The `list` widget** of a resource shows the subtitle of each item as its description, on one line, or whole with `settings.wrap`. A description cut on one line has its whole text as its tooltip, in every `list` widget.
- The skeleton of a list whose items have a subtitle draws a shorter line under each title.

## Consequences

- `@panneau/lists`: `ListView` takes `itemSubtitle`, and gives layouts `getItemSubtitle(item)`; the built-in table, cards and gallery show it. `getListFields()` and `useListFields()` take `itemSubtitle`. A layout of a plugin gets `getItemSubtitle` as the built-in ones do.
- `@panneau/app`: the list of a resource passes its `itemSubtitle`; a `list` widget on a resource asks for it and shows it, and the descriptions that a `list` widget cuts have their tooltip.
- `@panneau/fields`: the description of the card of a related item has its whole text as its tooltip.
- `@panneau/ui`: the description of an item of `CommandPalette` has its whole text as its tooltip.
- `@panneau/protocol`: the description of `itemSubtitle` says where it shows. No change to backends: a resource that already declares `itemSubtitle` shows it in its list.
- A resource that declared an `itemSubtitle` for its pickers only now shows it in its list too. One that doesn't want it there should leave it out: the subtitle is the same wherever the item is named.
