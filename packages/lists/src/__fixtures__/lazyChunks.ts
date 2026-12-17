// The code that `lazyComponent()` loads on first use, imported before the tests run (#744).
// In Vitest, the first import of a chunk also transforms it and what it imports, which can take
// seconds on a busy CI runner: a test that waits for it with `findBy…` or `waitFor` then fails
// now and then. Imported here, the chunk is in the module cache before the list renders, and its
// lazy import resolves at once. Tests still see the fallback for a moment, as in the browser.
import '../actions/ConfirmDialogContent';
import '../displays/TelDisplay';
import '../layouts/CalendarLayout';
import '../toolbar/MoreMenu';
