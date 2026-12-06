# FairLoad — Version A / Version B Integration Contract (draft)

**Status:** Proposed shared interface for integration. Created on `cesar-changes`; Aswath (`Asu245`) has not yet accepted or implemented this contract. If the other branch uses different fields, review both implementations together before merging.

## Responsibilities

- **Cesar (`cocv22`), Version A:** manual task list, task entry/editing, task owner selector, member availability, workload calculations and display. No silent background suggestions.
- **Aswath (`Asu245`), Version B:** suggested reassignment, confirm/edit/reject interaction, and saving/reloading approved plans. His exact implementation is his own choice until we agree on integration.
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
- Utilization = (remaining assigned work / available hours) × 100. Only calculate if available hours are positive.
- Completed work does **not** count toward remaining workload; completed or nontransferable tasks are ineligible for owner changes.
- **Fair workload is relative to available hours, not equal hours.** The 8h/2h → 5h/5h example assumes equal member availability. Due-date assignment is **out of scope** for Version 1.

## Contract for a future saved record (to discuss with Aswath)

Recommended record shape:

```js
{
  version: "A", // or "B"
  schemaVersion: 1,
  members: [ /* records above */ ],
  tasks: [ /* records above */ ],
  approvedChanges: [ /* optional human-approved owner-change log */ ],
  savedAt: "2026-12-06T00:00:00.000Z" // actual save time when implemented
}
```

The Plan currently proposes separate browser storage keys `fairload-demo-plan-v1-A` and `fairload-demo-plan-v1-B`. Any integration must validate loaded data, handle storage failures and not claim an unsaved plan was saved.

**Important:** `cesar-changes` deliberately does **not** implement save/reload or Version B's recommendation engine. The Version A demo must clearly label unsaved edits as temporary until integration.

## Shared calculation interface on this branch

`fairload-core.js` defines a `window.FairLoadCore` object:

- `createDemo()` — fresh fictional project data
- `validateHours(value)` — returns a valid positive numeric hour value or `null`
- `calculateWorkloads(state)` — returns member workload records (remaining hours and percent of available time)
- `canTransfer(task)` — unfinished and explicitly transferable
- `formatHours(hours)` — readable display
- `roundHours(hours)` — stable rounding for display

The goal is to make it straightforward to adopt the same calculations in Version B **after both people review the proposed interface**.

## Manual tests to run on Version A

These are planned tests, not passed tests until actually run:

1. Initial sample: Member A = 8h, Member B = 2h; equal available hours = 8 each; utilization 100% and 25%.
2. Move 3h unfinished transferable task from A to B → 5h/5h, both 62.5% capacity; no automatic approval.
3. Set Member B's capacity to 4h → B is now at 125% utilization despite both having 5h assigned (shows why equal hours are not always fair).
4. Attempt zero/blank/negative hours → no invalid state or misleading percentage.
5. Mark a task completed → it disappears from *remaining* totals and its owner cannot be moved.
6. Mark task nontransferable → its owner control is disabled, but other task fields remain editable.
7. Enter a fictional new task, rename/edit it, and delete it; totals update.
8. Keyboard-only navigate fields and buttons; phone width ~375px; clear success/failure messages.
9. **Not implemented on Version A yet:** Save, reload and recover the same plan. Requires integration with Aswath's branch.

## Review evidence

- [Shared Review 2 Plan](../plan.html#plan)
- [Plan feedback issue #9](https://github.com/cocv22/is117_group_business/issues/9)
- Peer review and teammate implementation will be linked after actual work, not anticipated.
