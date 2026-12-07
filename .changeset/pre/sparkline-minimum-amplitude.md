---
'@panneau/ui': patch
---

`Sparkline` keeps a tiny change close to flat: its scale spans at least 5% of the largest absolute value, centered on the values, so a change under about 1% draws close to flat in the middle instead of climbing from the floor to the ceiling, and a change of 5% or more still fills the height. A `metric` at about 197,000 that moved by 400 now draws an almost flat line; 10 to 40 still fills the height.
