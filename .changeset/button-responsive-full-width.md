---
'@panneau/ui': minor
---

`fullWidth` of `Button` and `LinkButton` can change by breakpoint, like the props of `Stack` and `Grid`: `fullWidth={{ base: true, md: false }}` is full width on a phone and the width of its content from `md` up. A plain `fullWidth` works as before. `size` stays `sm` or `md`: for one taller button, put it in a `ThemeScope` with `density="touch"`.
