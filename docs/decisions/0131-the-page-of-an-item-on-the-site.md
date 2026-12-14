# 0131: The page of an item on the site, and a built-in action that opens it

- Status: accepted
- Date: 2026-12-14
- Extends: [0040](0040-row-links-and-open-mode.md) (the built-in item actions)
- Part of: [#689](https://github.com/folkloreinc/panneau-js/issues/689)

## Context

An admin often needs to open the page of an item on the public site, in a new tab, from its row and from its form. A `link` action can't say it: its `url` template fills `{field}` with the value encoded for a path segment, so an item can't give the whole URL of its page, and the page depends on the item (its slug, its locale, sometimes the domain of its site). Sites added a route of their own under the admin's path, which found the item and redirected to its page, and a `link` action to it on each resource.

That workaround also shows the action on items without a page (a draft, an unpublished screening, a type of item with no page), which lead to a `404`: the item would have to say `false` for the action in its abilities, which a backend computes per item only for its own actions.

## Decision

- **The item carries the URL of its page: `siteUrl`.** A string, the absolute URL of the item's page on the site as the public sees it (`https://festival.example.com/en/films/the-long-shore`), or `null`, or left out, for an item without a page. The backend decides per item: a draft, an unpublished item, a type without pages has none. It is read-only, like `id`, `version` and `abilities`: clients never send it, and a backend ignores it in a request.
    - `siteUrl` is a reserved key of items: a resource can't have a field with that name.
    - Items have it whatever `fields` asks for, and so does the header of an item (`GET /resources/{resource}/{id}/header`, [0123](0123-the-show-page-of-an-item.md)).
- **A built-in item action, `visit`, opens it.** On every resource, without being declared, the client shows `visit` on the items that have a `siteUrl`, and on no other:
    - a `link`, to `siteUrl` as it is, in a new tab without access to the admin (`target="_blank"`, `rel="noopener noreferrer"`);
    - **labeled "View on site"** in English and "Voir sur le site" in French, by the client in its locale. Not "View", which is the label of `show`;
    - **with the icon `external-link`** of Lucide, and the tone `info` of a link that leaves the admin ([0091](0091-actions-in-their-tones.md));
    - **placed in `row` and `form`**: the buttons of the item's row, after `show` and `edit`, and the header of the item, in its panel, its form and its page.
- **The id `visit` isn't an ability.** `view` stays the ability to see the item in the admin, which an item without a page still has. `"visit": false` in the abilities of an item hides the action, as for any link, but a backend doesn't need it: an item without `siteUrl` has no `visit`.
- **The definition declares nothing.** A backend that sends `siteUrl` on its items gets the action. `visit` is not one of `itemActions`, which picks among `show`, `edit`, `duplicate` and `delete`: a resource that wants no `visit` sends no `siteUrl`.
- **A declared action with the id `visit` replaces the built-in one**, as for the other built-in actions: its `label`, `icon`, `tone` or `placement` (`["menu"]` to put it in the menu of a row) over the built-in ones. It is a `link` (the schema checks it), it needs no `label`, and its URL is still the item's `siteUrl`: a `url` or a `route` on it is ignored.

## Not decided here

- **The preview of a draft** in the admin, which `features.preview` already covers ([0009](0009-preview-drafts-revisions.md)).
- **Several pages for one item** (one per site, one per locale): the item gives the one the user most likely wants, in the locale of the definition.
- **Raw placeholders in link templates** (`{+url}`): with `siteUrl`, no case needs them yet.

## Consequences

- `@panneau/protocol`: `SITE_URL_KEY` (`siteUrl`), `VISIT_ACTION` (`visit`) and `getSiteUrl(item)`; `visit` is a reserved action id and a built-in link (`BUILT_IN_ACTIONS`, `BUILT_IN_LINK_ACTIONS`); `siteUrl` in the schema of an item; `getItemHeaderKeys()` has it; `lintDefinition()` refuses a field named `siteUrl`. The mock backend keeps the `siteUrl` of its seed items, leaves it out of searches, and drops it from what a client sends, a create and a duplicate.
- `@panneau/core`: `getResourceActions()` adds `visit`, and `selectItemActions()` gives it the item's `siteUrl` as its link, or leaves it out.
- `@panneau/lists`: the icon and the tone of `visit`. `@panneau/intl`: its label, in English and French.
- laravel-panneau writes `siteUrl` on the items of a resource from one method of the resource, such as `Resource::siteUrl(object $item): ?string`, `null` by default, and nothing else: no route, no action. The route of a site's own that redirected to the page can go.
