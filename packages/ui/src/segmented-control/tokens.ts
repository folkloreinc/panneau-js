import { defineComponentTokens } from '../theme/componentTokens';

/** Tokens of SegmentedControl. */
export const segmentedControlTokens = defineComponentTokens('segmented-control', {
    /** Background of the group, behind the segments. */
    bg: 'var(--panneau-color-surface-sunken)',
    /** Color of the border around the group. */
    'border-color': 'var(--panneau-color-border)',
    /** Corner radius of the group. */
    radius: 'var(--panneau-radius-md)',
    /** Space between the group's border and its segments. */
    padding: '2px',
    /** Horizontal padding of a segment. */
    'segment-padding-x': 'var(--panneau-control-padding-x)',
    /** Font weight of a segment. */
    'segment-font-weight': 'var(--panneau-font-weight-medium)',
    /** Text color of a segment. */
    'segment-color': 'var(--panneau-color-text-muted)',
    /** Text color of a hovered segment. */
    'segment-color-hover': 'var(--panneau-color-text)',
    /** Background of a hovered segment. */
    'segment-bg-hover': 'transparent',
    /** Text color of the selected segment. */
    'segment-color-selected': 'var(--panneau-color-text)',
    /**
     * Background of the selected segment: the raised surface, and in a dark scheme, the raised
     * surface with some of the text color, which stands apart from the sunken track.
     */
    'segment-bg-selected':
        'light-dark(var(--panneau-color-surface-raised), color-mix(in srgb, var(--panneau-color-text) 30%, var(--panneau-color-surface-raised)))',
    /** Shadow of the selected segment: a thin line around it, which sets it apart from the track. */
    'segment-shadow-selected': '0 0 0 var(--panneau-border-width) var(--panneau-color-border)',
});
