---
'@panneau/app': patch
'@panneau/actions': patch
'@panneau/data': patch
'@panneau/protocol': patch
'@panneau/intl': patch
---

Guided flows in the app (decision 0132). The route `{basePath}/flows/{flow}` starts a flow, or offers to continue the user's open run of it, and `{basePath}/flows/{flow}/{run}/{step}` shows a step of a run: its progress, the form of the step, Back, Skip and Continue, with "Finish later" and Cancel in its header. Cancel asks before ending a run that saved items, "Keep them" having the focus, and offers "Delete them" when the run can delete them. A finished run shows what it saved as cards, its message and its links, and "Done" goes back where the flow was started; a list started from its create button highlights the item the flow created. A flow starts from the `flow` widget, now a built-in widget type of `@panneau/protocol`, the `flow` menu entry, the "Flows" group of the palette, with "Continue" for an open run, the menu of the create button of a list with `createFlows`, after its types in a resource with types, and the `flow` actions of a list, which `ActionRunnerProvider` runs through its new `onStartFlow`. `@panneau/data` has `storeFlowRun()`, which keeps a run and refreshes what it changed, the `flow` widgets included.
