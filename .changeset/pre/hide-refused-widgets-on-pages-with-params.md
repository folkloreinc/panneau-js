---
'@panneau/app': patch
'@panneau/intl': patch
---

Hide a widget that answers `404` on a dashboard page with params, as the page of an item does: its params name one item, and the widget is refused for it (decision 0120). On a page without params and in a list's summary, a `404` stays an error.

When every widget of such a page, or of the page of an item, is hidden once they have all answered, the page says "There’s nothing to show here." rather than showing its title alone (new message `panneau.app.widgetsAllHidden`, in English and French).
