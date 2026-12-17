---
'@panneau/ui': minor
'@panneau/intl': minor
---

`Aside` goes through a list without closing: with `onPrevious` or `onNext`, its header has a previous and a next button before the close button, and ↑ and ↓ run them while the focus is on the aside itself, never on a field, a menu or a dialog inside it. The button without its callback is disabled, at the first or the last item, and the aside takes the focus of the button that led there. The aside can take the focus (`tabIndex` -1 by default). Its header also takes `titleEnd`, right after the title, for the state of the item (a `Badge`), and `subtitle`, under it; both wait while `isLoading`. Before the content of a narrow layout, `titleEnd` follows the title on the aside's button. New messages: `panneau.ui.previousItem` and `panneau.ui.nextItem`.
