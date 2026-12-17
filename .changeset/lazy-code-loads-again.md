---
'@panneau/ui': patch
'@panneau/app': patch
'@panneau/fields': patch
'@panneau/forms': patch
'@panneau/lists': patch
'@panneau/intl': patch
---

Code that loads on first use loads again after a failed load, everywhere: the pages off the path of lists and forms (login, account, dashboards, flows), the calendar layout, the menus and dialogs of lists, the searchable select, the locale tools of forms and the help of the shortcuts. As for the fields in alpha.82, a tab left open across a deploy kept the failure for the life of the page, and "Try again" could do nothing. A page whose code didn't load now says so, with "Try again" and "Reload the page" (`ErrorPage` has the kind `not-loaded`), a field says it couldn't be loaded for a part of it too, and a phone number in a list shows as text when its display doesn't load.
