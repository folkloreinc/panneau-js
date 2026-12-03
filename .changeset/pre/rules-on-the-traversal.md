---
'@panneau/protocol': patch
---

`checkValues()` walks nested fields with `walkValues()` instead of its own walk (decision 0122, #557). Its signature doesn't change. With `locales`, it now checks a localized value in those locales only, as the server does: a locale that the value still has and the panel no longer does (`title.de`) was checked by the client and dropped by the server, and gave a failure that no input could fix.
