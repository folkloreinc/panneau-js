# 0133: Items that are not live, dimmed in lists

- Status: accepted
- Date: 2026-12-14
- Extends: [0065](0065-compound-fields.md) and [0075](0075-panels-of-a-form-sidebar.md) (the `publication` component and panel)

## Context

A list doesn't say which of its items the public can see. A resource that publishes its items usually shows a `published` column, a check mark on almost every row: noisy where everything is published, and easy to miss where an item isn't. Editors open drafts thinking they are live, or look for why an item doesn't show on the site.

The form already knows: its `publication` panel shows the state of the item (Published, Scheduled, Not published), from the `published` field, the status or the date ([0065](0065-compound-fields.md), [0075](0075-panels-of-a-form-sidebar.md)). `itemStatus` ([0103](0103-the-status-of-an-item.md)) names a field of states, but a resource that publishes with a boolean has none, and a badge on every row would be the noise we want to avoid.

## Decision

- **Lists dim the items that are not live**, on resources whose form has a `publication` panel (`{ "type": "sidebar", "panel": "publication" }`) or component (`{ "type": "component", "component": "publication" }`), anywhere in its layout. The resource declares nothing more.
- **Not live** means not published, or scheduled for later. It follows the rule of the panel's Publish button, with the names of the panel's `props` and their defaults:
    - the `published` field (`published`), when the resource has it: an item is published when its value is `true` (or `1`, from a column without a cast);
    - or else the status (`status`), when one of its options is the published status (`publishedStatus`, `published`): an item is published with that value;
    - or else the publication date alone (`publishedAt`, `published_at`): an item with a date is published.
    - A publication date in the future makes a published item scheduled, so it is not live yet. A resource without any of these fields has no notion of publication.
- **What it looks like.** The table, the cards and the gallery show the title of the item in the muted text color, with its thumbnail or image at half opacity. Nothing else changes: no badge, no column, no row background, and the row's actions, selection and links work as for any item. The look is meant to be quiet; a badge can come later if dimming isn't enough.
- **Screen readers** hear it: "Not published" ("Non publié") is the description of the title's link (`aria-describedby`), visually hidden. The name of the link stays the title, so that a test or an agent finds an item by its title whatever its state. A title without a link ends with ", Not published", visually hidden.
- **Lists ask for the fields** that say whether an item is live (`fields=` of the query) even when they don't show their columns. A backend that ignores `fields` gives them anyway.
- **The calendar** doesn't dim its items: it already shows `itemStatus`, and its events are often dated in the future.

## Consequences

- `@panneau/core`: `getItemPublication(resource)` gives the publication of a resource's items, or `null`, and `isItemLive(item, publication, now?)` whether an item is live.
- `@panneau/lists`: `ListView` takes `itemPublication`, and layouts `isItemUnpublished(item)`; `getListFields()` and `useListFields()` take `itemPublication`. The table, cards and gallery mark the item with `data-unpublished`.
- `@panneau/intl`: `panneau.lists.unpublishedItem`.
- `@panneau/app`: the list of a resource passes its publication to `ListView`.
- No change to the protocol or to backends.
