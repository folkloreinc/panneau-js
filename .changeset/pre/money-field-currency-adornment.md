---
'@panneau/fields': patch
'@panneau/ui': patch
---

MoneyField: the input holds the number only, and a fixed currency shows its symbol next to it, before or after as the locale writes it, so that Backspace at the end erases a digit instead of running into the symbol. NumberInput takes a `prefix`, and in a locale whose decimal separator is `,` (French), the `.` key types it.
