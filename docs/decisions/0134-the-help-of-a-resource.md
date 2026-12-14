# 0134: The help of a resource, behind a button in its header

- Status: accepted
- Date: 2026-12-14
- Extends: [0106](0106-five-tools-for-agents.md) (the `description` of a resource)

## Context

Some resources need explaining to the people who use them, and the explanation isn't obvious from the form: items that another resource creates on its own (an order that creates an unpublished event), types that differ in what they hold (a feature, a short, a group of films), a state that the site reads in a particular way. Today that knowledge lives in the heads of the people who built the admin, or in a document nobody opens.

`description` ([0106](0106-five-tools-for-agents.md)) is one sentence that says what the resource holds, for agents first, and the list shows it under its title. It is too short for this, and text on the page would be read once and then be in the way every day after.

## Decision

- **A resource can have `help`**: how it works, for the people who use it, in their language. Optional, a string.
- **Plain text, with two rules**: paragraphs are separated by a blank line, and a paragraph whose lines all start with `- ` is a list. No Markdown beyond that: no links, no emphasis, no headings. It is enough for a few paragraphs and a list of types, and a backend writes it without escaping anything.
- **Behind a help button** (the icon `circle-help`, "Help: {resource}"), first among the actions of the header of the list and of the form of the resource. It opens a popover with the text, which Escape or a click outside closes. Nothing shows without `help`.
- **Not on the page**: it stays out of the way of the people who know it, and is where they look the first time.
- **`description` doesn't change**: one sentence, for agents and under the title of the list. A resource can have both; `help` doesn't repeat `description`.

## Not decided here

- **The help of a type** of items, or of an action. A resource's `help` can describe its types for now.
- **A help panel** in the sidebar that follows the field in focus, which the roadmap mentions. The field's own `help` already shows under it.
- **Richer text** (links, emphasis). To add if a help needs it, as Markdown, which the two rules above don't contradict.

## Consequences

- `@panneau/protocol`: `help` on `Resource`.
- `@panneau/app`: `ResourceHelp`, in the header of the list and of the form.
- `@panneau/intl`: `panneau.app.resourceHelp`.
- Backends: `help` on the resources that need it. `folklore/laravel-panneau` gets a `help()` method on resources.
