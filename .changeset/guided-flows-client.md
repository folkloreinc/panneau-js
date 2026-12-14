---
'@panneau/ui': patch
'@panneau/core': patch
'@panneau/forms': patch
'@panneau/data': patch
'@panneau/intl': patch
---

The parts of guided flows below the app (decision 0132). `@panneau/ui` has `Steps`, the progress of a task in several steps: every step in order, the current one marked (`aria-current="step"`), those done checked and those skipped marked, and a button on the steps the user can go back to; below 40rem of its container, one line, "Step 2 of 3 · Selection", over a bar. `@panneau/core` has `getFlowState()`, which reads a run of a flow for the UI: the status of each step, the step shown, the step Back goes to, and whether the shown step can be skipped or finishes the run; and the `flowSteps` kind of plugins. `@panneau/forms` has `Flow`, which draws a run: its progress, and the form of the step shown, with Back, Skip and Continue (or the step's `submitLabel`, "Finish" on the last), through a `FlowSource` that the caller implements; a step with a `component` draws a component of the plugins. `@panneau/data` has `startFlow()`, `getFlowRun()`, `getOpenFlowRuns()`, `submitFlowStep()` and `cancelFlowRun()` on the adapter (optional, in the REST adapter), with `useFlowRun()`, `useOpenFlowRuns()`, `useStartFlow()`, `useSubmitFlowStep()` and `useCancelFlowRun()`. `@panneau/intl` has their messages, in English and French.
