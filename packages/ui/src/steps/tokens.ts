import { defineComponentTokens } from '../theme/componentTokens';

/** Tokens of Steps. */
export const stepsTokens = defineComponentTokens('steps', {
    /** Space between two steps, and between a marker and its label. */
    gap: 'var(--panneau-space-2)',
    /** Font size of the labels. */
    'font-size': 'var(--panneau-font-size-sm)',
    /** Size of the marker of a step: its number, a check or a skip. */
    'marker-size': '1.5rem',
    /** Color of the marker of a step to do, and of its label. */
    'upcoming-color': 'var(--panneau-color-text-muted)',
    /** Background of the marker of the current step. */
    'current-bg': 'var(--panneau-color-accent)',
    /** Color of the number of the current step, on its background. */
    'current-color': 'var(--panneau-color-accent-text)',
    /** Color of the check of a step done. */
    'done-color': 'var(--panneau-color-accent-strong, var(--panneau-color-accent))',
    /** Height of the bar of the compact progress. */
    'bar-height': '0.375rem',
    /** Background of the bar of the compact progress. */
    'bar-bg': 'var(--panneau-color-surface-sunken)',
});
