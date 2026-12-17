import { defineComponentTokens } from '../theme/componentTokens';

/** Tokens of Tabs. */
export const tabsTokens = defineComponentTokens('tabs', {
    /** Space between the tab list and the panel. */
    gap: 'var(--panneau-space-4)',
    /** Color of the line under the tab list: a tint of the accent. */
    'border-color': 'color-mix(in srgb, var(--panneau-color-accent) 30%, transparent)',
    /** Horizontal padding of a tab. */
    'tab-padding-x': 'var(--panneau-space-3)',
    /** Font weight of a tab. */
    'tab-font-weight': 'var(--panneau-font-weight-medium)',
    /** Text color of a tab: between the text and the muted text. */
    'tab-color': 'color-mix(in srgb, var(--panneau-color-text), var(--panneau-color-text-muted))',
    /** Radius of the top corners of a tab, for its hovered and selected backgrounds. */
    'tab-radius': 'var(--panneau-radius-md)',
    /** Text color of a hovered tab. */
    'tab-color-hover': 'var(--panneau-color-text)',
    /**
     * Background of a hovered tab: half of the background of the selected tab, so that choosing it
     * deepens its fill.
     */
    'tab-bg-hover':
        'color-mix(in srgb, var(--panneau-tabs-tab-bg-selected, color-mix(in srgb, var(--panneau-color-accent) 10%, var(--panneau-color-accent-subtle))) 50%, transparent)',
    /** Text color of the selected tab: the accent as text. */
    'tab-color-selected': 'var(--panneau-color-accent-strong, var(--panneau-color-accent))',
    /**
     * Background of the selected tab, which stands on the line: the tint of the accent, a little
     * deeper, to stand apart from the surface when the accent is a gray.
     */
    'tab-bg-selected':
        'color-mix(in srgb, var(--panneau-color-accent) 10%, var(--panneau-color-accent-subtle))',
});
