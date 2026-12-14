---
'@panneau/protocol': patch
'@panneau/app': patch
---

Guided flows in the protocol (decision 0132): a definition can have `flows`, wizards in several steps that the server drives, each step with `fields` or a `component`. A resource's `createFlows` offers flows from its create button, an action of kind `flow` starts one from the header of a list, a menu entry of type `flow` links to one, and a `flow` widget starts or resumes one from a dashboard; `lintDefinition()` checks that each of them names a flow. The schemas of runs and the five endpoints (`/flows/{flow}/runs`, `/flows/{flow}/runs/{run}`, `/flows/{flow}/runs/{run}/steps/{step}`, `/flows/runs`) are in the OpenAPI document. The mock backend answers them with runs in memory, per user, and its `flows` option says what each step saves; the conformance kit checks them. `flows` is a reserved route segment. The app doesn't offer flows yet: it leaves `flow` actions out of the item actions.
