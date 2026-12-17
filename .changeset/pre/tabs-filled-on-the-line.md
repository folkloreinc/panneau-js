---
'@panneau/ui': patch
---

Tabs: the selected tab stands on the line under the list, filled with a tint of the accent, without a second line under it. The line takes a tint of the accent (`--panneau-tabs-border-color`), and goes on under every tab. A hovered tab takes half of the fill of the selected one, so that choosing a tab deepens its fill, even when the accent is a gray. The `--panneau-tabs-indicator-height` and `--panneau-tabs-indicator-color` tokens are removed: a theme that set them can set `--panneau-tabs-border-color` and `--panneau-tabs-tab-bg-selected` instead.
