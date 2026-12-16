---
'@panneau/ui': patch
---

The selected segment of a `SegmentedControl` is easier to tell from its track, and its corners follow the group.

- The selected segment is outlined by a thin line, in the color of the borders, instead of the small shadow: a flat theme, whose `--panneau-shadow-sm` is `none`, showed a white segment with nothing around it. A theme sets it with `--panneau-segmented-control-segment-shadow-selected`, as before.
- The corners of the segments took the radius of the group less its padding, and forgot its border: they were 1px too round, which showed as a sliver of the track in each corner when a theme sets `--panneau-segmented-control-padding` to `0`. They now take the border away too.
