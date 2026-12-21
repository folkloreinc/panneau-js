# @panneau/actions

## 5.0.0-alpha.88

### Patch Changes

- cc1a224: Review an action before it runs (decision 0145). An action declares `review: true`: its parameters dialog then asks for a review (`"review": true` in the request), and shows what the action will do, as rows in a table, with the rows that will fail or be skipped and why, before it runs with the values that were reviewed. "Back" shows the parameters again, with their values. The action's button is disabled, with the reason next to it, when the review is `blocked` or when no row is ready. `@panneau/protocol` adds `review` to actions, to action requests and to action results (`ActionReview`), and `ParametersDialog` takes `onReview`, and `asksConfirmation()` of `@panneau/core` leaves an action with `review` to that dialog.
- Updated dependencies [cc1a224]
- Updated dependencies [61f306a]
  - @panneau/protocol@5.0.0-alpha.88
  - @panneau/intl@5.0.0-alpha.88
  - @panneau/core@5.0.0-alpha.88
  - @panneau/data@5.0.0-alpha.88
  - @panneau/forms@5.0.0-alpha.88
  - @panneau/ui@5.0.0-alpha.88

## 5.0.0-alpha.87

### Patch Changes

- Updated dependencies [8cc9c6b]
- Updated dependencies [8cc9c6b]
- Updated dependencies [8cc9c6b]
  - @panneau/ui@5.0.0-alpha.87
  - @panneau/forms@5.0.0-alpha.87
  - @panneau/intl@5.0.0-alpha.87
  - @panneau/core@5.0.0-alpha.87
  - @panneau/data@5.0.0-alpha.87
  - @panneau/protocol@5.0.0-alpha.87

## 5.0.0-alpha.86

### Patch Changes

- Updated dependencies [fe5da0d]
- Updated dependencies [65b4142]
  - @panneau/ui@5.0.0-alpha.86
  - @panneau/protocol@5.0.0-alpha.86
  - @panneau/forms@5.0.0-alpha.86
  - @panneau/core@5.0.0-alpha.86
  - @panneau/data@5.0.0-alpha.86
  - @panneau/intl@5.0.0-alpha.86

## 5.0.0-alpha.85

### Patch Changes

- Updated dependencies [bcc612b]
- Updated dependencies [0f2a70e]
- Updated dependencies [f08c2da]
- Updated dependencies [57c96fb]
  - @panneau/ui@5.0.0-alpha.85
  - @panneau/intl@5.0.0-alpha.85
  - @panneau/forms@5.0.0-alpha.85
  - @panneau/core@5.0.0-alpha.85
  - @panneau/data@5.0.0-alpha.85
  - @panneau/protocol@5.0.0-alpha.85

## 5.0.0-alpha.84

### Patch Changes

- Updated dependencies [9499e6b]
  - @panneau/ui@5.0.0-alpha.84
  - @panneau/forms@5.0.0-alpha.84
  - @panneau/core@5.0.0-alpha.84
  - @panneau/data@5.0.0-alpha.84
  - @panneau/intl@5.0.0-alpha.84
  - @panneau/protocol@5.0.0-alpha.84

## 5.0.0-alpha.83

### Patch Changes

- Updated dependencies [af8749c]
- Updated dependencies [74d2646]
- Updated dependencies [79f622f]
- Updated dependencies [0e25c0b]
- Updated dependencies [6b5058f]
- Updated dependencies [451161f]
- Updated dependencies [0a64893]
- Updated dependencies [c1acf92]
  - @panneau/ui@5.0.0-alpha.83
  - @panneau/intl@5.0.0-alpha.83
  - @panneau/forms@5.0.0-alpha.83
  - @panneau/core@5.0.0-alpha.83
  - @panneau/data@5.0.0-alpha.83
  - @panneau/protocol@5.0.0-alpha.83

## 5.0.0-alpha.82

### Patch Changes

- Updated dependencies [683ea20]
- Updated dependencies [5469121]
- Updated dependencies [35b3ac9]
  - @panneau/forms@5.0.0-alpha.82
  - @panneau/intl@5.0.0-alpha.82
  - @panneau/ui@5.0.0-alpha.82
  - @panneau/core@5.0.0-alpha.82
  - @panneau/data@5.0.0-alpha.82
  - @panneau/protocol@5.0.0-alpha.82

## 5.0.0-alpha.81

### Patch Changes

- Updated dependencies [f2dd10e]
  - @panneau/ui@5.0.0-alpha.81
  - @panneau/forms@5.0.0-alpha.81
  - @panneau/core@5.0.0-alpha.81
  - @panneau/data@5.0.0-alpha.81
  - @panneau/intl@5.0.0-alpha.81
  - @panneau/protocol@5.0.0-alpha.81

## 5.0.0-alpha.80

### Patch Changes

- Updated dependencies [b40e68d]
  - @panneau/ui@5.0.0-alpha.80
  - @panneau/forms@5.0.0-alpha.80
  - @panneau/core@5.0.0-alpha.80
  - @panneau/data@5.0.0-alpha.80
  - @panneau/intl@5.0.0-alpha.80
  - @panneau/protocol@5.0.0-alpha.80

## 5.0.0-alpha.79

### Minor Changes

- 09b3809: A delete can offer the items that go with the deleted ones (decision 0137): the event created for an order, the variants of a product. An action with `related` lists them, by group, in its dry run; the confirmation of a list and of the header of an item offers each group as a checkbox (unchecked unless the backend offers it checked), whose items can be unchecked one by one ("Choose items"), and the delete runs at once, as before, when nothing goes with the items. The request names the chosen items in `related`, the toast says what went with the items and what was left out ("Left out: 1 event"), and "Undo" puts them back. `@panneau/protocol` adds `related` to `Action`, `ActionRequest`, `ActionResult` (`ActionRelatedGroup`, with the `results` of the chosen items left out) and its `undo`, and to `run_action` of agents; the mock backend takes `deletesWith` (with `exclusive` groups), and the conformance kit checks a delete with related items (`writes.related`).

### Patch Changes

- Updated dependencies [09b3809]
  - @panneau/protocol@5.0.0-alpha.79
  - @panneau/intl@5.0.0-alpha.79
  - @panneau/core@5.0.0-alpha.79
  - @panneau/data@5.0.0-alpha.79
  - @panneau/forms@5.0.0-alpha.79
  - @panneau/ui@5.0.0-alpha.79

## 5.0.0-alpha.78

### Patch Changes

- Updated dependencies [70fa710]
  - @panneau/data@5.0.0-alpha.78
  - @panneau/forms@5.0.0-alpha.78
  - @panneau/core@5.0.0-alpha.78
  - @panneau/intl@5.0.0-alpha.78
  - @panneau/protocol@5.0.0-alpha.78
  - @panneau/ui@5.0.0-alpha.78

## 5.0.0-alpha.77

### Patch Changes

- Updated dependencies [06796b9]
  - @panneau/forms@5.0.0-alpha.77
  - @panneau/core@5.0.0-alpha.77
  - @panneau/data@5.0.0-alpha.77
  - @panneau/intl@5.0.0-alpha.77
  - @panneau/protocol@5.0.0-alpha.77
  - @panneau/ui@5.0.0-alpha.77

## 5.0.0-alpha.76

### Patch Changes

- b496ed3: Guided flows in the app (decision 0132). The route `{basePath}/flows/{flow}` starts a flow, or offers to continue the user's open run of it, and `{basePath}/flows/{flow}/{run}/{step}` shows a step of a run: its progress, the form of the step, Back, Skip and Continue, with "Finish later" and Cancel in its header. Cancel asks before ending a run that saved items, "Keep them" having the focus, and offers "Delete them" when the run can delete them. A finished run shows what it saved as cards, its message and its links, and "Done" goes back where the flow was started; a list started from its create button highlights the item the flow created. A flow starts from the `flow` widget, now a built-in widget type of `@panneau/protocol`, the `flow` menu entry, the "Flows" group of the palette, with "Continue" for an open run, the menu of the create button of a list with `createFlows`, after its types in a resource with types, and the `flow` actions of a list, which `ActionRunnerProvider` runs through its new `onStartFlow`. `@panneau/data` has `storeFlowRun()`, which keeps a run and refreshes what it changed, the `flow` widgets included.
- Updated dependencies [4f63138]
- Updated dependencies [b496ed3]
- Updated dependencies [29cb80f]
- Updated dependencies [3684ae9]
- Updated dependencies [a8e185e]
- Updated dependencies [4652066]
- Updated dependencies [32fbd48]
  - @panneau/core@5.0.0-alpha.76
  - @panneau/intl@5.0.0-alpha.76
  - @panneau/data@5.0.0-alpha.76
  - @panneau/protocol@5.0.0-alpha.76
  - @panneau/ui@5.0.0-alpha.76
  - @panneau/forms@5.0.0-alpha.76

## 5.0.0-alpha.75

### Patch Changes

- Updated dependencies [cd22d60]
- Updated dependencies [b6a59fa]
- Updated dependencies [cc59636]
- Updated dependencies [aaf09bd]
  - @panneau/protocol@5.0.0-alpha.75
  - @panneau/core@5.0.0-alpha.75
  - @panneau/intl@5.0.0-alpha.75
  - @panneau/data@5.0.0-alpha.75
  - @panneau/forms@5.0.0-alpha.75
  - @panneau/ui@5.0.0-alpha.75

## 5.0.0-alpha.74

### Patch Changes

- Updated dependencies [7461e31]
  - @panneau/intl@5.0.0-alpha.74
  - @panneau/forms@5.0.0-alpha.74
  - @panneau/ui@5.0.0-alpha.74
  - @panneau/core@5.0.0-alpha.74
  - @panneau/data@5.0.0-alpha.74
  - @panneau/protocol@5.0.0-alpha.74

## 5.0.0-alpha.73

### Patch Changes

- @panneau/forms@5.0.0-alpha.73
  - @panneau/core@5.0.0-alpha.73
  - @panneau/data@5.0.0-alpha.73
  - @panneau/intl@5.0.0-alpha.73
  - @panneau/protocol@5.0.0-alpha.73
  - @panneau/ui@5.0.0-alpha.73

## 5.0.0-alpha.72

### Patch Changes

- Updated dependencies [106f962]
- Updated dependencies [80fdb11]
  - @panneau/protocol@5.0.0-alpha.72
  - @panneau/ui@5.0.0-alpha.72
  - @panneau/intl@5.0.0-alpha.72
  - @panneau/core@5.0.0-alpha.72
  - @panneau/data@5.0.0-alpha.72
  - @panneau/forms@5.0.0-alpha.72

## 5.0.0-alpha.71

### Patch Changes

- Updated dependencies [957772b]
  - @panneau/protocol@5.0.0-alpha.71
  - @panneau/core@5.0.0-alpha.71
  - @panneau/data@5.0.0-alpha.71
  - @panneau/forms@5.0.0-alpha.71
  - @panneau/intl@5.0.0-alpha.71
  - @panneau/ui@5.0.0-alpha.71

## 5.0.0-alpha.70

### Patch Changes

- Updated dependencies [2fbb13f]
  - @panneau/protocol@5.0.0-alpha.70
  - @panneau/intl@5.0.0-alpha.70
  - @panneau/core@5.0.0-alpha.70
  - @panneau/data@5.0.0-alpha.70
  - @panneau/forms@5.0.0-alpha.70
  - @panneau/ui@5.0.0-alpha.70

## 5.0.0-alpha.69

### Patch Changes

- Updated dependencies [6674ada]
  - @panneau/ui@5.0.0-alpha.69
  - @panneau/forms@5.0.0-alpha.69
  - @panneau/core@5.0.0-alpha.69
  - @panneau/data@5.0.0-alpha.69
  - @panneau/intl@5.0.0-alpha.69
  - @panneau/protocol@5.0.0-alpha.69

## 5.0.0-alpha.68

### Patch Changes

- 22f72fa: A `link` action with `"newTab": true` opens in a new tab, without access to the admin (`target="_blank"`, `rel="noopener noreferrer"`), such as the page of an item on the site (#640). Its buttons and the items of the menus of rows and of the toolbar are links with that target, as are the links of actions to other sites, which buttons already opened in a new tab. Without a link (a `route` that the app doesn't resolve), `ActionRunnerProvider` opens it during the click: `onNavigate` gets `{ newTab: true }` as its second argument, and its default opens URLs with `window.open()`. The "Go to…" palette opens such an action of the current item in a new tab too.
- Updated dependencies [22f72fa]
- Updated dependencies [3aa090e]
  - @panneau/protocol@5.0.0-alpha.68
  - @panneau/ui@5.0.0-alpha.68
  - @panneau/core@5.0.0-alpha.68
  - @panneau/data@5.0.0-alpha.68
  - @panneau/forms@5.0.0-alpha.68
  - @panneau/intl@5.0.0-alpha.68

## 5.0.0-alpha.67

### Patch Changes

- Updated dependencies [191e0e2]
  - @panneau/ui@5.0.0-alpha.67
  - @panneau/forms@5.0.0-alpha.67
  - @panneau/core@5.0.0-alpha.67
  - @panneau/data@5.0.0-alpha.67
  - @panneau/intl@5.0.0-alpha.67
  - @panneau/protocol@5.0.0-alpha.67

## 5.0.0-alpha.66

### Patch Changes

- Updated dependencies [0061cc8]
  - @panneau/ui@5.0.0-alpha.66
  - @panneau/forms@5.0.0-alpha.66
  - @panneau/core@5.0.0-alpha.66
  - @panneau/data@5.0.0-alpha.66
  - @panneau/intl@5.0.0-alpha.66
  - @panneau/protocol@5.0.0-alpha.66

## 5.0.0-alpha.65

### Patch Changes

- Updated dependencies [4b58c09]
- Updated dependencies [5ebc0ae]
  - @panneau/intl@5.0.0-alpha.65
  - @panneau/protocol@5.0.0-alpha.65
  - @panneau/forms@5.0.0-alpha.65
  - @panneau/ui@5.0.0-alpha.65
  - @panneau/core@5.0.0-alpha.65
  - @panneau/data@5.0.0-alpha.65

## 5.0.0-alpha.64

### Patch Changes

- Updated dependencies [52a341a]
- Updated dependencies [d7bc15a]
  - @panneau/protocol@5.0.0-alpha.64
  - @panneau/data@5.0.0-alpha.64
  - @panneau/intl@5.0.0-alpha.64
  - @panneau/core@5.0.0-alpha.64
  - @panneau/forms@5.0.0-alpha.64
  - @panneau/ui@5.0.0-alpha.64

## 5.0.0-alpha.63

### Patch Changes

- Updated dependencies [ccb18ca]
  - @panneau/core@5.0.0-alpha.63
  - @panneau/data@5.0.0-alpha.63
  - @panneau/forms@5.0.0-alpha.63
  - @panneau/intl@5.0.0-alpha.63
  - @panneau/protocol@5.0.0-alpha.63
  - @panneau/ui@5.0.0-alpha.63

## 5.0.0-alpha.62

### Patch Changes

- Updated dependencies [2a4eb8a]
  - @panneau/protocol@5.0.0-alpha.62
  - @panneau/core@5.0.0-alpha.62
  - @panneau/data@5.0.0-alpha.62
  - @panneau/intl@5.0.0-alpha.62
  - @panneau/forms@5.0.0-alpha.62
  - @panneau/ui@5.0.0-alpha.62

## 5.0.0-alpha.61

### Patch Changes

- 9ec5e10: An action with both `confirm` and parameters asks for its parameters first (#634). Lists and the header of an item no longer confirm a `server` action that has `fields` (`asksConfirmation()` gives `false`): the dialog of its parameters is its confirmation, headed by the `title` and `message` of its `confirm` (ICU messages with `{count}` and `{action}`), with its `confirmLabel` and `cancelLabel` on its buttons. A selection with items that don't allow the action still says so first.
- 26f4a85: The message of an action result keeps its line breaks (#634), in its toast and in its details: the title and description of toasts keep the `\n` of their text.
- Updated dependencies [9ec5e10]
- Updated dependencies [26f4a85]
- Updated dependencies [091b2fb]
  - @panneau/core@5.0.0-alpha.61
  - @panneau/ui@5.0.0-alpha.61
  - @panneau/protocol@5.0.0-alpha.61
  - @panneau/data@5.0.0-alpha.61
  - @panneau/forms@5.0.0-alpha.61
  - @panneau/intl@5.0.0-alpha.61

## 5.0.0-alpha.60

### Patch Changes

- Updated dependencies [02ea02f]
- Updated dependencies [780bada]
- Updated dependencies [dcf2486]
- Updated dependencies [b99fd8e]
- Updated dependencies [c108442]
- Updated dependencies [a4a105f]
- Updated dependencies [8f6592d]
  - @panneau/forms@5.0.0-alpha.60
  - @panneau/ui@5.0.0-alpha.60
  - @panneau/intl@5.0.0-alpha.60
  - @panneau/core@5.0.0-alpha.60
  - @panneau/data@5.0.0-alpha.60
  - @panneau/protocol@5.0.0-alpha.60

## 5.0.0-alpha.59

### Patch Changes

- Updated dependencies [7c8b6c0]
- Updated dependencies [4c49056]
- Updated dependencies [d11e48f]
- Updated dependencies [e47b9ec]
- Updated dependencies [a543922]
  - @panneau/protocol@5.0.0-alpha.59
  - @panneau/core@5.0.0-alpha.59
  - @panneau/forms@5.0.0-alpha.59
  - @panneau/data@5.0.0-alpha.59
  - @panneau/intl@5.0.0-alpha.59
  - @panneau/ui@5.0.0-alpha.59

## 5.0.0-alpha.58

### Patch Changes

- de3f3d5: The plumbing of `@panneau/intl` moves to a new `@panneau/intl/internal` entry point (decision 0121): the message descriptors `uiMessages`, `fieldsMessages`, `formsMessages`, `listsMessages`, `actionsMessages`, `appMessages`, `editorMessages` and `mediaMessages`, their types `PanneauMessage` and `PanneauMessageValues`, and `getActionLabel()`. They are internal now, for the `@panneau/*` packages only, and outside semver. `getDefaultMessages()`, which no package imported, leaves the public API.
  
  Message ids stay public API: a project rewords a Panneau message by its id, by spreading its messages after `loadPanneauMessages()` or with `withPanneauMessages()`, not through a descriptor. `en`, `fr`, `panneauMessages`, `getPanneauMessages()`, `withPanneauMessages()`, `loadPanneauMessages()`, `getLoadedPanneauMessages()` and the `MessageCatalog` type don't change. A project that formatted a descriptor of Panneau declares its own message with the same id.
  
  The other packages import the descriptors from `@panneau/intl/internal`.
- Updated dependencies [3a78444]
- Updated dependencies [e8878da]
- Updated dependencies [de3f3d5]
- Updated dependencies [69006fc]
  - @panneau/core@5.0.0-alpha.58
  - @panneau/forms@5.0.0-alpha.58
  - @panneau/intl@5.0.0-alpha.58
  - @panneau/ui@5.0.0-alpha.58
  - @panneau/data@5.0.0-alpha.58
  - @panneau/protocol@5.0.0-alpha.58

## 5.0.0-alpha.57

### Patch Changes

- Updated dependencies [6ae4e22]
  - @panneau/core@5.0.0-alpha.57
  - @panneau/forms@5.0.0-alpha.57
  - @panneau/data@5.0.0-alpha.57
  - @panneau/intl@5.0.0-alpha.57
  - @panneau/protocol@5.0.0-alpha.57
  - @panneau/ui@5.0.0-alpha.57

## 5.0.0-alpha.56

### Patch Changes

- Updated dependencies [27869b6]
- Updated dependencies [257945a]
  - @panneau/core@5.0.0-alpha.56
  - @panneau/forms@5.0.0-alpha.56
  - @panneau/intl@5.0.0-alpha.56
  - @panneau/data@5.0.0-alpha.56
  - @panneau/ui@5.0.0-alpha.56
  - @panneau/protocol@5.0.0-alpha.56

## 5.0.0-alpha.55

### Patch Changes

- Updated dependencies [fd26781]
- Updated dependencies [701b67c]
- Updated dependencies [8fb43dd]
- Updated dependencies [86edcae]
- Updated dependencies [d4d906c]
- Updated dependencies [62b636f]
- Updated dependencies [665b5b6]
- Updated dependencies [05550b5]
- Updated dependencies [a9e834f]
- Updated dependencies [ba1e852]
- Updated dependencies [94d89c7]
- Updated dependencies [bcc61ea]
- Updated dependencies [2f83888]
- Updated dependencies [b16ac84]
- Updated dependencies [56fd301]
- Updated dependencies [4bf11f6]
- Updated dependencies [cb9cfa2]
- Updated dependencies [cb39961]
  - @panneau/core@5.0.0-alpha.55
  - @panneau/protocol@5.0.0-alpha.55
  - @panneau/data@5.0.0-alpha.55
  - @panneau/ui@5.0.0-alpha.55
  - @panneau/forms@5.0.0-alpha.55
  - @panneau/intl@5.0.0-alpha.55

## 5.0.0-alpha.54

### Patch Changes

- Updated dependencies [50f8638]
- Updated dependencies [e65232f]
  - @panneau/protocol@5.0.0-alpha.54
  - @panneau/core@5.0.0-alpha.54
  - @panneau/data@5.0.0-alpha.54
  - @panneau/forms@5.0.0-alpha.54
  - @panneau/ui@5.0.0-alpha.54
  - @panneau/intl@5.0.0-alpha.54

## 5.0.0-alpha.53

### Patch Changes

- Updated dependencies [efb2142]
  - @panneau/ui@5.0.0-alpha.53
  - @panneau/forms@5.0.0-alpha.53
  - @panneau/core@5.0.0-alpha.53
  - @panneau/data@5.0.0-alpha.53
  - @panneau/intl@5.0.0-alpha.53
  - @panneau/protocol@5.0.0-alpha.53

## 5.0.0-alpha.52

### Patch Changes

- Updated dependencies [8f02df8]
- Updated dependencies [fb3f8d8]
  - @panneau/intl@5.0.0-alpha.52
  - @panneau/ui@5.0.0-alpha.52
  - @panneau/forms@5.0.0-alpha.52
  - @panneau/core@5.0.0-alpha.52
  - @panneau/data@5.0.0-alpha.52
  - @panneau/protocol@5.0.0-alpha.52

## 5.0.0-alpha.51

### Patch Changes

- Updated dependencies [441351f]
  - @panneau/data@5.0.0-alpha.51
  - @panneau/intl@5.0.0-alpha.51
  - @panneau/forms@5.0.0-alpha.51
  - @panneau/ui@5.0.0-alpha.51
  - @panneau/core@5.0.0-alpha.51
  - @panneau/protocol@5.0.0-alpha.51

## 5.0.0-alpha.50

### Patch Changes

- Updated dependencies [24c9683]
- Updated dependencies [955586a]
- Updated dependencies [85067b3]
- Updated dependencies [489d353]
- Updated dependencies [627a778]
- Updated dependencies [31ce5c6]
- Updated dependencies [687391c]
- Updated dependencies [febe9ba]
- Updated dependencies [e310777]
  - @panneau/protocol@5.0.0-alpha.50
  - @panneau/ui@5.0.0-alpha.50
  - @panneau/forms@5.0.0-alpha.50
  - @panneau/intl@5.0.0-alpha.50
  - @panneau/data@5.0.0-alpha.50
  - @panneau/core@5.0.0-alpha.50

## 5.0.0-alpha.49

### Patch Changes

- Updated dependencies [da59be7]
- Updated dependencies [8c35edc]
- Updated dependencies [f2c5e9f]
  - @panneau/protocol@5.0.0-alpha.49
  - @panneau/ui@5.0.0-alpha.49
  - @panneau/forms@5.0.0-alpha.49
  - @panneau/intl@5.0.0-alpha.49
  - @panneau/core@5.0.0-alpha.49
  - @panneau/data@5.0.0-alpha.49

## 5.0.0-alpha.48

### Patch Changes

- Updated dependencies [291ac00]
- Updated dependencies [9298806]
- Updated dependencies [54fbe80]
- Updated dependencies [f9ff33d]
- Updated dependencies [2451268]
  - @panneau/intl@5.0.0-alpha.48
  - @panneau/protocol@5.0.0-alpha.48
  - @panneau/forms@5.0.0-alpha.48
  - @panneau/ui@5.0.0-alpha.48
  - @panneau/core@5.0.0-alpha.48
  - @panneau/data@5.0.0-alpha.48

## 5.0.0-alpha.47

### Patch Changes

- 06f3e83: Ask before losing unsaved changes when closing the parameters of an action or the media picker, with the dialog and the words of leaving a form page ("Leave without saving?", "Stay" keeps the values). Closing them unchanged doesn't ask. The parameters of an action are also guarded when the page is reloaded or left through the app's router.
- Updated dependencies [2aab034]
- Updated dependencies [79abfd4]
- Updated dependencies [ff56beb]
- Updated dependencies [35b9955]
- Updated dependencies [a55f51b]
- Updated dependencies [ecf96f3]
- Updated dependencies [09cca06]
- Updated dependencies [1c63342]
- Updated dependencies [9e90547]
- Updated dependencies [060c1e9]
- Updated dependencies [b754dda]
- Updated dependencies [3eb376c]
- Updated dependencies [7e99405]
- Updated dependencies [8ad5274]
- Updated dependencies [55eced0]
- Updated dependencies [f8c5d4f]
- Updated dependencies [d256517]
- Updated dependencies [4686a26]
- Updated dependencies [1350d30]
- Updated dependencies [9a26df5]
  - @panneau/forms@5.0.0-alpha.47
  - @panneau/intl@5.0.0-alpha.47
  - @panneau/ui@5.0.0-alpha.47
  - @panneau/protocol@5.0.0-alpha.47
  - @panneau/core@5.0.0-alpha.47
  - @panneau/data@5.0.0-alpha.47

## 5.0.0-alpha.46

### Patch Changes

- Updated dependencies [f4f816c]
- Updated dependencies [b146a56]
  - @panneau/ui@5.0.0-alpha.46
  - @panneau/forms@5.0.0-alpha.46
  - @panneau/core@5.0.0-alpha.46
  - @panneau/data@5.0.0-alpha.46
  - @panneau/intl@5.0.0-alpha.46
  - @panneau/protocol@5.0.0-alpha.46

## 5.0.0-alpha.45

### Minor Changes

- db712f6: One way to resolve plugin entries (decision 0097).
  
  **Breaking: the ids of the built-in plugins.** `panneau-fields`, `panneau-lists`, `panneau-media` and `panneau-editor` are now `panneau.fields`, `panneau.lists`, `panneau.media` and `panneau.editor`, without aliases. A plugin id is `{vendor}.{name}`. Nothing reads an id but the check that ids are unique, so this only breaks a project that relies on those strings.
  
  **Breaking for types: the props of the definition are unchecked.** The components and panels of form layouts, and pages, get the `props` of the definition as `WithDefinitionProps<…>`. A component that required one of them (`({ label }: { label: string })`) no longer type-checks: declare them optional, beside the props of its kind (`LayoutComponentProps & { label?: string }`).
  
  `@panneau/core`: `PluginKinds` types the entries of each kind, and packages add theirs by declaration merging. `PanneauPlugin` and `PluginRegistry` derive from it, and `definePlugin()` keeps the type of the plugin. `resolveEntry()`, `getEntries()`, `useEntry()` and `useEntries()` read every kind in one order: built-ins, plugins, then the overrides of the component that renders them, with a warning in development when nothing gives an entry (`warnMissingEntry()`). `PageProps` (the id of a page, the definition, the base path and the params) joins `WidgetProps`, which gets the `currency` and the `period` of built-in widgets. `PluginComponent` and `PluginComponentKind` are deprecated.
  
  `@panneau/forms` declares `fields`, `components` and `panels`; `@panneau/lists` `fields`, `displays`, `listLayouts` and the new `filters`, the filter controls of plugins by filter type; `@panneau/actions` `actions`. `@panneau/app`: a plugin can replace a built-in widget type (`stat`), whose data is still checked against the protocol, and the built-in `dashboard` page. `docs/extending.md` describes every kind.

### Patch Changes

- f8ae53c: The deprecated APIs are removed before the first beta, so that 5.0.0 ships without them. To migrate a project that started on an alpha:
  
  - **Buttons:** `variant="primary"`, `secondary`, `ghost` and `danger` of `Button`, `LinkButton` and `IconButton` are gone, with the `ButtonVariant` type. Run `npx @panneau/codemods@alpha button-variants resources/js` (`--dry` first): it gives each button the `tone` and the `appearance` the alias stood for (`primary` is `tone="accent"`, `ghost` is `appearance="ghost"`, `danger` is `tone="danger"`, `secondary` is the default), and reports what it can't read, such as a `variant` in an object of props. `variant` now only names a variant of the theme.
  - **Tones:** `AlertTone`, `BadgeTone` and `ToastTone` of `@panneau/ui` are gone: use `Tone`.
  - **Messages:** `@panneau/fields/locales`, `@panneau/forms/locales` and `@panneau/ui/locales` are gone: use `en`, `fr` or `withPanneauMessages()` of `@panneau/intl`, which hold the messages of every package.
  - **Pages:** `LinkButton` of `@panneau/app` is gone: use `LinkButton` of `@panneau/ui`, with `tone="accent"` and an icon component (`icon={Plus}`). `back` of `PageHeader` is gone: use `parents={[back]}`.
  
  `@panneau/codemods` has the `button-variants` codemod (`panneau-codemods button-variants <paths>`, or `runCodemods({ codemod: 'button-variants' })`). Inside the packages, every button takes a `tone` and an `appearance`, and a lint rule forbids the aliases.
- Updated dependencies [0bbbeea]
- Updated dependencies [62d73ad]
- Updated dependencies [b4d79ec]
- Updated dependencies [ecfec65]
- Updated dependencies [1e60706]
- Updated dependencies [e0865af]
- Updated dependencies [9dc08d7]
- Updated dependencies [3117891]
- Updated dependencies [db712f6]
- Updated dependencies [5fcdf58]
- Updated dependencies [9e17345]
- Updated dependencies [f8ae53c]
- Updated dependencies [44ba63b]
- Updated dependencies [0f82abf]
  - @panneau/protocol@5.0.0-alpha.45
  - @panneau/data@5.0.0-alpha.45
  - @panneau/ui@5.0.0-alpha.45
  - @panneau/core@5.0.0-alpha.45
  - @panneau/forms@5.0.0-alpha.45
  - @panneau/intl@5.0.0-alpha.45

## 5.0.0-alpha.44

### Patch Changes

- Updated dependencies [333cb75]
- Updated dependencies [07c2ed8]
  - @panneau/ui@5.0.0-alpha.44
  - @panneau/intl@5.0.0-alpha.44
  - @panneau/protocol@5.0.0-alpha.44
  - @panneau/data@5.0.0-alpha.44
  - @panneau/forms@5.0.0-alpha.44
  - @panneau/core@5.0.0-alpha.44

## 5.0.0-alpha.43

### Patch Changes

- Updated dependencies [2136caf]
  - @panneau/protocol@5.0.0-alpha.43
  - @panneau/core@5.0.0-alpha.43
  - @panneau/data@5.0.0-alpha.43
  - @panneau/forms@5.0.0-alpha.43
  - @panneau/ui@5.0.0-alpha.43
  - @panneau/intl@5.0.0-alpha.43

## 5.0.0-alpha.42

### Patch Changes

- Updated dependencies [019247e]
- Updated dependencies [66a1a2a]
  - @panneau/ui@5.0.0-alpha.42
  - @panneau/intl@5.0.0-alpha.42
  - @panneau/forms@5.0.0-alpha.42
  - @panneau/core@5.0.0-alpha.42
  - @panneau/data@5.0.0-alpha.42
  - @panneau/protocol@5.0.0-alpha.42

## 5.0.0-alpha.41

### Patch Changes

- @panneau/core@5.0.0-alpha.41
  - @panneau/data@5.0.0-alpha.41
  - @panneau/forms@5.0.0-alpha.41
  - @panneau/intl@5.0.0-alpha.41
  - @panneau/protocol@5.0.0-alpha.41
  - @panneau/ui@5.0.0-alpha.41

## 5.0.0-alpha.40

### Patch Changes

- Updated dependencies [0511341]
  - @panneau/protocol@5.0.0-alpha.40
  - @panneau/ui@5.0.0-alpha.40
  - @panneau/data@5.0.0-alpha.40
  - @panneau/intl@5.0.0-alpha.40
  - @panneau/core@5.0.0-alpha.40
  - @panneau/forms@5.0.0-alpha.40

## 5.0.0-alpha.39

### Patch Changes

- @panneau/core@5.0.0-alpha.39
  - @panneau/data@5.0.0-alpha.39
  - @panneau/forms@5.0.0-alpha.39
  - @panneau/intl@5.0.0-alpha.39
  - @panneau/protocol@5.0.0-alpha.39
  - @panneau/ui@5.0.0-alpha.39

## 5.0.0-alpha.38

### Patch Changes

- Updated dependencies [6c3dd8d]
  - @panneau/protocol@5.0.0-alpha.38
  - @panneau/core@5.0.0-alpha.38
  - @panneau/data@5.0.0-alpha.38
  - @panneau/forms@5.0.0-alpha.38
  - @panneau/ui@5.0.0-alpha.38
  - @panneau/intl@5.0.0-alpha.38

## 5.0.0-alpha.37

### Patch Changes

- Updated dependencies [0d49d7d]
- Updated dependencies [757b4fb]
- Updated dependencies [ddb93fe]
- Updated dependencies [94074cc]
- Updated dependencies [7d7408d]
- Updated dependencies [a339007]
  - @panneau/protocol@5.0.0-alpha.37
  - @panneau/data@5.0.0-alpha.37
  - @panneau/intl@5.0.0-alpha.37
  - @panneau/ui@5.0.0-alpha.37
  - @panneau/core@5.0.0-alpha.37
  - @panneau/forms@5.0.0-alpha.37

## 5.0.0-alpha.36

### Patch Changes

- Updated dependencies [c2b7df7]
- Updated dependencies [6441b21]
  - @panneau/protocol@5.0.0-alpha.36
  - @panneau/intl@5.0.0-alpha.36
  - @panneau/core@5.0.0-alpha.36
  - @panneau/data@5.0.0-alpha.36
  - @panneau/forms@5.0.0-alpha.36
  - @panneau/ui@5.0.0-alpha.36

## 5.0.0-alpha.35

### Patch Changes

- 1ecdaa8: Add the motion tokens `--panneau-duration-slow`, `--panneau-ease-out` and `--panneau-ease-in`, used by every component in place of easings written by hand. An item that leaves a list (deleted, or out of its filters) now fades out at its place before it goes, in the table, the cards and the gallery (`isLeaving` in the props of a layout).
- Updated dependencies [60b8651]
- Updated dependencies [1ecdaa8]
  - @panneau/forms@5.0.0-alpha.35
  - @panneau/ui@5.0.0-alpha.35
  - @panneau/core@5.0.0-alpha.35
  - @panneau/data@5.0.0-alpha.35
  - @panneau/intl@5.0.0-alpha.35
  - @panneau/protocol@5.0.0-alpha.35

## 5.0.0-alpha.34

### Patch Changes

- @panneau/core@5.0.0-alpha.34
  - @panneau/data@5.0.0-alpha.34
  - @panneau/forms@5.0.0-alpha.34
  - @panneau/intl@5.0.0-alpha.34
  - @panneau/protocol@5.0.0-alpha.34
  - @panneau/ui@5.0.0-alpha.34

## 5.0.0-alpha.33

### Patch Changes

- Updated dependencies [16fd93b]
  - @panneau/protocol@5.0.0-alpha.33
  - @panneau/core@5.0.0-alpha.33
  - @panneau/data@5.0.0-alpha.33
  - @panneau/forms@5.0.0-alpha.33
  - @panneau/ui@5.0.0-alpha.33
  - @panneau/intl@5.0.0-alpha.33

## 5.0.0-alpha.32

### Patch Changes

- Updated dependencies [5de54d2]
  - @panneau/protocol@5.0.0-alpha.32
  - @panneau/core@5.0.0-alpha.32
  - @panneau/data@5.0.0-alpha.32
  - @panneau/forms@5.0.0-alpha.32
  - @panneau/ui@5.0.0-alpha.32
  - @panneau/intl@5.0.0-alpha.32

## 5.0.0-alpha.31

### Patch Changes

- Updated dependencies [3044946]
  - @panneau/ui@5.0.0-alpha.31
  - @panneau/forms@5.0.0-alpha.31
  - @panneau/core@5.0.0-alpha.31
  - @panneau/data@5.0.0-alpha.31
  - @panneau/intl@5.0.0-alpha.31
  - @panneau/protocol@5.0.0-alpha.31

## 5.0.0-alpha.30

### Patch Changes

- Updated dependencies [8d18be8]
  - @panneau/ui@5.0.0-alpha.30
  - @panneau/forms@5.0.0-alpha.30
  - @panneau/core@5.0.0-alpha.30
  - @panneau/data@5.0.0-alpha.30
  - @panneau/intl@5.0.0-alpha.30
  - @panneau/protocol@5.0.0-alpha.30

## 5.0.0-alpha.29

### Patch Changes

- Updated dependencies [b9c9189]
- Updated dependencies [d417492]
- Updated dependencies [51599d6]
- Updated dependencies [44a0ede]
- Updated dependencies [ef36326]
- Updated dependencies [179efeb]
- Updated dependencies [d6800eb]
- Updated dependencies [e3465c2]
  - @panneau/ui@5.0.0-alpha.29
  - @panneau/intl@5.0.0-alpha.29
  - @panneau/forms@5.0.0-alpha.29
  - @panneau/protocol@5.0.0-alpha.29
  - @panneau/core@5.0.0-alpha.29
  - @panneau/data@5.0.0-alpha.29

## 5.0.0-alpha.28

### Patch Changes

- Updated dependencies [041732f]
  - @panneau/protocol@5.0.0-alpha.28
  - @panneau/core@5.0.0-alpha.28
  - @panneau/data@5.0.0-alpha.28
  - @panneau/forms@5.0.0-alpha.28
  - @panneau/ui@5.0.0-alpha.28
  - @panneau/intl@5.0.0-alpha.28

## 5.0.0-alpha.27

### Patch Changes

- Updated dependencies [cac1376]
  - @panneau/protocol@5.0.0-alpha.27
  - @panneau/forms@5.0.0-alpha.27
  - @panneau/core@5.0.0-alpha.27
  - @panneau/data@5.0.0-alpha.27
  - @panneau/ui@5.0.0-alpha.27
  - @panneau/intl@5.0.0-alpha.27

## 5.0.0-alpha.26

### Patch Changes

- e322361: "Show" in the toast of a run opens the list of the items it changed (decision 0069). Every list has a filter on the ids of its items, `filter[ids][]=12`, at most 100 (`IDS_FILTER`, `IDS_FILTER_LIMIT`), which the mock and local lists apply. Lists show it as a chip, "2 items", that removes it. A list's definition can no longer declare a filter with the id `ids`. The conformance kit checks that a backend reads it (`list.filter-ids`). `ActionRunnerProvider` takes `onShowItems(resource, ids)`, which the app gives, and offers "Show" for the items of a selection by ids that the run changed, when the toast has no "Undo", "Details" or "Download".
- Updated dependencies [8461e06]
- Updated dependencies [e322361]
- Updated dependencies [d44397d]
  - @panneau/intl@5.0.0-alpha.26
  - @panneau/protocol@5.0.0-alpha.26
  - @panneau/ui@5.0.0-alpha.26
  - @panneau/forms@5.0.0-alpha.26
  - @panneau/core@5.0.0-alpha.26
  - @panneau/data@5.0.0-alpha.26

## 5.0.0-alpha.25

### Patch Changes

- Updated dependencies [f316d86]
- Updated dependencies [f316d86]
- Updated dependencies [f316d86]
- Updated dependencies [f316d86]
- Updated dependencies [f316d86]
- Updated dependencies [f316d86]
  - @panneau/intl@5.0.0-alpha.25
  - @panneau/protocol@5.0.0-alpha.25
  - @panneau/ui@5.0.0-alpha.25
  - @panneau/forms@5.0.0-alpha.25
  - @panneau/core@5.0.0-alpha.25
  - @panneau/data@5.0.0-alpha.25

## 5.0.0-alpha.24

### Patch Changes

- @panneau/core@5.0.0-alpha.24
  - @panneau/data@5.0.0-alpha.24
  - @panneau/forms@5.0.0-alpha.24
  - @panneau/intl@5.0.0-alpha.24
  - @panneau/protocol@5.0.0-alpha.24
  - @panneau/ui@5.0.0-alpha.24

## 5.0.0-alpha.23

### Patch Changes

- Updated dependencies [c310e38]
  - @panneau/intl@5.0.0-alpha.23
  - @panneau/forms@5.0.0-alpha.23
  - @panneau/ui@5.0.0-alpha.23
  - @panneau/core@5.0.0-alpha.23
  - @panneau/data@5.0.0-alpha.23
  - @panneau/protocol@5.0.0-alpha.23

## 5.0.0-alpha.22

### Patch Changes

- Updated dependencies [d8a77d0]
- Updated dependencies [d8a77d0]
  - @panneau/ui@5.0.0-alpha.22
  - @panneau/intl@5.0.0-alpha.22
  - @panneau/protocol@5.0.0-alpha.22
  - @panneau/forms@5.0.0-alpha.22
  - @panneau/core@5.0.0-alpha.22
  - @panneau/data@5.0.0-alpha.22

## 5.0.0-alpha.21

### Patch Changes

- Updated dependencies [2a87620]
  - @panneau/ui@5.0.0-alpha.21
  - @panneau/forms@5.0.0-alpha.21
  - @panneau/core@5.0.0-alpha.21
  - @panneau/data@5.0.0-alpha.21
  - @panneau/intl@5.0.0-alpha.21
  - @panneau/protocol@5.0.0-alpha.21

## 5.0.0-alpha.20

### Patch Changes

- @panneau/core@5.0.0-alpha.20
  - @panneau/data@5.0.0-alpha.20
  - @panneau/forms@5.0.0-alpha.20
  - @panneau/intl@5.0.0-alpha.20
  - @panneau/protocol@5.0.0-alpha.20
  - @panneau/ui@5.0.0-alpha.20

## 5.0.0-alpha.19

### Minor Changes

- f07ce4c: Items in use (#240): a backend that can't delete an item because something else uses it (a media that a model uses) skips it with the reason `in_use`, instead of failing the whole run.
  
  - `@panneau/protocol`: `in_use` in the reasons of skipped items, in the JSON Schema, the OpenAPI spec and `docs/protocol.md`, where a `DELETE` of an item in use answers a `409` problem. The mock backend takes an `inUse` option: its `delete` skips those items with `in_use`, alone too, and leaves them out of its `undo`.
  - `@panneau/intl`: `reasonInUse`, `inUseItem` and `inUseCount`, in English and French.
  - `@panneau/actions`: the toast of a result says which item is in use, by its title when it is the only one (“essai.png” is in use elsewhere: remove it from where it is used, then try again.), or how many, with what was done. With nothing done, it has no "Undo", nor details that would repeat it. `describeResult()` takes the title of the item as a fifth argument.

### Patch Changes

- Updated dependencies [b547a0a]
- Updated dependencies [f07ce4c]
  - @panneau/protocol@5.0.0-alpha.19
  - @panneau/core@5.0.0-alpha.19
  - @panneau/forms@5.0.0-alpha.19
  - @panneau/intl@5.0.0-alpha.19
  - @panneau/data@5.0.0-alpha.19
  - @panneau/ui@5.0.0-alpha.19

## 5.0.0-alpha.18

### Minor Changes

- 11bcf36: Toasts (decision 0062):
  
  - `@panneau/ui`: toasts show at the bottom, centered, above what sticks to the bottom of the page (`useToastOffset(ref)`), and take the whole width on a phone. `PanneauRoot` takes a `toastPlacement` (`bottom`, `bottom-end`, `top-end`). `show()` takes a `key`: a toast with the key of one already shown replaces it. At most three show at once, the older ones folded behind the newest until the region is hovered or focused. Timeouts follow what a toast holds (`getToastTimeout()`): about 5 seconds, longer for a longer text, about 10 seconds with an action (instead of never), none for an error. A success keeps the neutral look; only warnings and errors color the edge. They appear from below, without motion when the system asks for less.
  - `@panneau/forms`: a form says "Saved" in its footer, next to its button, until its values change, instead of in a toast, and a failed save says so there too, without a toast. `saved` keeps "Saved" when the form starts over from the item it just saved. `showSavedToast` only applies to a form without a footer. The footer raises the toasts above it.
  - `@panneau/actions`: toasts name what an action was done to (the item by its title, or the count of items), one per action and target. No toast when a queued run starts: the runs button shows it, and the toast comes when it ends (not at all when the open list of runs shows it and the result says nothing more).
  - `@panneau/app`: creating an item says what was created in a toast, since the page changes; saving it again says "Saved" in the footer of its form.
- d46a16d: "Undo" instead of a confirmation (decision 0063):
  
  - `@panneau/protocol`: an action declares `undoable: true`, and its result carries `undo`: `{ action, items, params }`, an action of the same resource that undoes the run, the items it changed, and its parameters. `UNDO_LIMIT` (100): above it, the client confirms, and the result has no `undo`. The built-in `restore` undoes the `delete` of a resource with a trash. In the JSON Schema, the OpenAPI spec and `docs/protocol.md`. The mock backend keeps a trash for a resource whose `delete` is undoable, answers its `undo`, and runs `restore`; the conformance kit runs the undo of a result and checks that the item is back (`action.undo`).
  - `@panneau/core`: `asksConfirmation(action, count)`: an undoable action asks first only above the limit, or when it is queued, unless it sets `confirm`. A declared `delete` that is undoable doesn't take the built-in confirmation.
  - `@panneau/actions`: the toast of a result with an `undo` has "Undo", which runs it, refreshes, and says it was undone.
  - `@panneau/lists`: undoable actions run without a confirmation up to the limit; a value changed in place says so in a toast whose "Undo" saves the previous value the same way.
  - `@panneau/app`: the item header runs undoable actions without a confirmation.

### Patch Changes

- Updated dependencies [b200640]
- Updated dependencies [93223bd]
- Updated dependencies [19d0892]
- Updated dependencies [11bcf36]
- Updated dependencies [aae4bf7]
- Updated dependencies [d46a16d]
  - @panneau/protocol@5.0.0-alpha.18
  - @panneau/ui@5.0.0-alpha.18
  - @panneau/data@5.0.0-alpha.18
  - @panneau/core@5.0.0-alpha.18
  - @panneau/intl@5.0.0-alpha.18
  - @panneau/forms@5.0.0-alpha.18

## 5.0.0-alpha.17

### Patch Changes

- @panneau/forms@5.0.0-alpha.17
  - @panneau/core@5.0.0-alpha.17
  - @panneau/data@5.0.0-alpha.17
  - @panneau/intl@5.0.0-alpha.17
  - @panneau/protocol@5.0.0-alpha.17
  - @panneau/ui@5.0.0-alpha.17

## 5.0.0-alpha.16

### Patch Changes

- Updated dependencies [f41f26f]
- Updated dependencies [9278b2c]
- Updated dependencies [8281dc0]
- Updated dependencies [cd47332]
- Updated dependencies [3522797]
- Updated dependencies [f41f26f]
  - @panneau/protocol@5.0.0-alpha.16
  - @panneau/forms@5.0.0-alpha.16
  - @panneau/intl@5.0.0-alpha.16
  - @panneau/core@5.0.0-alpha.16
  - @panneau/ui@5.0.0-alpha.16
  - @panneau/data@5.0.0-alpha.16

## 5.0.0-alpha.15

### Patch Changes

- Updated dependencies [658b3d3]
- Updated dependencies [97456b6]
- Updated dependencies [d85d11a]
- Updated dependencies [b05ef33]
- Updated dependencies [acdc6e2]
  - @panneau/protocol@5.0.0-alpha.15
  - @panneau/data@5.0.0-alpha.15
  - @panneau/intl@5.0.0-alpha.15
  - @panneau/core@5.0.0-alpha.15
  - @panneau/forms@5.0.0-alpha.15
  - @panneau/ui@5.0.0-alpha.15

## 5.0.0-alpha.14

### Patch Changes

- Updated dependencies [4f141f9]
- Updated dependencies [4f141f9]
  - @panneau/ui@5.0.0-alpha.14
  - @panneau/forms@5.0.0-alpha.14
  - @panneau/core@5.0.0-alpha.14
  - @panneau/data@5.0.0-alpha.14
  - @panneau/intl@5.0.0-alpha.14
  - @panneau/protocol@5.0.0-alpha.14

## 5.0.0-alpha.13

### Patch Changes

- Updated dependencies [f3036ed]
- Updated dependencies [b07c7ab]
- Updated dependencies [7a5a38e]
- Updated dependencies [1e19478]
- Updated dependencies [24c4fa6]
- Updated dependencies [47b7556]
- Updated dependencies [5002faa]
- Updated dependencies [bdd0a17]
  - @panneau/protocol@5.0.0-alpha.13
  - @panneau/core@5.0.0-alpha.13
  - @panneau/intl@5.0.0-alpha.13
  - @panneau/ui@5.0.0-alpha.13
  - @panneau/data@5.0.0-alpha.13
  - @panneau/forms@5.0.0-alpha.13

## 5.0.0-alpha.12

### Patch Changes

- Updated dependencies [0a8447e]
  - @panneau/ui@5.0.0-alpha.12
  - @panneau/intl@5.0.0-alpha.12
  - @panneau/forms@5.0.0-alpha.12
  - @panneau/core@5.0.0-alpha.12
  - @panneau/data@5.0.0-alpha.12
  - @panneau/protocol@5.0.0-alpha.12

## 5.0.0-alpha.11

### Patch Changes

- Updated dependencies [84bab2b]
  - @panneau/ui@5.0.0-alpha.11
  - @panneau/forms@5.0.0-alpha.11
  - @panneau/core@5.0.0-alpha.11
  - @panneau/data@5.0.0-alpha.11
  - @panneau/intl@5.0.0-alpha.11
  - @panneau/protocol@5.0.0-alpha.11

## 5.0.0-alpha.10

### Patch Changes

- 68f5322: Lists have the `show`, `edit` and `delete` buttons of v4 again, and `duplicate`: every resource has these four item actions without declaring them, shown on the items whose abilities allow them. A resource can also open its items in their form instead of the panel (decision 0040).
  
  - `@panneau/protocol`:
      - The built-in item actions `show`, `edit`, `duplicate` and `delete` need their ability on an item: `view`, `update`, `duplicate`, `delete`. A missing or false ability hides them. A resource picks some of them, in its order, with `itemActions` (`["edit", "delete"]`, `[]` for none). A declared action with one of these ids replaces the built-in one, takes its `placement`, `confirm`, `destructive` and `dryRun` when it doesn't set them, and its `label` is optional. The id set to `false` hides the action too (`"edit": false`). An item without abilities shows none of the four.
      - The ids `show` and `edit` are reserved for `link` actions; every other action needs a `label`. The generated JSON Schema and OpenAPI document check both with `if`/`then`, and also that a `link` has a `url` or a `route` and a `client` action a `component`, as the Zod schemas do.
      - `POST /resources/{resource}/{id}/duplicate` copies an item, and answers `201` with the copy, or a `409` problem when the copy conflicts with another item (a unique value).
      - A resource takes `open`: `panel` (the default) or `edit`, where an item's title goes.
      - `BUILT_IN_ITEM_ACTIONS`, `ITEM_ACTION_ABILITIES`, `isBuiltInItemAction()`, `BUILT_IN_LINK_ACTIONS` and `isBuiltInLink()` are in the runtime entry point.
      - The mock backend allows the four on its items, duplicates items, and answers dry runs of the built-in `delete`. It reads abilities as clients do: a missing ability doesn't allow an action, in dry runs, in `delete` (skipped items are reported, and the only item of an item action is a `403`) and in `duplicate` (`403`). Its example definition shows `itemActions` and `open`.
      - The conformance kit checks that the built-in `delete` answers a dry run without being declared (`action.delete`) and, with `writes`, the duplication of an item that allows it, with the `ETag` of the copy (`duplicate`).
  - `@panneau/core`: `getItemActions(resource, item, surface)` decides the actions of an item on each surface, `row`, `menu`, `panel` and `form`, each with its link or to run: the built-in item actions (from `itemActions`, replaced by declared ones with their ids), then the declared actions, by their placement and the item's abilities, without the one that leads to the surface (no `show` in the panel, no `edit` in the form). `form` is the header of the item, in its panel and its form, so an item shows the same actions in its row, its panel and its form. `selectItemActions()` does the same with actions already placed, and `fillActionUrl()` fills a URL template. `getResourceActions()` gives the actions of a resource with its built-in item actions (and without `show` when items open in their form): `show` and `edit` in rows and headers, `duplicate` and `delete` in the menu of rows and headers, `delete` on selections too, so lists are selectable. `isActionAllowedOn()` checks the abilities of the built-in item actions, also on an item without abilities, which shows none of them: a declared `show` or `edit` is now hidden on an item without `view: true` or `update: true`. `getOpenMode()` reads `open`.
  - `@panneau/intl`: `getActionLabel()` labels an action, and the built-in item actions in the locale: "View", "Edit", "Duplicate", "Delete" ("Voir", "Modifier", "Dupliquer", "Supprimer").
  - `@panneau/lists`: rows and their menu show the actions of `selectItemActions()`. `ListView` takes `getLinkHref`, which resolves the built-in links and the links with a `route`, and leaves out the built-in links it can't resolve. `isAllowedOn()` follows the abilities of the built-in item actions.
  - `@panneau/data`: `duplicate()` on the data adapter (optional), in the REST adapter, and `useDuplicateItem()`.
  - `@panneau/actions`: results and runs label actions with `getActionLabel()`.
  - `@panneau/app`: rows, their menu, the panel and the edit form show the actions of `getItemActions()`, and the panel and the form with the same component: "Edit", "Duplicate", "Delete" and the declared links in the panel, "View", "Duplicate", "Delete" and the declared links in the form. The panel now shows only the actions placed in `form`, as the form does; links with a `route` are links in rows too, and links outside the admin open in a new tab. `duplicate` asks first when a form has unsaved changes, then copies the item and opens the copy in its form; it is left out with an adapter that can't duplicate. Deleting from the panel closes it. The links of the panel's header have the class of the edit page's (`.panneau-pages-action-link`): `.panneau-item-panel-action` is gone. With `"open": "edit"`, titles open the form, and the show route redirects there with its hash, after the `viewAny` check of the list; an item that can't be updated still opens in the panel. While the item loads, the show route shows nothing rather than the list for an instant.
- Updated dependencies [810fc90]
- Updated dependencies [2fcd438]
- Updated dependencies [68f5322]
  - @panneau/protocol@5.0.0-alpha.10
  - @panneau/core@5.0.0-alpha.10
  - @panneau/forms@5.0.0-alpha.10
  - @panneau/intl@5.0.0-alpha.10
  - @panneau/data@5.0.0-alpha.10
  - @panneau/ui@5.0.0-alpha.10

## 5.0.0-alpha.9

### Patch Changes

- Updated dependencies [a49284e]
- Updated dependencies [30f227f]
- Updated dependencies [33a2779]
- Updated dependencies [2a6cf2a]
- Updated dependencies [ca1aa46]
  - @panneau/ui@5.0.0-alpha.9
  - @panneau/protocol@5.0.0-alpha.9
  - @panneau/core@5.0.0-alpha.9
  - @panneau/intl@5.0.0-alpha.9
  - @panneau/forms@5.0.0-alpha.9
  - @panneau/data@5.0.0-alpha.9

## 5.0.0-alpha.8

### Patch Changes

- 83c82d4: The declaration files work in TypeScript projects on `"module": "NodeNext"`. Their relative specifiers now name their file (`./schemas/index.js`, `./rest.js`), so the types that an entry point re-exports, such as `Definition` of `@panneau/protocol`, are no longer missing under Node's resolution, and the CSS Modules that some declarations imported are declared in place. Nothing changes for projects on the `Bundler` resolution.
- Updated dependencies [6e76c06]
- Updated dependencies [83c82d4]
- Updated dependencies [477d974]
  - @panneau/ui@5.0.0-alpha.8
  - @panneau/core@5.0.0-alpha.8
  - @panneau/data@5.0.0-alpha.8
  - @panneau/forms@5.0.0-alpha.8
  - @panneau/intl@5.0.0-alpha.8
  - @panneau/protocol@5.0.0-alpha.8

## 5.0.0-alpha.7

### Patch Changes

- 9c6c087: Built with Babel 7 again, on which React Compiler 1.0 memoizes the components and hooks that it skipped on Babel 8. The source of this package didn't change, but its build output did. (Added after the release, #133: the changeset of #132 left this package out.)
- Updated dependencies [9c6c087]
- Updated dependencies [060e0de]
- Updated dependencies [fb534de]
- Updated dependencies [fb534de]
  - @panneau/forms@5.0.0-alpha.7
  - @panneau/ui@5.0.0-alpha.7
  - @panneau/protocol@5.0.0-alpha.7
  - @panneau/intl@5.0.0-alpha.7
  - @panneau/core@5.0.0-alpha.7
  - @panneau/data@5.0.0-alpha.7

## 5.0.0-alpha.6

### Patch Changes

- Updated dependencies [75a6496]
- Updated dependencies [48676ff]
- Updated dependencies [75a6496]
- Updated dependencies [4e453d2]
- Updated dependencies [75a6496]
  - @panneau/protocol@5.0.0-alpha.6
  - @panneau/data@5.0.0-alpha.6
  - @panneau/intl@5.0.0-alpha.6
  - @panneau/core@5.0.0-alpha.6
  - @panneau/ui@5.0.0-alpha.6
  - @panneau/forms@5.0.0-alpha.6

## 5.0.0-alpha.5

### Patch Changes

- 282e968: The `Parameters` story of the action runner waits for the "This field is required." error to be visible, instead of checking it once while its dialog may still be entering. Tests only: no change for users.
- Updated dependencies [3830b4f]
- Updated dependencies [bdb1173]
- Updated dependencies [88a3d09]
- Updated dependencies [b86f35e]
- Updated dependencies [eadfc08]
- Updated dependencies [f2c79b5]
- Updated dependencies [81ec6b2]
- Updated dependencies [6d1f1d8]
- Updated dependencies [6d1f1d8]
- Updated dependencies [8372b27]
- Updated dependencies [199a687]
- Updated dependencies [fb33783]
- Updated dependencies [5779047]
- Updated dependencies [5b9aa44]
- Updated dependencies [5b2f3ce]
  - @panneau/core@5.0.0-alpha.5
  - @panneau/forms@5.0.0-alpha.5
  - @panneau/intl@5.0.0-alpha.5
  - @panneau/protocol@5.0.0-alpha.5
  - @panneau/data@5.0.0-alpha.5
  - @panneau/ui@5.0.0-alpha.5

## 5.0.0-alpha.4

### Patch Changes

- Updated dependencies [b9852a0]
- Updated dependencies [ecc77a6]
- Updated dependencies [db1f253]
- Updated dependencies [3974fb5]
- Updated dependencies [3974fb5]
- Updated dependencies [3974fb5]
  - @panneau/protocol@5.0.0-alpha.4
  - @panneau/data@5.0.0-alpha.4
  - @panneau/forms@5.0.0-alpha.4
  - @panneau/intl@5.0.0-alpha.4
  - @panneau/core@5.0.0-alpha.4
  - @panneau/ui@5.0.0-alpha.4

## 5.0.0-alpha.3

### Minor Changes

- 5a2ae0c: Dry runs of actions, so that a list can say how many items of a query selection ("Select all N items") an action will skip before the user confirms it. In the protocol, an action declares `dryRun`, and a request with `"dryRun": true` answers an action result without running anything; the mock backend answers them, and the conformance kit checks them (`action.dry-run`). `@panneau/actions` adds `useActionPreview()` and `previewAction()`, and `ListView` takes a `previewAction`: its confirmation shows that it is checking, then the backend's count, and runs at once when nothing is skipped and the action asks no confirmation.

### Patch Changes

- Updated dependencies [3af252d]
- Updated dependencies [5a2ae0c]
- Updated dependencies [3c68628]
- Updated dependencies [4ad084e]
- Updated dependencies [2b657fd]
  - @panneau/protocol@5.0.0-alpha.3
  - @panneau/intl@5.0.0-alpha.3
  - @panneau/data@5.0.0-alpha.3
  - @panneau/ui@5.0.0-alpha.3
  - @panneau/core@5.0.0-alpha.3
  - @panneau/forms@5.0.0-alpha.3

## 5.0.0-alpha.2

### Minor Changes

- 3befc22: Class names are now stable and readable, without a hash, so that projects can target them like Bootstrap's: `.panneau-card`, `.panneau-card-header`, `.panneau-button-sm` (decision 0024). Each package lists its classes in `api/<package>.classes.md`. They are public API.

### Patch Changes

- Updated dependencies [deb08a8]
- Updated dependencies [8c15647]
- Updated dependencies [5af1673]
- Updated dependencies [1a76a03]
- Updated dependencies [f86c757]
- Updated dependencies [3befc22]
- Updated dependencies [3b5c39f]
- Updated dependencies [7ee3af3]
- Updated dependencies [e4cb313]
- Updated dependencies [d5cd252]
- Updated dependencies [27a1e08]
  - @panneau/ui@5.0.0-alpha.2
  - @panneau/protocol@5.0.0-alpha.2
  - @panneau/forms@5.0.0-alpha.2
  - @panneau/core@5.0.0-alpha.2
  - @panneau/data@5.0.0-alpha.2
  - @panneau/intl@5.0.0-alpha.2

## 5.0.0-alpha.1

### Minor Changes

- 712dfcb: Add `@panneau/actions`: it runs the actions that lists and forms hand over. `ActionRunnerProvider` asks for the parameters of an action in a dialog (with the forms of `@panneau/forms`, client validation and the `422` errors of the action endpoint), runs it through an adapter (`runAction()`, `getActionRun()`, `cancelActionRun()` of a `DataAdapter`), shows its result (a toast with its message and counts, and the items that didn't succeed), calls `onResult` to refresh, opens downloads, follows redirects, and follows queued runs until they end. `useActionRunner(resource)` is the `onAction` of a list; `ActionRuns` lists the runs with their progress. `link` actions go through `onNavigate`, and `client` actions render the handler that a plugin registers. `@panneau/intl` has its messages, in English and French. In `@panneau/lists`, an `onAction` that gives `false` keeps the selection (the action didn't run), and resource actions show in the toolbar of a list that has no search, filters, sorting or layouts.

### Patch Changes

- Updated dependencies [dbab586]
- Updated dependencies [712dfcb]
- Updated dependencies [b1d02aa]
- Updated dependencies [de03e3d]
- Updated dependencies [3e4f251]
- Updated dependencies [8d1313a]
- Updated dependencies [dfb0b1f]
- Updated dependencies [632b700]
- Updated dependencies
- Updated dependencies [8d1313a]
- Updated dependencies [345e06c]
- Updated dependencies [632b700]
- Updated dependencies [83999da]
- Updated dependencies [2401025]
- Updated dependencies [2565d67]
- Updated dependencies [61da236]
- Updated dependencies [b3c9d6c]
- Updated dependencies [9c844ee]
- Updated dependencies [daf7c87]
- Updated dependencies [56a9917]
- Updated dependencies [10aaed0]
- Updated dependencies [aa02ea8]
  - @panneau/ui@5.0.0-alpha.1
  - @panneau/intl@5.0.0-alpha.1
  - @panneau/core@5.0.0-alpha.1
  - @panneau/data@5.0.0-alpha.1
  - @panneau/forms@5.0.0-alpha.1
  - @panneau/protocol@5.0.0-alpha.1
