# 0142: Interface density

- Status: accepted
- Amends [0024](0024-theme-model.md) and [0072](0072-touch-targets-follow-the-density.md).

## Context

Large controls kept small labels. Compact forms kept the same gaps and thumbnails.

## Decision

The root and nested density scopes set the text scale from xs to lg, navigation and title sizes,
medium icons, field spacing, panel padding and thumbnail size alongside control and row sizes.
Comfortable keeps the original scale. Large follows touch, including automatic density on a coarse
pointer. The numbered spacing scale stays constant so components can still opt into fixed spacing.

## Consequences

Themes can override the new semantic tokens. Browser tests check text, padding and thumbnails
in all three densities.
