/**
 * A complete admin, for a small film festival: the conventions of `docs/admin-checklist.md`
 * together, in the whole app on the mock backend. The definition is in
 * `../__fixtures__/festival.ts`. Each story opens a page of it, and every link of the app works
 * from there: the menu, the dashboard, the lists and the forms.
 */
import type { Meta, StoryObj } from '@storybook/react-vite';
import { QueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { createRestAdapter } from '@panneau/data';
import { publicationPlugin } from '@panneau/forms/publication';
import { validateBootConfig } from '@panneau/protocol';
import { createMockBackend } from '@panneau/protocol/mock';
import { lucideIconLoader } from '@panneau/ui/named-icons';

import { Panneau } from '../Panneau';
import { createBootConfig } from '../__fixtures__/definition';
import { SITE_URL, createFestivalDefinition, createFestivalItems } from '../__fixtures__/festival';

function CompleteAdmin({ path }: { path: string }) {
    const [app] = useState(() => {
        const definition = createFestivalDefinition();
        const backend = createMockBackend({ definition, items: createFestivalItems() });
        const config = validateBootConfig(createBootConfig({ definition }));
        if (!config.success) {
            throw new Error(JSON.stringify(config.issues));
        }
        window.history.replaceState(null, '', path);
        return {
            config: config.data,
            adapter: createRestAdapter({ baseUrl: '/panneau/api', fetch: backend.fetch }),
            queryClient: new QueryClient({ defaultOptions: { queries: { retry: false } } }),
        };
    });
    return (
        <Panneau
            config={app.config}
            adapter={app.adapter}
            queryClient={app.queryClient}
            plugins={[publicationPlugin]}
            iconLoader={lucideIconLoader}
            onUnauthorized={() => undefined}
        />
    );
}

/**
 * A laptop, wide enough for the sidebar, the form and its aside side by side, and a phone, for the
 * stories that set it.
 */
const LAPTOP = {
    options: {
        laptop: {
            name: 'Laptop',
            styles: { width: '1280px', height: '800px' },
            type: 'desktop',
        },
        phone: {
            name: 'Phone',
            styles: { width: '390px', height: '844px' },
            type: 'mobile',
        },
    },
};

const meta = {
    title: 'Recipes/Complete admin',
    component: CompleteAdmin,
    parameters: {
        layout: 'fullscreen',
        viewport: LAPTOP,
        a11y: {
            config: {
                rules: [
                    // The titles of a form's panels are `h3`, after the `h1` of the page, as in
                    // `UsagesPanel.stories.tsx`: a form page skips a level already.
                    { id: 'heading-order', enabled: false },
                    // As in `.storybook/preview.tsx`, which this list replaces.
                    { id: 'label-content-name-mismatch', enabled: false },
                ],
            },
        },
    },
    globals: { viewport: { value: 'laptop', isRotated: false } },
    args: { path: '/panneau' },
    beforeEach: () => {
        const previous = `${window.location.pathname}${window.location.search}`;
        window.localStorage.removeItem('panneau:nav-group:Settings');
        // The usages panels start collapsed, as long as the user hasn't opened them
        for (const resource of ['themes', 'venues', 'images']) {
            window.localStorage.removeItem(`panneau:form-${resource}-panel-Used in`);
        }
        return () => window.history.replaceState(null, '', previous);
    },
} satisfies Meta<typeof CompleteAdmin>;

export default meta;
type Story = StoryObj<typeof meta>;

const navigationOf = (canvasElement: HTMLElement) =>
    within(within(canvasElement).getByRole('navigation', { name: 'Main navigation' }));

/**
 * The link `name` of the widget `id`, or its only link, once the dashboard shows it. The widget is
 * looked up again on each try: the page replaces its skeleton.
 */
const findWidgetLink = (canvasElement: HTMLElement, id: string, name?: string) =>
    waitFor(
        () => {
            const widget = canvasElement.querySelector(`[data-widget="${id}"]`);
            if (!(widget instanceof HTMLElement)) {
                throw new Error(`No widget ${id}.`);
            }
            return within(widget).getByRole('link', name !== undefined ? { name } : {});
        },
        // The first story of a run waits for the app's modules
        { timeout: 10000 },
    );

const top = (element: Element) => Math.round(element.getBoundingClientRect().top);

/** The aside of a form: its panels. */
const asideOf = (canvasElement: HTMLElement) =>
    within(within(canvasElement).getByRole('region', { name: 'Sidebar' }));

/**
 * Once the icons of the page have loaded (they load by name, as they are first shown) and its images
 * are decoded: the page as it stays, for its screenshot.
 */
const pageSettled = async (canvasElement: HTMLElement) => {
    await waitFor(
        () => expect(canvasElement.ownerDocument.querySelector('svg[data-loading]')).toBeNull(),
        { timeout: 10000 },
    );
    await Promise.all(
        [...canvasElement.ownerDocument.images].map((image) =>
            image.decode().catch(() => undefined),
        ),
    );
};

/** Whether the page fits the width of the window: nothing makes it scroll sideways. */
const fitsTheWindow = (canvasElement: HTMLElement) => {
    const document = canvasElement.ownerDocument;
    return document.documentElement.scrollWidth <= (document.defaultView ?? window).innerWidth;
};

/** The colors of the theme's accent, light and dark. */
const ACCENTS = ['#0f766e', '#5eead4'];

/**
 * The home page is a dashboard: what someone has to act on (films to review, orders to pay,
 * screenings not published), each number a link to the list it counts; the next screenings and
 * the latest orders; the orders per week and by status, each bar a link to its orders. The menu
 * has an icon for each resource, and the settings (taxonomies, reference data) in a group that
 * starts collapsed. The logo is on the accent color of the festival.
 */
export const Home: Story = {
    play: async ({ canvasElement }) => {
        const toReview = await findWidgetLink(canvasElement, 'films-to-review');
        await expect(toReview).toHaveAccessibleName('Films to review 2');
        await expect(toReview).toHaveAttribute(
            'href',
            '/panneau/resources/films?filter%5Bstatus%5D=review',
        );
        await expect(await findWidgetLink(canvasElement, 'orders-to-pay')).toHaveAccessibleName(
            'Orders to pay 3',
        );
        await expect(await findWidgetLink(canvasElement, 'unpublished-screenings')).toHaveAttribute(
            'href',
            '/panneau/resources/screenings?filter%5Bupcoming%5D=true&filter%5Bpublished%5D=false',
        );
        await expect(
            await findWidgetLink(canvasElement, 'next-screenings', 'Opening night: The Long Shore'),
        ).toBeVisible();
        await expect(
            await findWidgetLink(canvasElement, 'orders-by-status', 'Approved'),
        ).toHaveAttribute('href', '/panneau/resources/orders?filter%5Bstatus%5D=approved');

        // The secondary resources, collapsed
        const navigation = navigationOf(canvasElement);
        await expect(navigation.getByRole('button', { name: 'Settings' })).toHaveAttribute(
            'aria-expanded',
            'false',
        );
        await expect(
            navigation.getByRole('link', { name: 'Themes', hidden: true }),
        ).not.toBeVisible();
        // An icon for each resource of the menu
        for (const name of ['Films', 'Screenings', 'Orders', 'Pages']) {
            const link = navigation.getByRole('link', { name });
            await waitFor(() => expect(link.querySelector('svg')).not.toBeNull());
        }
        // The logo, on the accent color of the theme
        const logo = canvasElement.querySelector('.panneau-frame-logo');
        await expect(logo?.querySelector('img')).not.toBeNull();
        await expect(ACCENTS).toContain(
            getComputedStyle(logo as Element)
                .getPropertyValue('--panneau-color-accent')
                .trim(),
        );
    },
};

/**
 * A number of the dashboard opens the list it counts, filtered: the filter shows its value, and
 * the list says it is filtered.
 */
export const FromTheDashboard: Story = {
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.click(await findWidgetLink(canvasElement, 'films-to-review'));
        await expect(await canvas.findByRole('heading', { name: 'Films', level: 1 })).toBeVisible();
        await expect(await canvas.findByRole('link', { name: 'Paper Boats' })).toBeVisible();
        await expect(canvas.getByRole('link', { name: 'North Wind' })).toBeVisible();
        await expect(canvas.queryByRole('link', { name: 'The Long Shore' })).toBeNull();
        await expect(
            within(canvas.getByRole('group', { name: 'Filters' })).getByRole('button', {
                name: /^(?!Clear).*Status/,
            }),
        ).toHaveTextContent('In review');
        await expect(canvas.getByText('Filtered')).toBeVisible();
    },
};

/**
 * The list of films: its filters on one line, those the dashboard links to (status, section,
 * featured), sorted by date, and "View on site" on the rows of the films that have a page on the
 * site (their `siteUrl`), which opens it in a new tab. Each title starts with the film's poster, or
 * a placeholder for the film that has none yet.
 */
export const List: Story = {
    tags: ['visual'],
    args: { path: '/panneau/resources/films' },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const rowOf = async (title: string) =>
            within(
                (await canvas.findByRole('link', { name: title }, { timeout: 10000 })).closest(
                    'tr',
                ) as HTMLElement,
            );
        const published = await rowOf('The Long Shore');
        const view = published.getByRole('link', { name: 'View on site: The Long Shore' });
        await expect(view).toHaveAttribute('href', `${SITE_URL}/en/films/the-long-shore`);
        await expect(view).toHaveAttribute('target', '_blank');
        await expect(view).toHaveAttribute('rel', 'noopener noreferrer');
        // A film without a page on the site has no "View on site"
        const draft = await rowOf('The Lantern Keeper');
        await expect(draft.queryByRole('link', { name: /^View on site/ })).toBeNull();
        // A year, without a thousands separator
        await expect(published.getByRole('cell', { name: '2026' })).toBeInTheDocument();
        // The poster of each film, as a thumbnail; none for the film without one
        const thumbnailOf = (title: string) =>
            canvas.getByRole('link', { name: title }).closest('tr')?.querySelector('img') ?? null;
        await expect(thumbnailOf('The Long Shore')).toHaveAttribute(
            'src',
            expect.stringMatching(/^data:image\/svg/),
        );
        await expect(thumbnailOf('The Long Shore')).toHaveAttribute('alt', '');
        await expect(thumbnailOf('The Lantern Keeper')).toBeNull();
        // The filters that the dashboard links to, first, on one line
        const filters = within(canvas.getByRole('group', { name: 'Filters' }));
        const chips = [
            filters.getByRole('button', { name: /^(?!Clear).*Status/ }),
            filters.getByRole('button', { name: /^(?!Clear).*Section/ }),
            filters.getByRole('switch', { name: 'Featured' }),
        ].map((control) => control.closest('[data-toolbar-filter]') ?? control);
        const line = top(chips[0] as Element);
        for (const chip of chips) {
            await expect(top(chip)).toBe(line);
        }
        // The rest is behind "More filters"
        await expect(canvas.getByRole('button', { name: /More filters/ })).toBeVisible();
        await pageSettled(canvasElement);
    },
};

/**
 * The form of a film, long, in tabs (content, media, classification, credits), with rows of short
 * fields. In the aside, the publication panel (its status, Publish or Unpublish), then its
 * settings: its address on the site with a link to it, its on/off switches, and where it shows,
 * a choice among several sites in checkboxes. "View on site" in its header opens its page.
 */
export const Form: Story = {
    tags: ['visual'],
    args: { path: '/panneau/resources/films/1/edit' },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(
            await canvas.findByRole(
                'heading',
                { name: 'The Long Shore', level: 1 },
                { timeout: 10000 },
            ),
        ).toBeVisible();
        // Tabs for a long form
        const tabs = within(canvas.getByRole('tablist'));
        for (const name of ['Content', 'Media', 'Classification', 'Credits']) {
            await expect(tabs.getByRole('tab', { name })).toBeInTheDocument();
        }
        // Year, duration and country side by side
        const yearInput = canvas.getByRole('textbox', { name: 'Year' });
        // A year, without a thousands separator (`grouping: false`)
        await expect(yearInput).toHaveValue('2026');
        const year = top(yearInput);
        // (Some types of fields load as they are first shown.)
        await expect(top(await canvas.findByRole('textbox', { name: 'Minutes' }))).toBe(year);
        await expect(top(await canvas.findByRole('combobox', { name: 'Country' }))).toBe(year);
        // The publication panel in the aside, then the settings
        const aside = asideOf(canvasElement);
        await expect(aside.getByRole('button', { name: 'Unpublish' })).toBeVisible();
        await expect(aside.getByRole('switch', { name: 'Featured' })).toBeChecked();
        await expect(aside.getByRole('switch', { name: 'Free' })).not.toBeChecked();
        await expect(aside.getByRole('switch', { name: 'Available online' })).not.toBeChecked();
        // A choice among several: checkboxes
        await expect(aside.getByRole('checkbox', { name: 'Festival site' })).toBeChecked();
        await expect(
            aside.getByRole('checkbox', { name: 'Young audiences site' }),
        ).not.toBeChecked();
        await expect(top(aside.getByRole('button', { name: 'Unpublish' }))).toBeLessThan(
            top(aside.getByRole('switch', { name: 'Featured' })),
        );
        // The address of the film, read-only, with a link to its page
        await expect(aside.getByRole('textbox', { name: 'Address' })).toHaveAttribute('readonly');
        const open = await aside.findByRole('link', { name: 'Open the page in a new window' });
        await expect(open).toHaveAttribute('href', `${SITE_URL}/en/films/the-long-shore`);
        // "View on site" in the header of the item, in a new tab
        const view = canvas.getByRole('link', { name: 'View on site' });
        await expect(view).toHaveAttribute('href', `${SITE_URL}/en/films/the-long-shore`);
        await expect(view).toHaveAttribute('target', '_blank');
        // The tabs hold the rest of the fields
        await userEvent.click(tabs.getByRole('tab', { name: 'Credits' }));
        await expect(canvas.getByRole('textbox', { name: 'Director' })).toHaveValue('Mira Okafor');
        await pageSettled(canvasElement);
    },
};

/**
 * The list of films on a phone: the search and one "Filters" button, then the films, and nothing
 * wider than the screen.
 */
export const ListOnAPhone: Story = {
    tags: ['visual'],
    args: { path: '/panneau/resources/films' },
    globals: { viewport: { value: 'phone', isRotated: false } },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(
            await canvas.findByRole('heading', { name: 'Films', level: 1 }, { timeout: 10000 }),
        ).toBeVisible();
        await expect(
            await canvas.findByRole('link', { name: 'The Long Shore' }, { timeout: 10000 }),
        ).toBeInTheDocument();
        await expect(canvas.getByRole('button', { name: /^Filters/ })).toBeVisible();
        await waitFor(() => expect(fitsTheWindow(canvasElement)).toBe(true));
        await pageSettled(canvasElement);
    },
};

/**
 * The form of a film on a phone: one column, its aside with the fields, and nothing wider than the
 * screen.
 */
export const FormOnAPhone: Story = {
    tags: ['visual'],
    args: { path: '/panneau/resources/films/1/edit' },
    globals: { viewport: { value: 'phone', isRotated: false } },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(
            await canvas.findByRole(
                'heading',
                { name: 'The Long Shore', level: 1 },
                { timeout: 10000 },
            ),
        ).toBeVisible();
        await expect(canvas.getByRole('textbox', { name: 'Year' })).toHaveValue('2026');
        // (Some types of fields load as they are first shown.)
        await expect(await canvas.findByRole('combobox', { name: 'Country' })).toBeInTheDocument();
        await waitFor(() => expect(fitsTheWindow(canvasElement)).toBe(true));
        await pageSettled(canvasElement);
    },
};

/**
 * A short form stays in one column, without tabs: a screening, published with a switch, its dates
 * and its venue in rows. Not published, it has no page on the site, and no "View on site".
 */
export const ShortForm: Story = {
    args: { path: '/panneau/resources/screenings/3/edit' },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(
            await canvas.findByRole(
                'heading',
                { name: 'North Wind', level: 1 },
                { timeout: 10000 },
            ),
        ).toBeVisible();
        await expect(canvas.queryByRole('tablist')).toBeNull();
        await expect(top(canvas.getByText('Ends'))).toBe(top(canvas.getByText('Starts')));
        const aside = asideOf(canvasElement);
        await expect(aside.getByRole('switch', { name: 'Published' })).not.toBeChecked();
        await expect(aside.getByRole('button', { name: 'Publish' })).toBeVisible();
        await expect(aside.getByRole('switch', { name: 'Sold out' })).not.toBeChecked();
        await expect(canvas.queryByRole('link', { name: 'View on site' })).toBeNull();
    },
};

/**
 * An order isn't published: its status (approved, paid) is in the aside the same way, with its
 * dates. Orders aren't copied, and have no page on the site.
 */
export const StatusInTheAside: Story = {
    args: { path: '/panneau/resources/orders/8/edit' },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(
            await canvas.findByRole('heading', { name: 'Kenji Ito', level: 1 }, { timeout: 10000 }),
        ).toBeVisible();
        const aside = asideOf(canvasElement);
        await expect(aside.getByRole('button', { name: /Status/ })).toHaveTextContent('Approved');
        await expect(aside.queryByRole('button', { name: 'Publish' })).toBeNull();
        await expect(canvas.queryByRole('button', { name: 'Duplicate' })).toBeNull();
    },
};

/**
 * Where a venue is used: the "Used in" panel of its form, collapsed until the user opens it, lists
 * the screenings that take place there, with their count, the first five, and "See all" to the
 * list of screenings filtered on the venue. That filter has no control in the list: it shows as a
 * chip, and the list says it is filtered.
 */
export const UsedIn: Story = {
    args: { path: '/panneau/resources/venues/1/edit' },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(
            await canvas.findByRole(
                'heading',
                { name: 'Grand Hall', level: 1 },
                { timeout: 10000 },
            ),
        ).toBeVisible();
        const aside = asideOf(canvasElement);
        const trigger = aside.getByRole('button', { name: 'Used in' });
        await expect(trigger).toHaveAttribute('aria-expanded', 'false');
        await userEvent.click(trigger);
        const screenings = within(await aside.findByRole('region', { name: 'Screenings' }));
        await expect(screenings.getByText('6')).toBeVisible();
        await expect(
            screenings.getByRole('link', { name: 'Opening night: The Long Shore' }),
        ).toHaveAttribute('href', '/panneau/resources/screenings/1/edit');
        // Five of the six, and none of another venue's
        await expect(screenings.getAllByRole('link', { name: /^(?!See all)/ })).toHaveLength(5);
        await expect(screenings.queryByRole('link', { name: 'Shorts program 1' })).toBeNull();
        const seeAll = screenings.getByRole('link', { name: 'See all 6 screenings' });
        await expect(seeAll).toHaveAttribute(
            'href',
            '/panneau/resources/screenings?filter%5Bvenue%5D=1',
        );
        await userEvent.click(seeAll);
        await expect(
            await canvas.findByRole('heading', { name: 'Screenings', level: 1 }),
        ).toBeVisible();
        await expect(await canvas.findByRole('link', { name: 'North Wind' })).toBeVisible();
        await expect(canvas.queryByRole('link', { name: 'Shorts program 1' })).toBeNull();
        await expect(canvas.getByText('Filtered')).toBeVisible();
    },
};

/**
 * The posters in "Go to…": the search of every resource shows each film with its poster, and each
 * screening, which has no image, with the icon of its resource.
 */
export const SearchWithThumbnails: Story = {
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        await findWidgetLink(canvasElement, 'films-to-review');
        await userEvent.click(canvas.getByRole('button', { name: 'Go to…' }));
        await userEvent.type(await body.findByRole('searchbox', { name: 'Go to…' }), 'shore');
        // The film among the results (the recent items may also list it, without its image)
        await waitFor(
            () => {
                const images = body
                    .getAllByRole('menuitem', { name: 'The Long Shore' })
                    .map((item) => item.querySelector('img')?.getAttribute('src') ?? null);
                return expect(images).toContainEqual(expect.stringMatching(/^data:image\/svg/));
            },
            { timeout: 5000 },
        );
    },
};
