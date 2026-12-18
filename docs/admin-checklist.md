# The checklist of a complete admin

An admin that works is not yet an admin that feels finished. Sites that move to Panneau 5 tend to miss the same things: a home page that is a grid of resources, a form that is one long column, a "published" checkbox lost among the fields, no way to open the item on the site. This guide lists what a complete admin has, one section per convention, and how to declare each one in the [definition](protocol.md).

Each site is a bit different. The point of each section is the judgment, not the rule: **when** the convention applies, what the usual variations are, and when to leave it out. A section has:

- **What** it is;
- **When** it applies, with its variations;
- **Definition**: what it takes in the protocol;
- **Story**: where to see it.

The stories are [`Recipes/Complete admin`](../packages/app/src/recipes/CompleteAdmin.stories.tsx) (run `npm run storybook`): the whole app, on the mock backend, for a small film festival whose definition is [`packages/app/src/__fixtures__/festival.ts`](../packages/app/src/__fixtures__/festival.ts). Each story opens a page, and every link of the app works from there.

The server side of each convention, with `laravel-panneau`, is in its own [`docs/admin-checklist.md`](https://github.com/folkloreinc/laravel-panneau/blob/v5.x/docs/admin-checklist.md).

## The list

- [ ] [Home is a dashboard](#home-is-a-dashboard), whose numbers lead to action and link to their lists.
- [ ] [Theme and logo](#theme-and-logo): the brand's accent, light and dark, and its logo.
- [ ] [An icon for every resource](#an-icon-for-every-resource).
- [ ] [Secondary resources in a collapsed group](#secondary-resources-in-a-collapsed-group) of the menu.
- [ ] [Switches for on/off settings](#switches-for-onoff-settings); checkboxes for choices.
- [ ] [A publication sidebar](#a-publication-sidebar) for what gets published, or the item's status in the aside.
- [ ] [Where an item is used](#where-an-item-is-used), in a collapsed panel of the aside, on what other items point to.
- [ ] [Tabs for long forms](#tabs-for-long-forms); short forms stay one column.
- [ ] [Rows for short related fields](#rows-for-short-related-fields).
- [ ] [The item's address](#the-items-address) in its settings, with a link to it.
- [ ] [A "View" action](#a-view-action) on the items that have a page on the site, from their `siteUrl`.
- [ ] [Filters that match the dashboard's links](#filters-that-match-the-dashboards-links), and sorts.
- [ ] [Thumbnails in lists and search](#thumbnails-in-lists-and-search) for the resources whose items usually have an image.
- [ ] [A subtitle for items titled by a number](#a-subtitle-for-items-titled-by-a-number): who or what each order, invoice or ticket is for.

## Home is a dashboard

**What.** The home page is the built-in `dashboard`: a few numbers, lists and charts about the site, in place of the list of the resources ([decision 0064](decisions/0064-dashboard-widgets.md), [0084](decisions/0084-overviews.md)).

**When.** Almost always: the menu already lists the resources, so a grid of them says nothing new. What goes on it is where judgment matters:

- **Show what someone has to act on, not vanity counts.** "Films to review: 2", "Orders to pay: 3", "Screenings not published: 1" each call for a task. "Films: 148" doesn't; leave it to the list.
- **Every number links to the list it counts.** A `stat` on a resource does it by itself: it counts the list with its `query`, and links to the list with that query. That is why the list needs [the filters the dashboard uses](#filters-that-match-the-dashboards-links).
- **Lists of the next or latest items**: the next screenings, the latest orders, the drafts last edited. Five items, the most useful first.
- **A series over time, and a breakdown, when the data supports it**: orders per week, orders by status. A site with ten orders a year doesn't need a chart; a series of zeros is noise.
- Four stats in a row, then lists side by side, then the charts, is a good default. Fewer widgets are better than a full page nobody reads.
- A site whose editors only write content may have little to act on: a "Drafts" list and "Latest published" are enough. A dashboard page of its own (`pages.<id>` with the `dashboard` component) holds the analytics that the home page shouldn't.

**Definition.** `pages.home` is the `dashboard`, and `dashboard.widgets` are its widgets. Widgets on a resource read its list; a `series` and a `breakdown` read the [aggregates](protocol.md#aggregates) that the list declares.

```jsonc
"pages": { "home": { "component": "dashboard" } },
"dashboard": {
    "widgets": [
        { "id": "films-to-review", "type": "stat", "label": "Films to review",
          "settings": { "resource": "films", "query": { "filter[status]": "review" } } },
        { "id": "orders-to-pay", "type": "stat", "label": "Orders to pay",
          "settings": { "resource": "orders", "query": { "filter[status]": "approved" } } },
        { "id": "next-screenings", "type": "list", "label": "Next screenings",
          "settings": { "resource": "screenings",
                        "query": { "filter[upcoming]": "true", "sort": "starts_at" } } },
        { "id": "orders-per-week", "type": "series", "label": "Orders per week", "width": 8,
          "settings": { "resource": "orders", "group": "week:created_at" } },
        { "id": "orders-by-status", "type": "breakdown", "label": "Orders by status", "width": 4,
          "settings": { "resource": "orders", "group": "status" } }
    ]
}
```

```jsonc
// The resource "orders": what its aggregates can group and sum
"list": { "aggregates": { "sum": ["total"], "groupBy": ["status", "pass"], "dates": ["created_at"] } }
```

- A `list` widget shows the badge of the first `select` column of the list: put the status before other selects in `list.columns`.
- `lintDefinition()` of `@panneau/protocol/runtime` checks that each widget's resource, filters and aggregates exist. Run it in a test of the definition.

**Story.** `Recipes/Complete admin` › **Home**, and **From The Dashboard**, which follows a number to its filtered list.

## Theme and logo

**What.** The admin takes the brand's accent color, in the light and the dark scheme, and its logo, drawn in the square at the top of the sidebar, on the accent ([decision 0024](decisions/0024-theme-model.md)).

**When.** Always, but lightly: the accent and the logo are enough for the admin to feel like the site's. Keep the rest of the default theme: surfaces, tones and states mean the same in every admin.

- The dark scheme needs its own accent: the brand's color is often too dark on a dark surface. A lighter tint, with dark text on it, reads better.
- Check the contrast of `accent-text` on `accent`, 4.5:1 at least: the main buttons are drawn with them.
- A logo that is a square SVG with its own margins fits best; white on the accent, or the brand's mark. A wordmark too wide for the square is better left out: the name of the site is next to it.

**Definition.**

```jsonc
"logo": "/images/admin-logo.svg",
"theme": {
    "tokens": {
        "panneau-color-accent": "#0f766e",
        "panneau-color-accent-hover": "#115e59",
        "panneau-color-accent-text": "#ffffff",
        "panneau-color-accent-subtle": "#e6f4f1"
    },
    "dark": {
        "panneau-color-accent": "#5eead4",
        "panneau-color-accent-hover": "#99f6e4",
        "panneau-color-accent-text": "#042f2e",
        "panneau-color-accent-subtle": "#12302c"
    }
}
```

**Story.** **Home** (the logo on the accent); switch the scheme in the user's menu.

## An icon for every resource

**What.** Each resource has an `icon`, a [Lucide](https://lucide.dev/icons) name, shown in the menu, in the results of "Go to…", in the cards of the home page without a dashboard, and next to its title in its list.

**When.** Every resource. Pick the icon of the thing, not of the action: `clapperboard` for films, `calendar-days` for screenings, `receipt` for orders, `file-text` for pages, `tags` for themes, `map-pin` for venues. Two resources with the same icon are hard to tell apart in a collapsed sidebar: change one.

**Definition.**

```jsonc
{ "id": "films", "label": { "singular": "film", "plural": "films" }, "icon": "clapperboard", … }
```

Menu entries, the types of a resource, block types and actions take an `icon` the same way.

**Story.** **Home**: the menu; collapse the sidebar to see the icons alone.

## Secondary resources in a collapsed group

**What.** Resources that are opened rarely, such as taxonomies (themes, categories), settings and reference data (venues, redirects, users), are in a group of the menu that is collapsed until the user opens it ([decision 0079](decisions/0079-collapsible-groups-and-emphasized-entries.md)). The browser remembers the user's choice.

**When.** When the menu has more than about six entries, or when some of them are opened once a season. The test is how often an editor opens it, not how important it is: the venues of a festival matter, but they are set once. Variations:

- the main resource gets `"emphasis": true`, in bold;
- the groups of what people use every day (Program, Box office, Site) stay open, without `collapsible`;
- a group that holds the current page opens, even when it is collapsed.

**Definition.**

```jsonc
"menus": {
    "main": [
        { "type": "group", "label": "Program", "children": [
            { "type": "resource", "resource": "films", "emphasis": true },
            { "type": "resource", "resource": "screenings" }
        ] },
        { "type": "group", "label": "Box office", "children": [{ "type": "resource", "resource": "orders" }] },
        { "type": "group", "label": "Settings", "collapsed": true, "children": [
            { "type": "resource", "resource": "themes" },
            { "type": "resource", "resource": "venues" },
            { "type": "resource", "resource": "redirects" }
        ] },
        { "type": "separator" },
        { "type": "link", "label": "View the site", "url": "https://festival.example.com", "external": true }
    ]
}
```

**Story.** **Home**: "Settings" is collapsed.

## Switches for on/off settings

**What.** A setting that is on or off (published, available online, free, featured, sold out) is a `boolean` field with the `switch` widget: it reads as a setting that takes effect, and its label says what is on.

**When.** For a state of the item. Keep checkboxes for:

- **a choice among several**: "Shown on: Festival site, Young audiences site" is a `select` with `multiple` and the `checkboxes` widget, not one switch per site;
- **a statement the user makes**, like a consent: "I confirm the rights are cleared" is a `boolean` with its default checkbox.

Label the switch with what is on ("Available online"), not with a question. A short `help` says what it changes, when that isn't obvious ("Shown first on the home page of the site").

**Definition.**

```jsonc
{ "name": "featured", "type": "boolean", "label": "Featured",
  "help": "Shown first on the home page of the site.", "settings": { "widget": "switch" } },
{ "name": "sites", "type": "select", "label": "Shown on", "multiple": true,
  "options": [{ "value": "main", "label": "Festival site" }, { "value": "kids", "label": "Young audiences site" }],
  "settings": { "widget": "checkboxes" } }
```

**Story.** **Form**: the settings in the aside; **Short Form**: "Free" and "Sold out".

## A publication sidebar

**What.** What gets published has, in the aside of its form, the `publication` panel: the state of the item (Published, Scheduled, Not published) as a badge, its fields, and Publish or Unpublish, which sets them and saves ([decision 0075](decisions/0075-panels-of-a-form-sidebar.md)). Under it, a **Settings** panel holds the rest of what isn't content: [the item's address](#the-items-address), its [switches](#switches-for-onoff-settings), and where it is placed (the sites it shows on, its theme, its section on the home page).

**When.** For every resource that has a publication: a `published` switch, a `status` whose options include a published one, or both, and usually a `published_at` date.

- **A status**, `select` with tones (Draft, In review, Published), when items go through steps: the panel takes its label and tone. **A switch**, `published`, when they are simply on or off. The panel reads `status`, `published` and `published_at` by default.
- **An item with a status that isn't a publication**, such as an order (pending, approved, paid, cancelled), puts that status in the aside the same way, in a panel of its own without `panel`, with its dates. Then the main column is only what the item says.
- Settings that are part of the content (a section, themes) stay in the form, in a [tab](#tabs-for-long-forms) of their own; the aside is for what decides where and whether the item shows.
- The aside goes below the form on narrow screens, behind a button: keep it to a few short fields.
- What other items point to also has, at the end of the aside, [where it is used](#where-an-item-is-used).

**Definition.** The `publication` panel comes with the plugin `publicationPlugin` of `@panneau/forms/publication`, which the app needs in its `plugins`:

```ts
import { createPanneauApp } from '@panneau/app';
import { publicationPlugin } from '@panneau/forms/publication';

createPanneauApp({ element, plugins: [publicationPlugin] });
```

```jsonc
"form": {
    "layout": [
        /* the content */
        { "type": "sidebar", "panel": "publication", "label": "Publication", "children": [
            { "type": "field", "name": "status" },
            { "type": "field", "name": "published_at" }
        ] },
        { "type": "sidebar", "label": "Settings", "children": [
            { "type": "field", "name": "slug" },
            { "type": "field", "name": "featured" },
            { "type": "field", "name": "free" },
            { "type": "field", "name": "sites" }
        ] }
    ]
}
```

```jsonc
// An order: its status in the aside, without the publication panel
{
    "type": "sidebar",
    "label": "Order",
    "children": [
        { "type": "field", "name": "status" },
        { "type": "field", "name": "paid_at" },
        { "type": "field", "name": "created_at" },
    ],
}
```

Set `itemStatus` to the status field too: relation pickers and cards then show it as a badge next to the item's title ([decision 0103](decisions/0103-the-status-of-an-item.md)).

**Story.** **Form** (a status, published), **Short Form** (a switch, not published), **Status In The Aside** (an order).

## Where an item is used

**What.** The `usages` panel, in the aside of a form, lists the items of other resources that point to this one ([decision 0130](decisions/0130-where-an-item-is-used.md)). Each source shows its count, its first five items, and, when it has more, "See all", which opens the other list filtered on the item. It tells an editor what a change or a deletion will affect.

**When.** On what other items point to, and that someone might change or delete: the media of a library, taxonomies (themes, categories, roles), people, venues, sites, editions or collections. Not on leaf items that nothing references, such as orders, and usually screenings.

- **A resource that only narrows another one**, such as a "categories" resource that holds the taxonomies of one type for the picker of a field, has no filter of its own pointing to it: leave the panel off there, and point the filters at the resource whose form people actually open.
- **One source per relation:** a `relation` filter on the list of the resource that does the pointing, with `resource` set to the referenced one. The panel finds them in the definition. Give the filter `"control": false` when only the panel's links set it ([decision 0129](decisions/0129-a-filter-without-a-control.md)); keep its control when people also filter that list by it from its toolbar, as films by theme.
- **Media** are used through the `image` and `media` fields of other resources: each list that uses them has a `relation` filter on the library (`"resource": "images"`), which takes one value unless it is `multiple`.
- **`props.sources`** keeps some of the sources, in its order: `screenings`, or `films:poster` for one filter of a resource.
- **Keep it fast.** Start the panel collapsed (`"collapsed": true`): nothing is read until the user opens it, and the browser remembers the choice. Each source is one list request, a count and five titles, so the backend's filter must be a join on a pivot table or a foreign key, with an index, never a text search in a JSON column. A source whose list is slow by itself makes the panel slow: measure each source once.
- **Check each source.** A filter the backend ignores returns every item, and the panel then says that everything uses the item: open the panel on an item used once, and on one used nowhere. Pick filter ids that don't clash with a parameter the backend already reads with another meaning, such as `type`, which a library reads as the type of its media.

**Definition.**

```jsonc
// The resource "venues": the panel at the end of the aside of its form
"form": {
    "layout": [
        { "type": "field", "name": "name" },
        { "type": "field", "name": "capacity" },
        { "type": "sidebar", "panel": "usages", "label": "Used in", "collapsed": true }
    ]
}
```

```jsonc
// The resource "screenings": the source, a filter that only the panel's links set
"list": {
    "filters": [{ "id": "venue", "type": "relation", "resource": "venues", "control": false }]
}
```

```jsonc
// Some of the sources, in this order
{
    "type": "sidebar",
    "panel": "usages",
    "label": "Used in",
    "collapsed": true,
    "props": { "sources": ["films:poster", "pages"] },
}
```

The panel of a venue asks the backend for `GET /resources/screenings?filter[venue]=1&perPage=5&fields=title`: the list of screenings filtered on the venue, which "See all" opens.

**Story.** **Used In** (a venue: its six screenings, the first five, and "See all" to the list filtered on it). The forms of themes and of images have the panel too.

## Tabs for long forms

**What.** A long form is split into tabs, each one a concern: content, media, classification, credits, access.

**When.** When the form has many fields (more than a screen and a half), or clearly separate concerns that different people fill in. The criteria:

- **A tab per concern, not per field type.** "Credits" holds the director, the producers and the cast; it isn't "Text fields".
- **The first tab is what everyone fills in**: the title and the main text. Required fields belong there, where everyone sees them.
- **Two to five tabs.** One tab is no tab; past five, some of them are sections.
- **Short forms stay one column**: a screening (a film, dates, a venue) or a page (a title, a text) has no tabs. A `section` with a title, collapsible when it is rarely used (SEO, sharing), is the step between one column and tabs.
- What goes in the aside ([publication, settings](#a-publication-sidebar)) stays out of the tabs: it stays in view whichever tab is open.

**Definition.**

```jsonc
"form": {
    "layout": [
        { "type": "tabs", "children": [
            { "type": "tab", "label": "Content", "children": [
                { "type": "field", "name": "title" },
                { "type": "field", "name": "original_title" },
                { "type": "row", "children": [/* year, duration, country */] },
                { "type": "field", "name": "synopsis" }
            ] },
            { "type": "tab", "label": "Media", "children": [/* trailer, press kit */] },
            { "type": "tab", "label": "Classification", "children": [/* section, themes, audience */] },
            { "type": "tab", "label": "Credits", "children": [/* director, producer, cast */] }
        ] },
        { "type": "sidebar", "panel": "publication", "label": "Publication", "children": [/* … */] }
    ]
}
```

**Story.** **Form** (four tabs), and **Short Form** (none).

## Rows for short related fields

**What.** Short fields that go together sit side by side in a `row`, with widths on a grid of 12 columns: a year and a duration, a start and an end date, a venue and its capacity, a name and an email.

**When.** When the fields are short and read as one thing. Not for long texts, rich texts or relations to several items, which need the whole line. Widths follow the length of the values: a year or a quantity takes 2 or 3 columns, a date 6, a country or a select 4 to 6. The widths of a row add up to 12, so the next row starts aligned. A year is a `number` field with `"settings": { "grouping": false }`: without it, it reads "2,026" in the form and the list.

**Definition.**

```jsonc
{ "type": "row", "children": [
    { "type": "field", "name": "year", "width": 3 },
    { "type": "field", "name": "duration", "width": 3 },
    { "type": "field", "name": "country", "width": 6 }
] },
{ "type": "row", "children": [
    { "type": "field", "name": "starts_at", "width": 6 },
    { "type": "field", "name": "ends_at", "width": 6 }
] }
```

**Story.** **Form** (year, duration and country), **Short Form** (dates; venue and capacity), **Status In The Aside** (name and email; pass, quantity and total).

## The item's address

**What.** The settings of an item that has a page on the site show its address, the whole URL, with a link that opens it.

**When.** For every resource whose items have a page. Whether the user can change it is the site's choice:

- **The address follows the title, and nobody edits it**: a read-only `slug` field. Its check (`"check": true`) answers the whole URL, which the field shows with a link to it. This is the usual case.
- **Editors choose it**: the same `slug` field, editable, with `from` naming the field it follows for a new item. Its check says whether the address is free and suggests another.
- **Items without a slug** (an address made of an id, or of several parts): still a read-only `slug` field with a check, whose answer gives the `url`.

A read-only `url` field looks like the right tool, but it shows a link only for an absolute `http(s)` URL, not for a path of the site such as `/en/films/my-film`: the definition has no address of the site to resolve a path against ([`url` values](protocol.md#field)). Use the `slug` field, whose check gives the whole URL. With laravel-panneau, that is `Slug::make('slug')->readOnly()->url(fn (string $slug, ?string $locale) => …)`.

**Definition.**

```jsonc
{ "name": "slug", "type": "slug", "label": "Address", "readOnly": true, "check": true }
```

The backend answers [the check](protocol.md#checking-a-field) of the field with its address:

```jsonc
// POST /resources/films/fields/slug/check
{
    "available": true,
    "prefix": "https://festival.example.com/en/films/",
    "url": "https://festival.example.com/en/films/the-long-shore",
}
```

**Story.** **Form**: "Address" in the settings, with its link.

## A "View" action

**What.** The items that have a page on the site have a **View on site** action, on the rows of their list and in the header of their form, which opens the page in a new tab ([decision 0131](decisions/0131-the-page-of-an-item-on-the-site.md)).

**When.** For every resource whose items have a page. Variations:

- an item without a page (a draft, an unpublished screening) has no View on site: the backend gives it no `siteUrl`;
- a site with a preview ([`features.preview`](protocol.md#resource)) shows the draft in the admin; View on site is for the page as the public sees it;
- resources without pages (orders, venues, redirects) have no View on site: their items have no `siteUrl`.

**Definition.** Nothing in the definition: each item gives the URL of its page, `siteUrl`, and the app shows the built-in `visit` action on the items that have one, labeled "View on site", in a new tab.

```jsonc
// An item with a page on the site
{ "id": "1", "title": "The Long Shore", "siteUrl": "https://festival.example.com/en/films/the-long-shore", "abilities": { … } }
// An item without one
{ "id": "4", "title": "The Lantern Keeper", "siteUrl": null, "abilities": { … } }
```

- The backend builds the URL per item, with its slug, its locale and the domain of its site; with laravel-panneau, from one method of the resource.
- To change its label or put it in the menu of the row, declare an action with the id `visit`: `{ "id": "visit", "label": "See the film", "kind": "link", "scope": ["item"], "placement": ["menu"] }`. It still opens `siteUrl`.
- No route of the site's own that redirects to the page, and no `link` action with a template: a link template encodes its values, so it can't take a whole URL.

**Story.** **List** ("View on site" on the published film only), **Form** (in the header), **Short Form** (an unpublished screening: no View on site).

## Filters that match the dashboard's links

**What.** The lists have the filters that the dashboard's numbers link to, so that each number opens a list that shows the same items, with its filter set and "Filtered" next to the count ([decision 0127](decisions/0127-a-filtered-list-says-so.md)). And they sort the way people look for things: by date, by title.

**When.** On every list the dashboard links to, and on the long lists. The criteria:

- **Each `query` of a widget is filters of its list.** `lintDefinition()` checks it. A widget "Orders to pay" (`filter[status]=approved`) needs a `status` filter on orders.
- **The filters people use every day are first**, `"primary": true`, on one line with the search: the publication or the status, the section, "Upcoming". Two or three: the others are behind "More filters". On a phone they are all behind one button.
- **A filter only links reach**, such as a source of [where an item is used](#where-an-item-is-used), has `"control": false`: it applies, shows as a chip, and doesn't crowd the toolbar ([decision 0129](decisions/0129-a-filter-without-a-control.md)).
- **A state the backend works out**, such as "Upcoming", is a filter of the list like the others: the backend reads `filter[upcoming]` and keeps the items whose dates are ahead. The item can carry the value for the list (`notInForm`).
- **`toggle` or `select` for a boolean.** A `toggle` filter is on or not set: it can't ask for the items where the value is false. Links write `filter[featured]=true`; `1`, `on` and `yes` also show it on. For a link to what isn't published ("Screenings not published"), make it a `select` of both values.
- **Sorts**: `sorts` lists those the list offers, `defaultSort` the one it opens on: the latest first (`-published_at`, `-created_at`) for what is written, the next first (`starts_at`) for what is coming.
- A list with a date-range filter on the field of its dates can offer the `calendar` layout ([decision 0044](decisions/0044-gallery-and-calendar.md)).

**Definition.**

```jsonc
// Films
"list": {
    "filters": [
        { "id": "status", "type": "select", "options": [/* the options of the field */], "primary": true },
        { "id": "section", "type": "select", "options": [/* … */], "primary": true },
        { "id": "featured", "type": "toggle", "label": "Featured", "primary": true },
        { "id": "themes", "type": "relation", "resource": "themes" },
        // Set by the links of the usages of an image only
        { "id": "poster", "type": "relation", "resource": "images", "control": false }
    ],
    "search": true,
    "sorts": ["title", "year", "published_at"],
    "defaultSort": "-published_at"
}
```

```jsonc
// Screenings
"list": {
    "filters": [
        { "id": "upcoming", "type": "toggle", "label": "Upcoming", "primary": true },
        { "id": "published", "type": "select", "label": "Publication", "primary": true,
          "options": [{ "value": "true", "label": "Published" }, { "value": "false", "label": "Not published" }] },
        { "id": "venue", "type": "relation", "resource": "venues", "control": false },
        { "id": "starts_at", "type": "date-range", "label": "Dates" }
    ],
    "search": true,
    "sorts": ["starts_at", "title"],
    "defaultSort": "starts_at",
    "layouts": ["table", "calendar"],
    "calendar": { "field": "starts_at" }
}
```

**Story.** **List** (the filters on one line), **From The Dashboard** (a number opens its filtered list).

## Thumbnails in lists and search

**What.** `itemImage` names the field whose image shows next to each item: a thumbnail at the start of each row of the table, the image of the cards and of the gallery, and the image of the item in the results of "Go to…" (⌘K) and of relation pickers ([decision 0061](decisions/0061-item-images-in-lists.md), [0044](decisions/0044-gallery-and-calendar.md)). A media library needs nothing: its image is the `media` of its items.

**When.** When the resource has an image field that is usually filled, that most items have: films (a poster), people (a photo), events. Not when most items have none: a column of placeholders is worse than no column. Count before choosing; an empty localized value (`{ "en": null }`) is empty.

- **Weight.** The list loads the thumbnail of each item, so the `thumbnailUrl` of a media should be a small size, a few hundred pixels, not the original: the backend serves a resized image (with laravel-panneau, the thumbnail size of the library resource).
- **The search queries every resource at once**: each one with `list.search` (or `features.search`). If the search of one fails, "Go to…" shows an error for all of them. Try it once with a common word.
- A list whose image says more than its columns, such as photos or posters, can open on the gallery: `"layouts": ["gallery", "table"]`.

**Definition.**

```jsonc
{
    "id": "films",
    "itemTitle": "title",
    "itemSubtitle": "director",
    "itemImage": "poster",
    "fields": [
        /* … */
        { "name": "poster", "type": "image", "label": "Poster", "resource": "images" },
    ],
    "list": { "search": true /* … */ },
}
```

**Story.** **List** (the posters, and a placeholder for the film without one; switch to the cards to see them larger), **Search With Thumbnails** (the films with their poster in "Go to…").

## A subtitle for items titled by a number

**What.** `itemSubtitle` names the field shown under the title of each item, on one line: in its list (the table, the cards, the gallery), in the results of "Go to…", in relation pickers and the cards of related items, and in the `list` widgets of dashboards ([decision 0140](decisions/0140-the-subtitle-of-items-wherever-they-are-named.md)). A long one is cut with an ellipsis, its whole text in a tooltip.

**When.** Always for a resource whose title is an identifier that says nothing to a person: an order number, an invoice, a ticket, a booking code. Keep the identifier as the title, since it is what people quote and search for, and make the subtitle say who or what the item is for: the customer, the organization and the person, the place. Also for items whose title is ambiguous alone: the director of a film, the email of a person, the URL of a page. Not for a subtitle that repeats a column people don't need to pick an item: it shows everywhere the item is named.

- **Several values** ("Northside College · Ada Lovelace"): the backend gives them as one field, out of forms (`notInForm`), and searches it with the title, so that typing the name of the customer finds the order.
- **Length.** Keep it under about 60 characters: the table widens the column of titles for it up to a limit, then cuts it.

**Definition.**

```jsonc
{
    "id": "orders",
    "itemTitle": "number",
    "itemSubtitle": "customer_label",
    "fields": [
        { "name": "number", "type": "text", "label": "Number", "readOnly": true },
        // "Northside College · Ada Lovelace", computed by the backend
        { "name": "customer_label", "type": "text", "label": "Customer", "notInForm": true },
        /* … */
    ],
    "list": { "search": true /* … */ },
}
```

**Story.** **Lists/List › Table With Subtitles** (orders with long customers, cut on one line), **Cards With Subtitles**.
