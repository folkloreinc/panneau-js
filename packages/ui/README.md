# @panneau/ui

Design tokens, themes and accessible primitives of Panneau, built on [React Aria Components](https://react-spectrum.adobe.com/react-aria/). Icons come from [Lucide](https://lucide.dev).

```bash
npm install @panneau/ui@^5.0.0-alpha.0 react-aria-components react-intl
```

```tsx
import { Button, PanneauRoot, TextInput, bootstrapTheme } from '@panneau/ui';

<PanneauRoot theme={bootstrapTheme} colorScheme="auto">
    <TextInput label="Title" isRequired />
    <Button tone="accent">Save</Button>
</PanneauRoot>;
```

| Export                    | Content                                                                                                 |
| ------------------------- | ------------------------------------------------------------------------------------------------------- |
| `@panneau/ui`             | `PanneauRoot`, themes, the primitives, `Icon`, `getNamedIcon()`, `useToast()`, `usePanneauIntl()`       |
| `@panneau/ui/named-icons` | `lucideIconLoader`: loads any Lucide icon by name, for `PanneauRoot`'s `iconLoader`                     |
| `@panneau/ui/theme`       | Themes as data, without components or CSS, for Node: `defineTheme()`, `checkTheme()`, `bootstrapTheme`… |

## Root, tokens and themes

Every Panneau interface renders inside a `PanneauRoot`. It scopes the base stylesheet and the design tokens (`--panneau-*` CSS variables) to its element: Panneau adds no global CSS to the page. Overlays (dialogs, popovers, menus, tooltips) and toasts render inside it too.

- `colorScheme`: `light` (default), `dark`, or `auto`, which follows the system.
- `density`: `compact`, `comfortable`, `touch`, or `auto` (default), which is `touch` on touch screens and `comfortable` otherwise. See [Density](#density).
- `theme`: tokens, tones and variants that override the default theme (see [Defining themes](#defining-themes)). `bootstrapTheme` follows a site's Bootstrap 5.3 variables and color mode.
- A project can also override any token with its own class on the root: `.my-panneau { --panneau-color-accent: #0a58ca; }`.

The default theme and the icon set are explained in [decision 0020](../../docs/decisions/0020-default-theme-and-icons.md).

### Scopes

`ThemeScope` applies a theme, a color scheme or a density to part of the page, like `data-bs-theme` on any element, without a new root:

```tsx
<PanneauRoot theme={brand}>
    <ThemeScope as="aside" colorScheme="dark">
        <Navigation />
    </ThemeScope>
    <ThemeScope density="compact">
        <ListView />
    </ThemeScope>
</PanneauRoot>
```

What a scope doesn't set comes from around it: a scope with only a density keeps the colors of the root's theme. Overlays opened inside a scope (dialogs, popovers, menus) render in its own container and keep its tokens. Custom color schemes, beyond light and dark, are themes applied to a scope.

### Component tokens

Every component reads its own tokens, `--panneau-<component>-<token>`, which default to semantic tokens. Set one to restyle a single component, in a theme, on the root, or on any element around the components:

```css
.my-panneau {
    --panneau-badge-radius: var(--panneau-radius-sm); /* square badges, nothing else changes */
}

.my-toolbar {
    --panneau-button-padding-x: var(--panneau-space-2);
}
```

`componentTokens` lists every component token and its default, by component, and `ComponentTokenName` is their type. Some tokens style parts that several components share:

- `input`: the box of text inputs, selects, combo boxes and pickers;
- `field`: labels, descriptions and errors;
- `list-box`: options of selects, combo boxes and menus;
- `calendar`.

### Tones and appearances

Components with a color take a `tone`, like Bootstrap's theme colors: `neutral`, `accent`, `success`, `warning`, `danger`, `info` and `muted` are built in. What each one means for a state (`muted` is what is over: Archived, Cancelled) is written once, in [the tones of the protocol](../../docs/protocol.md#tones): follow it, so that a user learns the colors once. `Button`, `Badge` and `Alert` also take an `appearance` (`solid`, `outline`, `subtle`, and `ghost` for buttons):

```tsx
<Button tone="accent">Save</Button>
<Button tone="danger" appearance="outline">Remove</Button>
<Badge tone="success">Published</Badge>
<Alert tone="warning" appearance="solid" title="Scheduled" />
```

The aliases of the first alphas, `variant="primary"`, `secondary`, `ghost` and `danger`, were removed before 5.0: `npx @panneau/codemods button-variants` gives each button the tone and the appearance it stood for. `variant` names a variant of the theme.

The accent has two jobs. It fills the main action (`--panneau-color-accent`, with `--panneau-color-accent-text` on it), and it is the text, icons and outlines of the outline, subtle and ghost appearances of the accent tone: `--panneau-color-accent-strong`, the accent as text. A theme that sets the accent gets an accent as text derived from it, darkened or lightened until it reaches 4.5:1 on the theme's background, surface and accent subtle background in each scheme, so that a light accent (a yellow main action) stays readable as text. A theme can set it instead, and a project that overrides the accent with its own class sets both. The subtle background of the accent (`--panneau-color-accent-subtle`: the subtle buttons of the accent tone, as the Edit button of the rows of a list, and the selected items) is derived too, unless the theme sets it: the accent mixed with the surface, as the subtle background of a tone. The other tones already keep the two apart: `--panneau-color-danger` is the text, `--panneau-color-danger-solid` the fill.

A theme adds tones, from one color (Panneau derives a readable text color, the hover, the subtle background and the border) or with every value, and named variants of components:

```tsx
const theme = defineTheme({
    tones: { signal: '#f25c05' },
    components: {
        badge: { variants: { tag: { 'panneau-badge-radius': 'var(--panneau-radius-sm)' } } },
    },
});

declare module '@panneau/ui' {
    interface PanneauTones {
        signal: true;
    }
    interface BadgeVariants {
        tag: true;
    }
}

<Badge tone="signal" variant="tag">
    Live
</Badge>;
```

`checkTheme(theme)` reports the colors of a theme that miss their contrast ratio (4.5:1 for text, 3:1 for control borders), like Bootstrap's `$min-contrast-ratio`. It follows references to the theme's palette and tokens.

### Defining themes

`defineTheme()` declares a theme. TypeScript checks the name of every token, semantic or component, and the console reports unknown names in Panneau's namespaces (`panneau-color-txt`), such as typos in a theme loaded from JSON. A theme can name its raw colors once in a `palette`, written as `--panneau-palette-<name>`, and build on other themes with `extends`:

```ts
import { bootstrapTheme, defineTheme } from '@panneau/ui';

const brand = defineTheme({
    label: 'Brand',
    palette: { orange: '#f25c05', ink: '#1c1917' },
    tokens: {
        'panneau-color-accent': 'var(--panneau-palette-ink)',
        'panneau-button-radius': '0',
    },
    dark: { 'panneau-color-accent': '#fafaf9' },
    tones: { signal: 'var(--panneau-palette-orange)' },
});

// A variation: the same theme, more compact.
const compact = defineTheme({ extends: brand, tokens: { 'panneau-control-height': '2rem' } });

// The brand theme, on a site that uses Bootstrap.
const onBootstrap = defineTheme({ extends: [bootstrapTheme, brand] });
```

Values merge in this order, each overriding the ones before: the default theme, the themes a theme `extends` (in order), the theme itself, then a project's own class on the root. A token set in `tokens` but not in `dark` applies to both schemes, so it also replaces the dark value of the themes it extends. `mergeThemes()` merges themes the same way.

`defineTheme()` returns a plain `Theme`: themes are data. They can be written as JSON files, with the [`theme.schema.json`](../protocol/schema/theme.schema.json) of `@panneau/protocol`, registered by plugins of `@panneau/core`, and carried by the definition, whose `theme` extends themes of plugins by id. Tokens of a project's own components are declared in `PanneauTokens`:

```ts
declare module '@panneau/ui' {
    interface PanneauTokens {
        'panneau-map-marker-color': true;
    }
}
```

`SEMANTIC_TOKENS` lists the semantic tokens, `componentTokens` the component tokens.

### Typography and fonts

The theme has four font roles: `--panneau-font-family-body`, `-heading` (the body's by default), `-display` (the heading's by default) and `-mono`. `--panneau-font-family` is a deprecated alias of the body family: set `-body` instead, so that headings follow it. `--panneau-font-numeric` (`tabular-nums`) lines up digits in stats, dates and tables.

Panneau styles no element beyond its reset, since it is often embedded in someone else's page. Three components apply the typography of the theme:

- `Heading`: a `level` (`h1`–`h6`, 2 by default) and a visual `size`, independent of it: `1` to `4`, `display-1` and `display-2`, like Bootstrap's `.h1` and `.display-1`. Its tokens (`--panneau-heading-1-font-size`, `--panneau-heading-display-1-font-weight`…) set the size, weight, line height and letter spacing of each size.
- `Text`: `size` (`xs` to `xl`), `weight`, `family` (a font role), `tone`, `muted`, `numeric` and `truncate`, as a `p` by default (`as="span"`).
- `Prose`: styles the elements of rich content inside it (headings, lists, links, quotes, code, tables), such as the output of an editor or Markdown.

```tsx
<Heading level={1} size="display-2">
    1,204 pages
</Heading>
<Text muted size="sm">
    Updated today
</Text>
<Prose dangerouslySetInnerHTML={{ __html: page.body }} />
```

A theme declares its fonts: font faces, written as `@font-face` rules, or a hosted stylesheet. `PanneauRoot` adds them to the page once, however many roots use the theme.

```ts
const editorial = defineTheme({
    fonts: [
        { family: 'Geist', src: "url(/fonts/geist.woff2) format('woff2')", weight: '100 900' },
        { stylesheet: 'https://fonts.googleapis.com/css2?family=Fraunces:wght@600&display=swap' },
    ],
    tokens: {
        'panneau-font-family-body': 'Geist, system-ui, sans-serif',
        'panneau-font-family-heading': 'Fraunces, Georgia, serif',
    },
});
```

### Layout

Five primitives lay out content with the space scale of the theme, without utility classes:

- `Stack`: items one under the other, like Bootstrap's `.vstack`;
- `Inline`: items side by side, wrapping when they don't fit, like `.hstack`;
- `Grid` and `GridItem`: equal columns (`columns`), or as many as fit (`minItemWidth="16rem"`), and cells that span several columns (`span`, or `span="full"`);
- `Container`: a centered column with a maximum width (`size`: `sm`, `md`, `lg` by default, `xl` or `full`);
- `Divider`: a line between groups, horizontal or vertical.

`gap` takes a step of the space scale (`gap={2}` is `--panneau-space-2`), and `align` and `justify` the alignment of the items. These props, `columns` and `span` are **responsive**: a value, or values by breakpoint, each applying from its breakpoint up.

```tsx
<Container>
    <Grid columns={{ base: 1, md: 2, lg: 3 }} gap={{ base: 3, lg: 4 }}>
        <GridItem span={{ base: 1, lg: 'full' }}>
            <Card title="Summary" />
        </GridItem>
        <Card title="Pages" />
        <Card title="Articles" />
    </Grid>
</Container>
```

Breakpoints (`BREAKPOINTS`) are `sm` 40rem, `md` 48rem, `lg` 64rem and `xl` 80rem, like `$grid-breakpoints`. They are widths of the nearest **size container**, not of the viewport, so that a grid in a narrow sidebar behaves as on a phone. `PanneauRoot` and `Container` are size containers, as are forms and lists. A size container takes its width from its parent, never from its content: in a flex row or a float, give the root a width, or it collapses.

Responsive values are inline CSS variables, read by static rules in each container query: no styles are generated per instance.

### Density

A density is a set of tokens: `--panneau-control-height` and `-sm`, `--panneau-font-size-control`, `--panneau-control-padding-x` (inputs and buttons), `--panneau-row-padding-y` (rows of tables, options of lists) and `--panneau-target-size`, the smallest size of what a pointer or a finger hits that isn't a control (rows of checkboxes, radios and switches, links of the sidebar, sortable headers): 1.5rem, and 2.75rem in the touch density. The `density` of the root picks one, and the `size` props of components (`size="sm"`) stay relative to it.

Focus rings are an `outline` of `--panneau-focus-width` in `--panneau-color-focus`, which stays visible in forced colors, `--panneau-focus-offset` away from the element (2px). A ring drawn inside the element, in a list or a grid, has an offset of `calc(-1 * var(--panneau-focus-width))`. Inputs keep their own ring, `--panneau-input-focus-ring` (decision 0073).

A theme redefines a density in `densities`. Density tokens set in `tokens` instead apply to every density, which then no longer changes them.

```ts
const roomy = defineTheme({
    densities: {
        comfortable: { 'panneau-control-height': '2.5rem' },
        compact: { 'panneau-row-padding-y': '0.125rem' },
    },
});
```

### Chart colors

Charts (dashboard widgets, reports) use only the chart tokens of the theme, in both schemes:

- `--panneau-chart-categorical-1` to `-8`: series, in a fixed order;
- `--panneau-chart-sequential-1` to `-5`: a ramp from low to high, for quantities;
- `--panneau-chart-diverging-negative`, `-neutral` and `-positive`: values below and above a reference.

`chartColors` gives them as CSS variables for `fill` and `stroke`, so that charts follow the theme, the color scheme and the scope:

```tsx
<rect fill={chartColors.categorical(index)} />
<rect fill={chartColors.sequential(5)} />
<rect fill={chartColors.diverging.negative} />
```

Each default categorical color reaches 3:1 against the surface (WCAG non-text contrast), and the eight stay distinct for people with protanopia, deuteranopia or tritanopia: a test checks it. `checkTheme()` runs the same checks on the chart colors a theme sets, and `checkColorDifferences(colors)` on any palette.

`Stat` and `LineChart` are the charts of the dashboard ([decision 0064](../../docs/decisions/0064-dashboard-widgets.md)):

```tsx
<Stat label="Overdue" value={3} help="Since Monday" tone="danger" href="/entries?filter[late]=1" />
<LineChart
    label="Entries per day"
    points={[
        { label: 'October 5, 2026', shortLabel: 'Oct 5', value: 4 },
        { label: 'October 6, 2026', shortLabel: 'Oct 6', value: 8 },
    ]}
/>
```

- `Stat` shows a number for the locale (`format` takes the options of `Intl.NumberFormat`), what it counts above it and its help under it. A `tone` colors the number only when it calls for attention: the help says why.
- `LineChart` draws a curve and the area under it on a categorical chart color (`color`, from 0), a scale of round graduations, dates under it and the last value at the end of the line ([decision 0085](../../docs/decisions/0085-readable-line-charts.md)). `axisLabel`, `showMax`, `showLast`, `showAxis`, `domain` and `formatTick` fit it to its data; `curve="linear"` draws straight segments. `isInteractive` shows the value of the point under the pointer or chosen with the arrow keys, for a long series. The plot is hidden from assistive technologies, which read the values in a table.
- With `series` instead of `points`, `LineChart` draws a line per series on the categorical colors or the color of a `tone`, stacked as areas with `stacked`, without values written on them, and its table has a column per line ([decision 0089](../../docs/decisions/0089-combined-widgets.md)). `ChartLegend` lists their names, totals and help beside it.
- `Stat` with `value={null}` has no data: a dash, read "No data" by assistive technologies, with its help, and no meter. 0 is a number like the others.
- `Stat` takes a `change` from a previous value: its direction, drawn as an arrow and said to assistive technologies, what it is (`12% from the previous 30 days`), and a `tone` only when the change is good or bad news.
- `Sparkline` draws a small line of values without a scale or labels, from the lowest to the highest: the trend beside a number, in a card or a row of a table. The progression from one point to the next shows even when the change is tiny next to the values (197,000 that moved by 400 fills the height, as 10 to 40 does): the number beside it says how large they are. With a `label`, it is an image; without one, it is decorative.
- They draw a skeleton of their shape while their `value`, `points` or `values` are `undefined`.

### Checking a theme

`checkTheme(theme)` reports what a theme makes hard to read: text tokens against backgrounds (4.5:1), control borders and chart colors (3:1), the text of each tone on the surface and on its subtle background, and categorical chart colors that look alike with a color vision deficiency. The `panneau-check-theme` command runs it on a JSON theme or on an export of a module, and exits with 1 when a check fails, for CI:

```sh
npx panneau-check-theme themes/brand.json
npx panneau-check-theme src/theme.mjs --export brand --json
```

`@panneau/ui/theme` exports the theme functions without components or CSS, so that Node scripts (a build step, a backend that stores themes) can import them.

### Bootstrap

`bootstrapTheme` maps Panneau's tokens to the CSS variables of Bootstrap 5.3: colors, fonts, radii, shadows, the color mode (`data-bs-theme`), and the size of controls in the comfortable density. Bootstrap's theme colors become tones: `accent` is `primary`, and `primary` and `secondary` keep their names. `bootstrapTone(color)` turns any theme color of a site, custom ones included, into a tone:

```ts
const site = defineTheme({ extends: bootstrapTheme, tones: { brand: bootstrapTone('brand') } });
```

Bootstrap 5.3 declares the variables of its components (`--bs-btn-*`, `--bs-card-*`) on their classes, where Panneau's components can't read them: `bootstrapTheme` maps component tokens to the root variables those default to (`--bs-border-radius`, `--bs-border-color-translucent`, `--bs-heading-color`).

### Classes

Class names are stable and readable, without a hash, like Bootstrap's: target them in a project's CSS.

- The root of every component has `panneau-<component>`: `.panneau-button`, `.panneau-badge`, `.panneau-text-input`, `.panneau-card`.
- Its parts and modifiers are `panneau-<component>-<name>`: `.panneau-card-header`, `.panneau-button-sm`.
- States use standard attributes: ARIA (`[aria-invalid]`, `[aria-expanded]`, `[aria-selected]`…) and the state attributes of React Aria Components (`[data-hovered]`, `[data-focus-visible]`…).

```css
.my-panneau .panneau-badge {
    letter-spacing: 0.02em;
}

.my-panneau .panneau-text-input [aria-invalid='true'] {
    background-color: #fff5f5;
}
```

[`api/ui.classes.md`](api/ui.classes.md) lists every class. They are public API: a rename is a breaking change.

The theme model is described in [decision 0024](../../docs/decisions/0024-theme-model.md).

### Content Security Policy

Panneau runs under a strict Content Security Policy: it never needs `'unsafe-eval'` or inline scripts. For styles:

- **CSS Modules** are files of the packages, that the project's bundler serves as its other stylesheets (`style-src 'self'`).
- **Themes and fonts** are `<style>` elements (and a `<link>` for each font stylesheet) that `PanneauRoot` writes from the theme. With a policy without `'unsafe-inline'`, give them the page's nonce: `<PanneauRoot nonce={nonce}>`, or `nonce` of `<Panneau>` and `createPanneauApp()`. Without it, Panneau reads the nonce where React Aria does: `<meta property="csp-nonce" content="…">`, then `__webpack_nonce__`. The default theme writes no `<style>`.
- **React Aria** adds one `<style>` (`react-aria-pressable-style`) with the same nonce.
- **Inline `style` attributes** that components set (widths of progress bars, positions of popovers) go through the CSSOM, which `style-src` doesn't block.

```html
<meta property="csp-nonce" content="{{ $nonce }}" />
```

```text
Content-Security-Policy: default-src 'self'; style-src 'self' 'nonce-{{ $nonce }}'; img-src 'self' data: https:
```

## Primitives

`Heading`, `Text`, `Prose`, `Stack`, `Inline`, `Grid`, `Container`, `Divider`, `Button`, `IconButton`, `TextInput`, `TextArea`, `NumberInput`, `Slider`, `TagsInput`, `Select` (single or multiple), `ComboBox`, `Checkbox`, `Switch`, `RadioGroup`, `SegmentedControl`, `DatePicker`, `TimeInput`, `Fieldset`, `Dialog`, `Popover`, `Menu`, `PillTrigger`, `Tabs`, `Tooltip`, toasts (`useToast()`), `Alert`, `Badge`, `Spinner`, `Skeleton`, `LoadingRegion`, `Card`, `Disclosure` and `Icon`.

- Every component accepts `className`, and `xxxClassName` props for its inner elements (`labelClassName`, `inputClassName`…).
- Labelled controls take `label`, `description` and `errors` (a list of messages: any message makes the control invalid and describes it).
- They work on phones: larger touch targets on touch screens, dialogs as bottom sheets (or the whole screen, with `fullScreenOnPhone`), scrolling tabs.

### Rich choices

Picking one item among a few rich ones, such as an account (an avatar, a name, a handle), a plan or a template, takes a menu or radio cards.

- **`Menu`** groups its items in `MenuSection`s, whose `title` is a small muted eyebrow that labels the group, and takes a `footer`: a short note under the items, after a line, which describes the menu and can't be focused. With `selectionMode` (`single` or `multiple`) and `selectedKeys`, its items are radio or checkbox items, and the selected ones have a check at their end and a sunken background.
- **`MenuItem`** takes a leading `media` (an avatar or an image) instead of an `icon`: larger when the item has a `description`, and clipped to a circle by default (`--panneau-menu-media-radius`).
- **`PillTrigger`** is a compact rounded button that shows the current value, with an optional leading `media` and a chevron, for a `MenuTrigger` or a `PopoverTrigger`. Its accessible name is its value: give it an `aria-label` that contains the value when the value alone doesn't say what it picks.

```tsx
<MenuTrigger>
    <PillTrigger size="sm" media={<Avatar user={account} />}>
        {account.name}
    </PillTrigger>
    <Menu
        aria-label="Accounts"
        selectionMode="single"
        selectedKeys={[account.id]}
        onSelectionChange={(keys) => keys !== 'all' && onChange([...keys][0])}
        footer="Only this step changes."
    >
        <MenuSection title="Publish on">
            {accounts.map((item) => (
                <MenuItem
                    key={item.id}
                    id={item.id}
                    media={<Avatar user={item} />}
                    description={item.handle}
                >
                    {item.name}
                </MenuItem>
            ))}
        </MenuSection>
    </Menu>
</MenuTrigger>
```

- **`RadioGroup`** with `appearance="cards"` shows its options as bordered cards in a grid of `columns` (2 by default): each card has the radio, the option's `media`, its label and its description, and the selected card has a stronger border. The grid is a size container of its own, and becomes a single column when it is narrower than 28rem. Keyboard and focus work as in a list of radios.

```tsx
<RadioGroup
    label="Publish on"
    appearance="cards"
    options={accounts.map((item) => ({
        value: item.id,
        label: item.name,
        description: item.handle,
        media: <Avatar user={item} />,
    }))}
    value={accountId}
    onChange={setAccountId}
/>
```

### Loading

Content that loads shows a skeleton of its shape, never a spinner in its place ([decision 0034](../../docs/decisions/0034-skeletons-while-content-loads.md)). Spinners are for operations in progress (`Button` `isPending`) and lookups inside a control (`ComboBox` `isLoading`).

- `Skeleton` is a block of the shape to come: a line of text (`lines` for several, the last one shorter), a `rect` with a `width`, a `height` or an `aspectRatio`, or a `circle`. It is `aria-hidden`, pulses unless the user prefers reduced motion, and reads the `skeleton` component tokens (`color`, `radius`, `duration`).
- `LoadingRegion` goes around the skeleton, in place of the content: it has `aria-busy="true"`, and a status message says once that the content loads (`label`, "Loading…" by default).

```tsx
function ArticleCard({ article }: { article: Article | undefined }) {
    if (article === undefined) {
        return (
            <LoadingRegion label="Loading the article…">
                <Skeleton shape="rect" aspectRatio="16 / 9" />
                <Skeleton lines={3} />
            </LoadingRegion>
        );
    }
    return <ArticleView article={article} />;
}
```

A skeleton never replaces content already shown: while it is fetched again, it stays, dimmed, with `aria-busy`, as in lists.

### Toasts

`useToast().show(content, options)` shows a toast in the region of the closest `PanneauRoot` ([decision 0062](../../docs/decisions/0062-toasts.md)):

```tsx
const toasts = useToast();
toasts.show(
    { title: '3 entries archived', tone: 'success', action: { label: 'Undo', onAction: undo } },
    { key: 'archive' },
);
```

- **Only when the page doesn't already say it.** A toast for what happened out of sight (a run that finished, a change made from a menu), for what can be undone, and for an error that has no place in the page (the network, a logout that failed). No toast where the page shows the result: a form says "Saved" in its footer, an error of a field stays on it, and a run that starts shows in the runs button of the shell.
- **Name the thing, and offer the next step**: what was done to what ("“Spring contest” saved", "3 entries archived"), and an `action` that leads to the result ("Open", "Download") or undoes it ("Undo").
- **A link as the action**, `{ label, href }`, for a next step on another page ("Reload the page", "Open my connections"): it goes through the app's router, the person can open it in a new tab, and `external: true` opens it in a new tab without access to the admin. It closes the toast when it opens in the same tab. The toasts render in the `PanneauRoot`, so an app with its own router puts its `RouterProvider` around the `PanneauRoot`; without a router, the link loads its page.
- **One per thing**: a toast with the `key` of one already shown replaces it. At most three show at once; the older ones fold behind the newest and unfold on hover or focus.
- **Timeouts that match what the toast holds** (`getToastTimeout()`): about 5 seconds, longer for a longer text, about 10 seconds with an action, none for an error (`danger`). Timers pause while the region is hovered or focused. `timeout` sets another, `null` none.
- **Quiet**: a success has the neutral look with its icon; only warnings and errors color the edge.
- **At the bottom, centered**, above what sticks to the bottom of the page: such an element calls `useToastOffset(ref)`, as the footer of a form does. `PanneauRoot`'s `toastPlacement` puts them at `bottom-end` or `top-end` instead. On a phone, they take the whole width.

### Shortcuts

`useShortcut(options)` registers a keyboard shortcut in the registry of the closest `PanneauRoot`, which lists it in the help ([decision 0112](../../docs/decisions/0112-one-registry-of-keyboard-shortcuts.md)). For a `CommandPalette` that a project renders itself:

```tsx
const [isOpen, setOpen] = useState(false);
useCommandShortcut(() => setOpen((open) => !open), { isOpen });
```

- `useCommandShortcut(onToggle, { isOpen, enabled, label })` toggles the palette on ⌘K (Apple) or Ctrl+K (elsewhere), listed in the help as `label` ("Search" by default). It leaves the key to what already handled it (an editor that links with Mod-K) and to an open modal dialog.
- `isApplePlatform()` says whether the platform's shortcut key is ⌘ rather than Ctrl, to show the right one in a label.

## Icons

Components take icons as components: any Lucide icon (`icon={Pencil}`), or a component with the same props.

The stroke of icons scales with them, so every size has the same weight: `--panneau-icon-stroke-width` is in units of Lucide's 24-unit grid (`2` by default, about 1.33px at 16px). A theme sets it for a lighter or a bolder icon set.

Definitions name their icons (`"icon": "send"`, a name of [lucide.dev/icons](https://lucide.dev/icons)). `getNamedIcon(name)` turns a name into an icon component that goes wherever an icon component goes, and loads it with the `iconLoader` of `PanneauRoot`:

```tsx
import { Button, PanneauRoot, getNamedIcon } from '@panneau/ui';
import { lucideIconLoader } from '@panneau/ui/named-icons';

<PanneauRoot iconLoader={lucideIconLoader}>
    <Button icon={getNamedIcon('send')}>Send</Button>
</PanneauRoot>;
```

- **Loading icons by name is opt-in.** `lucideIconLoader` loads any Lucide icon, one chunk per icon the first time it renders, but bundlers emit a chunk for every Lucide icon (about 1,900) and the map of them in the runtime of every page. So it lives in its own entry point, `@panneau/ui/named-icons`: apps that only pass icon components (`icon={Send}`, the `icons` of a list's `actions`) don't pay for it.
- An app can instead load only the icons its definitions use: `iconLoader={(name) => Promise.resolve(({ send: Send, archive: Archive })[name] ?? null)}`.
- Without a loader, a named icon renders an empty space of the same size, with one warning in the console.
- `getNamedIcon()` returns the same component for the same name, renders an empty space while the icon loads, and nothing for a name the loader doesn't know (with a warning).
- `loadNamedIcon(name, loader)` loads an icon ahead of time, and resolves with its component (or `null`).
- **Vite apps, in development:** with `lucideIconLoader`, add `optimizeDeps: { exclude: ['lucide-react/dynamicIconImports.mjs'] }` to the Vite config. When Vite optimizes it together with `lucide-react`, it splits `lucide-react` into one chunk per icon (about 1,900 requests on every page load). Production builds are not affected.

## Messages

Strings go through react-intl, with English defaults.

- **Without an `IntlProvider`**, `PanneauRoot` provides one, with the messages of every Panneau package in its `locale`: `<PanneauRoot locale="fr">` renders in French. Without a `locale`, or with one that Panneau doesn't translate, it renders in English.
- **With an `IntlProvider`** (an app that uses react-intl for its own strings), the root keeps it and adds nothing. Add the messages of every Panneau package to the app's with [`@panneau/intl`](../intl), before rendering:

```tsx
import { loadPanneauMessages } from '@panneau/intl';

// Loads the language the app shows, with an `import()`, the first time
const messages = { ...(await loadPanneauMessages(locale)), ...appMessages };

<IntlProvider locale={locale} messages={messages}>
```

`withPanneauMessages(locale, appMessages)` does the same without waiting, but imports the catalog of every language Panneau translates into the app's bundle.

## Peer dependencies

`react` and `react-dom` 19.2+, `react-aria-components` 1.22+ and `react-intl` 12+.

The package layout, scripts and API reports are explained in [`docs/packages.md`](../../docs/packages.md). Stories: `npm run storybook` at the root of the repository.
