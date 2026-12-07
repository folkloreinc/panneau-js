---
'@panneau/ui': patch
---

`Sparkline` keeps a tiny change close to flat: when its values move by less than 5% of their size (the largest absolute value), the scale widens around them and the line stays in the middle, instead of climbing from the floor to the ceiling. A `metric` at about 197,000 that moved by 400 now draws an almost flat line; 10 to 40 still fills the height.
