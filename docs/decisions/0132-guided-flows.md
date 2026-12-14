# 0132: Guided flows: steps that each save, one after the other

- Status: accepted
- Date: 2026-12-14
- Builds on: [0017](0017-actions.md) (a step is declared and submitted as the parameters of an action are, and a fourth kind of action, `flow`, starts a flow)

## Context

Some tasks of an admin take several forms in a row, in several resources, and only make sense together. In the admin of a film festival, "New edition" is:

1. the year and the dates, which create an edition;
2. that year's selection, its title already filled ("Selection 2027"), which creates a selection linked to the edition;
3. the films of the selection, picked with a multiple relation field.

Today an editor does it from three lists: create the edition, go to the selections, create one and pick the edition in it, then come back to it to add the films. Nothing says what comes next, nothing fills the title from the year, and a new editor learns the order from a colleague.

The same need comes with one item that takes many questions: a project of an agency, described over several screens before it goes on its site, or the long record of a film, whose fields an editor fills in a set order, with a word of explanation at each step, rather than in the tabs of one form that shows everything at once. Every step saves into the same item of one resource.

Panneau 5 has nothing for it. The closest is a server action with parameters ([0017](0017-actions.md)): `fields` and a `layout`, drawn by the form engine in a dialog (`ParametersDialog`), validated, with `422` errors on the fields, `dryRun`, `confirm`, and a result. It is one form and one request, on one resource and a selection of its items. ("Stepper" in the docs only means the arrows of a number field, [0072](0072-touch-targets-follow-the-density.md).)

Products have built their own. One product's onboarding of new members has eight steps, full screen and outside the admin's shell: "Step 3 of 8 · …", Back, "Skip this step", "Finish later". Its server keeps one record per member with the status of each step (done or skipped); a step already done elsewhere in the product counts as done; the member resumes at the first step to do, days later. Each step writes to its own part of the product, through its own endpoints; some steps are not forms at all (a video, a connection to another platform that leaves and comes back, a wait for something generated). Nothing of it can be reused by another admin.

## Decision

### A flow is its own node of the definition, made of the parts of an action

- **`flows` at the root of the definition,** next to `resources` and `pages`: a flow belongs to no resource. Its steps may save items of several resources, one after the other, or one item of a single resource, over several steps. A flow has an `id`, a `label`, an `icon`, a `description`, its `steps`, `resumable` (`true` by default, below), and `abilities.start`.
- **Not a multi-step action.** An action is an operation on one resource, run once on an item, a selection or the resource, and answered by one result (counts, skipped items, undo, a queued run). None of that fits a flow, and what a flow needs (a run that lasts between requests, a current step, back, skip, resume) would weigh on every action. A flow reuses what an action's parameters are made of instead: each step has `fields` and a `layout`, drawn by the same form engine, with the same client validation and the same `422` errors on its fields. An action can still start a flow, where a resource offers its actions (a `flow` action, below).
- **A step** has an `id`, a `label` (in the progress, and as its title), an optional `description` (a line under the title), `fields` and `layout` (or a `component`, below), `optional`, and an optional `submitLabel` ("Create the edition"). The shape of every step is in the definition, so that `validateDefinition()` checks it and the progress shows every step from the start. Its values are not: they come from the run (below).

```json
{
    "flows": [
        {
            "id": "new-edition",
            "label": "New edition",
            "icon": "calendar-plus",
            "description": "Create the edition, its selection, and pick its films.",
            "abilities": { "start": true },
            "steps": [
                { "id": "edition", "label": "Year and dates", "fields": [], "layout": [] },
                { "id": "selection", "label": "Selection", "fields": [], "layout": [] },
                { "id": "films", "label": "Films", "optional": true, "fields": [], "layout": [] }
            ]
        }
    ]
}
```

### The server drives a run

- **A run is the server's record of one user going through a flow:** its `id`, its `flow`, its `status` (`open`, `finished`, `cancelled`), its current `step`, and for each step its `status` (`done`, `skipped`, or `null` while it is to do), the `reason` of a skipped step (`user`, or `forbidden` and `done` when the server skipped it), its `values` once the run reached it, and the `items` it saved (`{ resource, id, title }`); whether it is `discardable` (what it saved can be deleted); once finished, its `result` (a `message`, and `links`, each a `label` and a `to`, a path or a route reference); and its `expiresAt`. A summary of it (without its steps) is what lists of runs and the `flow` widget answer. It belongs to the user who started it: no one else reads it or submits it.
- **The endpoints,** all through the `DataAdapter`:
    - `POST /flows/{flow}/runs` starts a run: `201` with the run, and the values of its first step; `200` with the user's open run of a resumable flow, which the client offers to continue.
    - `GET /flows/{flow}/runs/{run}` answers the run, to draw it again after a reload or to resume it.
    - `POST /flows/{flow}/runs/{run}/steps/{step}` submits a step, `{ "values": { … } }`, or skips it, `{ "skip": true }`. It answers `200` with the run, which now names its next step and carries that step's values, or a `422` whose `errors` are keyed by the step's fields, as an action's are ([0118](0118-rule-failures-become-messages-in-fields.md)). A step after the current one, a run that isn't open, and the skip of a step that isn't `optional` are a `409`.
    - `DELETE /flows/{flow}/runs/{run}` cancels it, keeping what it saved, and `?discard=true` deletes that too, a `409` when the run isn't `discardable` (below).
    - `GET /flows/runs?status=open` answers the user's open runs, of every flow or of one (`flow=new-edition`), as `GET /actions/runs` answers their action runs, for the places that start a flow to offer "Continue": the palette asks once for all of them.
- **The ids pass from step to step on the server, never through the client.** A step that creates an item puts it in the run, under the step's id; a later step reads it there. The selection is linked to the edition of the run, not to an `edition_id` the client sends back: the client can't link the selection to an edition it may not change, and a step needs no hidden field.
- **The server gives each step its values** when the run reaches it, from what the run holds: the title "Selection 2027" is computed from the edition of the first step, the relation field of the third step starts with the films already in the selection. These are the starting values of the form, as an item's values are those of its edit form.
- **The server decides what comes next.** The answer to a submission names the next step: usually the one after it, but a step that has nothing to do (the edition already has a selection) is marked `skipped`, with the reason `done`, and passed over, as the onboarding above passes over a step done elsewhere. The client shows the steps the run says, and never computes the order itself.
- **Abilities:** `abilities.start` says whether the user can start the flow; the server sets it to `false` when a required step saves into a resource the user can't create in or update. A run leaves out the optional steps the user can't do (`skipped`, `reason: "forbidden"`). Each submission is authorized again, by the policies of the resources the step saves into, as their own endpoints are.

### Each step saves when it is submitted

- **A step is all or nothing:** its handler runs in a database transaction, so a step that fails saves nothing. A transaction can't last between requests, and a flow can last for days, so **there is no transaction over the flow.** The items a step saved are real items, in their lists, with their own status: an edition created by a flow left halfway is an edition. A flow whose items should not show before the end saves them unpublished, and publishes them in its last step.
- **A flow that must be all or nothing collects, then saves:** its first steps only keep their values in the run (no item is created), and its last step creates everything, in one transaction. Both are written the same way on the server; the client doesn't know the difference. No `dryRun` per step: a step validates its values when it is submitted, which is what a dry run of a form would answer.
- **Back** shows the previous step with the values the run holds for it, read again from its item when it saved one (someone may have changed it since). Submitting it again updates the item the step created rather than creating another. Later steps keep their status and their values; the server may set them to do again (`null`) in its answer when they depend on what changed. "Back" is never an undo.
- **Errors halfway:** a `422` shows on the fields of the step, with its values kept, as in a form. Any other error (a `500`, the network) shows in the step with "Try again"; the run is as it was before the submission, and its earlier steps keep what they saved.
- **Cancel** ends the run. When no step saved anything, it does so at once. Otherwise it asks first, and lists what was saved ("The edition 2027 was created."), with two choices: "Keep them", which has the focus ([0095](0095-focus-and-announcements-in-lists.md)), and "Delete them", only when every step that saved something can undo it. A step that created an item through its resource can (it deletes it, by the resource's `delete` and its policy); another step can when its handler declares how. A deleted item goes to the trash of a resource that has one.

### A flow over one item

- **Its steps save the same item:** they name it with the same key of the run (`film`), and each one shows some of the fields of its resource. Each step is validated by the rules of its own fields only.
- **The item is created at the step that has what its resource requires.** A resource's rules for a create apply to the whole item: a first step can't create a film whose required synopsis is asked at the third. So either:
    - the first step creates it with what it requires, and the later steps update it: the item is in its list from the first step, incomplete, and a resource that must not show it unfinished creates it unpublished ([0103](0103-the-status-of-an-item.md));
    - or the steps collect their values in the run, and the last one creates the item with all of them, in one transaction: nothing is in the list before the end, and the run holds the values meanwhile, so that it can still be resumed.
- **The end screen** links to the item's form, where it is edited as any other item.

### A run can be resumed

- **Leaving a flow keeps its run.** "Finish later", closing the tab, or going to another page: the run stays `open`, and every place that starts the flow says so: "Continue · Step 2 of 3", and "Start over", which cancels the open run as Cancel does. A user has at most one open run of a flow: starting it again offers to continue that one.
- **An open run expires** after a time the backend sets (`expiresAt` on the run; 30 days by default in `laravel-panneau`), and is then cancelled, keeping what it saved. A finished run is kept as long, so that its end screen can be opened again from a link.
- An admin task is usually done in one sitting, and resuming costs nothing more: the run is already on the server, since it holds the ids. A flow that should never be resumed sets `resumable: false`: leaving it cancels it, as Cancel does.

### Where a flow starts

Apart from the palette, which has every flow the user can start, a flow is started where it is declared to show, as pages are, and the flow doesn't list where it shows:

- **A dashboard widget:** `{ "type": "flow", "settings": { "flow": "new-edition" } }`, a card with the flow's icon, label, description and "Start", or "Continue · Step 2 of 3" and "Start over" when the user has an open run. Its data is the user's open run, from `GET /dashboard/widgets/{widget}` as every widget's ([0064](0064-dashboard-widgets.md)): `{ "run": FlowRunSummary | null }`. `flow` is a built-in widget type of `@panneau/protocol`, which the app draws.
- **A menu entry:** `{ "type": "flow", "flow": "new-edition" }`, in any menu of the shell, next to `page` and `resource`.
- **The "Go to…" palette,** which is the global search ([0029](0029-go-to-palette.md)): a group of its own, "Flows", after the create group, with every flow the user can start, under its label, or "Continue: New edition · Step 2 of 3" when the user has an open run. It is in addition to the create entries of the resources, which keep opening their create pages, even for a resource whose list offers a flow (`createFlows`, below): a flow is a task, which may save into several resources, and belongs to none of them. Its label names the task ("New edition", "New film, step by step"), and its group sets it apart from the create entry of a resource with a similar name.
- **The create button of a list, in addition to its create page:** `"createFlows": ["new-film"]` on a resource names the flows its list offers there, usually flows over one item of that resource. The button keeps its label and still opens the create page ("New film"); a menu next to it, a split button ([0092](0092-empty-states-avatars-tiles-and-other-primitives.md)), holds the flows under their labels ("New film, step by step"), with "Continue · Step 2 of 3" for an open run. In a resource with types, the menu of types has the flows after them, below a separator. The list is the resource's: the flow still belongs to no resource, and the same flow may be named by several lists.
- **The header of a list, as an action:** a flow can be the alternative to an action of a resource that one form isn't enough for, such as "Import a catalog" on the list of films (a file, its columns, a review, the import) or "Close the edition" on the list of editions. It is then declared as an action of the resource, of a fourth kind, `flow`, next to `server`, `link` and `client` ([0017](0017-actions.md)): `{ "id": "import-catalog", "kind": "flow", "flow": "import-catalog", "scope": ["resource"], "placement": ["toolbar"] }`. It has what every action has (label, icon, tone, placement, the inline buttons and the menu of [0114](0114-inline-actions-first-a-menu-as-fallback.md)), and pressing it starts the flow, or offers to continue the user's open run, instead of calling the action endpoint. Its `abilities.run` is the flow's `abilities.start`. Only the `resource` scope, for now: a flow on an item or a selection would need them in its run (see "Not decided here"). "Done" comes back to the list, which loads again.
- **A link:** each flow has a route, `{basePath}/flows/{flow}` (start, or continue the open run), and each run one, `{basePath}/flows/{flow}/{run}/{step}`, so that a `link` action, a redirect or a list item's `url` can lead to it, and the browser's Back and a reload work.

### A page, with its progress

- **A page of the app, not a dialog.** A step is often the form of a resource, and the third step above is a picker of many films: as for related items ([0110](0110-related-items-are-created-and-edited-in-a-panel.md)), a form needs the room of a page. The page keeps the shell, so the user can go elsewhere and come back. Its title is the flow's label.
- **The progress, above the step:** the label of every step in order, the current one marked (`aria-current="step"`), done ones checked and links back to them, skipped ones marked as such. Below 40rem of the page, one line instead: "Step 2 of 3 · Selection", and a bar. It is a primitive of `@panneau/ui`, `Steps`, which products can draw outside the app. The page announces the step it shows, and moves the focus to its title.
- **Under the step:** Back (not on the first step), "Skip" on an `optional` step, and Continue, or the `submitLabel` of the step, which is "Finish" on the last one. Above it, at the end of the header: "Finish later" and Cancel. ⌘ S and ⌘ Enter submit the step, as they save a form.
- **The end screen** says the flow is done, with the items the run saved as cards linked to their forms ([0067](0067-relation-cards.md)), the run's `message`, and its links (`result.links`: "Open the selection"). "Done" goes back where the flow was started: the home, the page the palette was opened on, or the list. A list started from its create button shows the item of its resource that the flow created, highlighted, as after a create ([0066](0066-a-create-goes-back-to-the-list.md)); one started from an action loads again.

### Optional steps

- **Only a step marked `optional`** shows "Skip". A required step can't be skipped by the user; the server can still pass over it (above).
- **A step the user skipped** is `skipped` in the run, and in the progress, from which the user can go back to it and do it before the end. A run finishes once no required step is to do; the end screen lists the steps that were skipped.

### In `laravel-panneau`

The API follows that of resources and actions. A flow is a class, registered with `Panneau::flows()`; its steps are objects. Most steps save an item through its resource, and need no code of their own:

```php
Panneau::flows([NewEdition::class]);

class NewEdition extends Flow
{
    public function label(): string
    {
        return __('New edition');
    }

    public function icon(): ?string
    {
        return 'calendar-plus';
    }

    public function steps(): array
    {
        return [
            // Creates an edition through the resource: its fields, its rules, its policy, its
            // `creating()` and `created()`. The item goes into the run, under `edition`.
            ResourceStep::create('edition', Editions::class)
                ->label(__('Year and dates'))
                ->fields(['year', 'starts_at', 'ends_at']),

            ResourceStep::create('selection', Selections::class)
                ->label(__('Selection'))
                ->fields(['title', 'description'])
                ->values(fn (FlowRun $run) => [
                    'title' => __('Selection :year', ['year' => $run->item('edition')->year]),
                ])
                // Values the user doesn't see, set on the server from the run.
                ->with(fn (FlowRun $run) => ['edition_id' => $run->item('edition')->id]),

            // Updates the item of an earlier step (`item` defaults to the id of the step).
            ResourceStep::update('films', Selections::class, item: 'selection')
                ->label(__('Films'))
                ->fields(['films'])
                ->optional(),
        ];
    }

    public function finished(FlowRun $run, FlowResult $result): FlowResult
    {
        return $result->link(__('Open the selection'), $run->item('selection'));
    }
}
```

- **`ResourceStep::create()` and `ResourceStep::update()`** take their fields from the resource, by name, with the resource's own rules, and save through its repository and its hooks, authorized by its policy. A step submitted again after Back updates the item it created. They can undo what they did on Cancel.
- **`ResourceStep::collect()`** validates its fields with the rules of the resource and keeps their values in the run, under its item, without saving; the `create()` of the same item saves them all with its own. A flow over one item is then:

    ```php
    ResourceStep::collect('identity', Films::class, item: 'film')
        ->fields(['title', 'original_title', 'year']),
    ResourceStep::collect('credits', Films::class, item: 'film')
        ->fields(['directors', 'countries', 'duration']),
    ResourceStep::create('texts', Films::class, item: 'film')
        ->fields(['synopsis', 'notes']),
    ```

- **A step of its own** extends `FlowStep`, with `fields()`, `layout()`, `values(FlowRun $run)`, and `handle(FlowValues $values, FlowRun $run): void`, which saves what it wants and puts it in the run (`$run->put('jury', $items)`), or only keeps its values there (`$run->remember($values)`) for a later step to save. It may declare `discard(FlowRun $run)`, which Cancel calls to delete what it saved; without it, Cancel keeps them.
- **Next steps:** `Flow::next(FlowRun $run, string $step): ?string` decides the step after a submitted one, the next to do by default; `FlowStep::skip(FlowRun $run): bool` passes over a step that has nothing to do.
- **Runs** are in a table of their own, `panneau_flow_runs`, as action runs are in theirs ([0017](0017-actions.md)), with the user, the step statuses, the values and the ids of the items (not the items). A scheduled command cancels the expired ones.

### Products and their own flows

- **The parts are in their layers ([0117](0117-layers-as-the-packages-depend-on-each-other.md)), so a product can use them without the app:**
    - `@panneau/protocol`: `FlowSchema`, `FlowStepSchema`, `FlowRunSchema` and the endpoints;
    - `@panneau/ui`: `Steps`, the progress, and its compact line;
    - `@panneau/core`: the state of a run without any UI (the steps, their statuses, the current one, the previous and next ones the user can go to, whether it can finish), from a run that the product gives it;
    - `@panneau/forms`: `Flow`, which draws the current step with `Form`, the progress and the buttons, and submits through a source that the product implements, as a relation field does through its `RelationSource` ([0110](0110-related-items-are-created-and-edited-in-a-panel.md));
    - `@panneau/data`: the adapter's flow methods, and `@panneau/app`: the page, the routes, the widget, the menu entry, the palette's group, the create button of lists and the `flow` actions.
- **A step drawn by a plugin:** a step with a `component` instead of `fields` is drawn by a component of the app's plugins, as a `client` action is, which submits the step (`submit(values)`) or skips it when it is done. That is the place of a step that is not a form: an explanation with a video, a connection to another service that leaves the page and comes back to the run's route, a wait for something the server prepares.
- **The onboarding above stays the product's, for now.** It is full screen without the shell, its steps are mostly product pages rather than forms, and its status comes from the product's own state. Flows are designed for the admin first; the layers keep the way open for a product to use the parts that fit (`Steps`, the state of `@panneau/core`, `Flow` with its own source and components for its steps), without its server answering the endpoints of this protocol and without the definition knowing about it, but this record doesn't make it a goal, and nothing in it is shaped for that onboarding.

## Why

- **The server keeps the run** because it holds the ids: a client that sent them back would have to be checked at each step, and a reload would lose them. Once it holds them, resuming is free, and the same record serves the admin task done in a minute and the onboarding done over a week.
- **A step saves when it is submitted** because that is what a user expects from "Continue" after a form, and what the forms of the admin already do. The alternative, everything saved at the end, keeps a half-done flow invisible, but makes a long flow lose everything when it fails at the end, and makes every step's validation depend on items that don't exist yet. A flow that needs it can still collect then save.
- **Keep what was saved on Cancel, by default,** because deleting items is the destructive choice, and items created by a flow are often what the user wanted anyway, even unfinished.
- **The shape in the definition, the values in the run:** the definition stays what the protocol validates and what a client can draw before anything is asked; what depends on the user's earlier answers comes from the server that computes it.
- **Launch points where they show,** as pages are reached from menus and widgets rather than declaring where they appear: the definition of the dashboard, of the menus and of a resource's list stays the only place that orders them. `createFlows` is on the resource because it is about its list, not because the flow belongs to it.

## Not decided here

- **Fields that depend on an earlier step beyond their starting values,** such as a relation field whose choices are limited by the edition of the run. A field's source can already be filtered by its settings; a filter set from the run is to design with a real case.
- **A step that waits for a queued job** before the next one can start. The run could hold the action run of [0017](0017-actions.md), and the page follow its progress, as the notification area does.
- **Agents** ([0106](0106-five-tools-for-agents.md)): they can do what a flow does through the resources' tools; tools to start and submit a run come with a need.
- **A flow in a dialog,** for a short flow started from a list without leaving it.
- **Version conflicts** when Back updates an item someone else changed since ([0100](0100-a-form-keeps-its-edits-over-a-newer-version.md)): the step could send the version of the item it shows.
- **A product's own onboarding on these parts,** which would be a decision of the product, with a real case.
- **Editing an existing item in steps,** with the steps of the flow that created it: its form, with its tabs, edits it for now.
- **Flows started on items or a selection,** such as "Prepare the next edition" from an edition's header: a `flow` action with the `item` or `selection` scope, whose run would start with them.

## Consequences

- **Protocol:** `flows` in the definition (`FlowSchema`, `FlowStepSchema`), `createFlows` on a resource, the `flow` kind of actions (with `flow`, and only the `resource` scope), the `flow` menu entry and widget, the run (`FlowRunSchema`) and its five endpoints. `lintDefinition()` checks that a menu entry, a widget, `createFlows` and a `flow` action name flows that exist, and that step ids are unique in their flow. The mock backend answers a flow of its example resources; the conformance kit checks the run endpoints, with one user, so not that a run of another user is a `404`. `flows` becomes a reserved route segment. The JSON Schema and the OpenAPI document follow.
- **`@panneau/ui`:** `Steps`. **`@panneau/core`:** the state of a run. **`@panneau/forms`:** `Flow` and its source. **`@panneau/data`:** `startFlow()`, `getFlowRun()`, `getOpenFlowRuns()`, `submitFlowStep()`, `cancelFlowRun()` on the adapter (optional; the REST adapter has them), with their hooks. **`@panneau/app`:** the flow page and its routes, the `flow` widget and menu entry, the split create button of lists with `createFlows`, `flow` actions in the action runner of lists, the palette's "Flows" group, with "Continue". **`@panneau/intl`:** the messages, in English and French.
- **`laravel-panneau`:** `Flow`, `FlowStep`, `ResourceStep`, `FlowRun`, `FlowResult`, `Panneau::flows()`, `FlowAction` (`FlowAction::make('import-catalog')->flow(ImportCatalog::class)`, in a resource's `actions()`, as `LinkAction` and `ClientAction` are), the routes, the `panneau_flow_runs` migration, and the command that cancels expired runs.
- **Projects** that made a task in several steps from custom pages or chained actions can move it to a flow. The others are unchanged: everything is additive.
- **What the implementation decided:**
    - **Routes:** besides `{basePath}/flows/{flow}` and `{basePath}/flows/{flow}/{run}/{step}`, `{basePath}/flows/{flow}/{run}` shows the run as it stands: its current step, which the route then names, or its end once it is finished, or that it was cancelled. A step of the route that the user can't show (not reached yet) shows the current one. Each step is an entry of the history: the browser's Back goes to the step before.
    - **Starting:** the route of a flow starts a run and replaces itself with the run's first step. When the backend answers the user's open run (`200`), the route offers "Continue · Step 2 of 3", which has the focus, and "Start over". The places that know about the open run (the widget, the palette, the menu of the create button) link to it directly; the menu entry and the `flow` actions go through the route, which offers it.
    - **Where "Done" and "Finish later" go:** the page the user was on when they entered the flow, kept per flow in the tab (`sessionStorage`), so that a reload of a step keeps it; the home without one (a link from outside). A list started from its create button or from an action goes back to the list as the user left it ([0102](0102-going-back-to-a-list-shows-it-as-it-was-left.md)).
    - **Focus:** entering the page focuses its title, as every page; moving from step to step focuses the title of the step, and a polite live region says "Step 2 of 3: Selection".
    - **A flow that isn't `resumable`** has no "Finish later", and leaving its run for another page cancels it, keeping what it saved.
    - **Cancel** with nothing saved cancels at once and leaves. Otherwise its dialog also has "Back to the flow", which cancels nothing.
    - **The end screen** shows the items of the run as read-only relation cards, grouped by resource, the steps the user skipped, the run's `message` (or "Every step is done."), its `links`, and "Done".
    - **`@panneau/actions`:** `ActionRunnerProvider` has `onStartFlow`, which `flow` actions call; the app goes to the route of the flow. The app offers a `flow` action only when the definition has its flow and the adapter can start flows.
    - **`@panneau/data`:** `storeFlowRun()` keeps a run the backend answered and refreshes what it changed: the open runs, the lists of the resources it saved into, and the dashboards, marked stale so that a `flow` widget shows the run when it shows next.
    - **The palette** lists the flows in their own group only: the `flow` entries of the menus are left out of its navigation group.
