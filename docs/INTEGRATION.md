# FairLoad — Version A / Version B Integration Contract (Review 3 design record)

This preserves the original v1 integration design. **Current status:** both versions have been built and cross-reviewed. Version A is the selected launch. See the [Build A/B record](../build.html#build), [Improve record](../improve.html#improve) and [team contributions issue #22](https://github.com/cocv22/is117_group_business/issues/22) for actual results. Any remaining future-tense design wording below describes the historical planning stage, not today's code.

## Responsibilities

- **Cesar (`cocv22`), Version A:** manual task list, task entry/editing, task owner selector, member availability, workload calculations and display. No silent background suggestions.
- **Aswath (`Asu245`), Version B:** suggested reassignment, confirm/edit/reject interaction, and saving/reloading approved plans. Aswath contributed the design walkthrough. The Review 3 code proposal is available for teammate review.
- **Both:** accessibility, phone checks, integrated testing and PR review. Do not push directly to `main`.

## Minimal data format (v1)

```js
{
  schemaVersion: 1,
  members: [
    { id: "member-a", label: "Member A", availableHours: 8 },
    { id: "member-b", label: "Member B", availableHours: 8 }
  ],
  tasks: [
    {
      id: "task-1",
      title: "Prepare outline",
      estimatedHours: 3,
      ownerId: "member-a",
      status: "unfinished", // or "completed"
      transferable: true
    }
  ]
}
```

- `availableHours` means the number of hours a person can contribute to **this demo project period**, not a real schedule or evaluation of performance.
- Remaining assigned work = sum of `estimatedHours` for that member's `unfinished` tasks.
- Version A supports an optional task `difficulty` score, entered manually as a whole number from 1 to 10. It adds the valid scores of a member’s unfinished tasks and shows the count of unrated unfinished tasks separately. The score is saved in the existing v1 task record and is independent of estimated hours and utilization.
- Utilization = (remaining assigned work / available hours) × 100. Only calculate if available hours are positive.
- Completed work does **not** count toward remaining workload; completed or nontransferable tasks are ineligible for owner changes.
- **Fair workload is relative to available hours, not equal hours.** The 8h/2h → 5h/5h example assumes equal member availability. Due-date assignment is **out of scope** for Version 1.

## Saved plan

Record shape:

```js
{
  version: "A", // or "B"
  schemaVersion: 1,
  members: [ /* records above */ ],
  tasks: [ /* records above */ ],
  approvedChanges: [ /* optional human-approved owner-change log */ ],
  savedAt: "2026-12-06T00:00:00.000Z" // UTC time recorded on Save Plan
}
```

The demos use separate browser storage keys `fairload-demo-plan-v1-A` and `fairload-demo-plan-v1-B`. Any integration must validate loaded data, handle storage failures and not claim an unsaved plan was saved.

## Shared calculations and guidance

`fairload-core.js` defines a `window.FairLoadCore` object:

- `createDemo()` — fresh fictional project data
- `validateHours(value)` — returns a valid positive numeric hour value or `null`
- `calculateWorkloads(state)` — returns member workload records (remaining hours and percent of available time)
- `canTransfer(task)` — unfinished and explicitly transferable
- `formatHours(hours)` — readable display
- `roundHours(hours)` — stable rounding for display

Both boards use `createDemo()` and `calculateWorkloads()`. The shared storage helper validates the saved plan before loading it, uses explicit Save Plan, and clears only the current version on reset. Invalid or blocked storage produces an error message.

Both starter members have 8h of availability. Version B ranks moves by the reduction in the gap between the two members' utilization, while keeping the recipient within capacity. This allows a suitable move at 100% utilization and produces the required 5h/5h result from the 8h/2h sample. Ties follow the sample task and member order. Changing or rejecting a proposal leaves task ownership alone. Approval applies the move to the board, and Save Plan stores the reviewed plan.

## Acceptance checks

See the Review 3 PRs for actual results from these scenarios:

1. Initial sample: Member A = 8h, Member B = 2h; equal available hours = 8 each; utilization 100% and 25%.
2. Move 3h unfinished transferable task from A to B → 5h/5h, both 62.5% capacity; no automatic approval.
3. Set Member B's capacity to 4h → B is now at 125% utilization despite both having 5h assigned (shows why equal hours are not always fair).
4. Attempt zero/blank/negative hours → no invalid state or misleading percentage.
5. Mark a task completed → it disappears from *remaining* totals and its owner cannot be moved.
6. Mark task nontransferable → its owner control is disabled, but other task fields remain editable.
7. Enter a fictional new task, rename/edit it, and delete it; totals update.
8. Keyboard-only navigate fields and buttons; phone width ~375px; clear success/failure messages.
9. Save, reload and recover the same plan.
10. In Version A, rate and reassign an unfinished task. Check that difficulty points follow the owner, stay separate from hours, and reload with the plan. A task in an older save without a rating is shown as unrated.

## Review evidence

- [Shared Review 2 Plan](../plan.html#plan)
- [Plan feedback issue #9](https://github.com/cocv22/is117_group_business/issues/9)
- The Build A/B project record tracks review and testing evidence.
