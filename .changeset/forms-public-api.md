---
'@panneau/forms': minor
---

`ConflictDialog`, `ErrorSummary`, `describePath`, `FormBinding`, `useBeforeUnloadGuard` and the `FormPanelComponent` type leave the public API (decision 0121). No other package imports them and no doc describes them: `Form` and `FormView` render the conflict dialog, the error summary and the bound fields, and `Form` guards the page with `guardUnsavedChanges`. A project that imported one of them should use `Form` or `FormView`; `useLeaveConfirmation()` stays for other routers, and `FormPanelProps` types a panel. `ConflictDialogProps` and `ErrorSummaryProps` leave with their components.
