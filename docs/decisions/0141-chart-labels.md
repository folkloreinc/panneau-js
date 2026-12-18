# 0141: Chart labels

- Status: accepted
- Amends [0085](0085-readable-line-charts.md).

## Context

Dates that fit in one language overlapped in another, even at the same chart width.

## Decision

Line charts measure up to seven dates in the rendered font. Keep both ends when they fit, then
show intermediate dates with at least eight pixels between labels. If the ends collide, keep the
first. Recheck when the plot or text changes size. The final value takes priority over the peak.
For monthly series within one year, the header carries the year and the axis carries the months.
Tooltips and the accessible table keep full dates.

## Consequences

A resize can change the number of dates without
changing the points or moving the plot. Browser tests check the actual boxes in both schemes.
