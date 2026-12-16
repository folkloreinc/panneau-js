import { defineComponentTokens } from '../theme/componentTokens';

/** Tokens of Tabs. */
export const tabsTokens = defineComponentTokens('tabs', {
    /** Space between the tab list and the panel. */
    gap: 'var(--panneau-space-4)',
    /** Color of the line under the tab list. */
    'border-color': 'var(--panneau-color-border)',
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
    /** Background of a hovered tab. */
    'tab-bg-hover': 'var(--panneau-color-hover)',
    /** Height of the indicator under the selected tab. */
    'indicator-height': '2px',
    /** Text color of the selected tab: the accent as text. */
    'tab-color-selected': 'var(--panneau-color-accent-strong, var(--panneau-color-accent))',
    /** Background of the selected tab: a tint of the accent. */
    'tab-bg-selected': 'var(--panneau-color-accent-subtle)',
    /** Color of the indicator under the selected tab. */
    'indicator-color': 'var(--panneau-selected-bg, var(--panneau-color-accent))',
});
