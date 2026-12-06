# FairLoad — IS117 Group Business

**Working direction (proposed December 6, 2026):** FairLoad is a student-team workload-balancing service. It aims to help groups see uneven task assignments and suggest manageable, team-approved redistribution of unfinished work.

- **Published concept page:** https://cocv22.github.io/is117_group_business/
- **New FairLoad research record:** https://cocv22.github.io/is117_group_business/research.html (original vendor sources checked December 6, 2026; publication pending merge)
- **Direct Review 2 Plan link:** https://cocv22.github.io/is117_group_business/plan.html#plan
- **Shared repository:** https://github.com/cocv22/is117_group_business
- **Status:** Concept / documentation only. A **source-based FairLoad research comparison is now documented**, but there is no working balancing model, student customer interview, saved-plan workflow, A/B implementation, or FairLoad user test. The team has not approved or tested the pivot together.
- **Suggested scope:** Team members and available hours → unfinished tasks and estimated effort → workload visualization → rule-based redistribution suggestion → human review → saved demo plan and reload check.
- **Principle:** Consider availability, task complexity, skills, and transferability. Do not label a teammate “incompetent,” infer motive from workload, or automatically reassign completed tasks.

## Independent Version A development (cesar-changes branch)

**Author:** `cocv22`. **Status:** first working code draft; **not merged to `main` or deployed to GitHub Pages**. Aswath's Version B and shared saving functionality are not included.

- [Version A page](version-a.html) — manual task dashboard, synthetic sample and explicit unsaved status.
- [Version A interaction code](version-a.js) — add/edit/remove tasks; edit capacity, status, transferability, and task owners.
- [Shared calculation draft](fairload-core.js) — computes remaining hours and percent of capacity.
- [Version A styles](version-a.css) — responsive phone layout and keyboard focus styles.
- [Proposed integration contract](docs/INTEGRATION.md) — data format and distinct owner/reviewer responsibilities; awaiting Aswath's review.
- [Core calculation test file](tests/fairload-core.test.cjs) — can be run with `node --test tests/fairload-core.test.cjs`.

**How to try locally:** Check out branch `cesar-changes` in VS Code and open `version-a.html` in a browser or using Live Server. Changing an unfinished transferable 3-hour task owner from Member A to B should update the remaining hours from 8h/2h to 5h/5h. Changing B's available hours from 8 to 4 should show 125% utilization for B. Use Reset example to start over.

**Validation to date:** Source files were fetched and checked for expected IDs, asset links, and JavaScript parse validity; core calculations were exercised on the fictional sample and passed. Real keyboard/phone walkthroughs and the saved-plan reload test have **not** been run. Do not call this a fully working or published final A/B comparison until the partner's functionality is integrated and tested.

## Review 2 — Plan (December 6, 2026)

[Open the Plan section of the shared project site](plan.html#plan). This is the single direct link to paste in Canvas once the Plan PR is merged and the site deployed.

- **Customer:** a student coordinator of a small team; goal is to review uneven unfinished task hours and save a team-approved demo plan.
- **Same task, two approaches:** A is a manual workload board and owner selector; B provides a transparent, optional suggestion with approve/edit/reject controls. Both have identical synthetic input data, a saved-plan format and success criteria.
- **Five planned user stories:** explain the service; enter available capacity; enter unfinished tasks; review a reassignment; save and recover the plan after reload. The 8h/2h to 5h/5h example assumes equal capacity; with different availability, compare workloads relative to available hours. Due-date assignment is **deferred**.
- **Tools and safeguards:** HTML, CSS and vanilla JavaScript; localStorage with per-version keys; fictional task data only, no grades, private schedules, real coworker profiles, payment or remote submissions.
- **Agreed division:** As reported by cocv22 on December 6, Aswath accepted the planned split: cocv22 handles the Version A manual board/task validation; Asu245 handles Version B's guided suggestions and planned storage/reload. Each is responsible for reviewing and testing the other's work. Agreement is recorded; completed coding and cross-tests are not assumed.
- **Peer feedback on Plan:** [issue #9](https://github.com/cocv22/is117_group_business/issues/9) records the request to simplify Section 4, the reviewer's positive retry on that wording, and their customer-task explain-back. **Approved follow-up:** defer assigning due dates to a later version and explain fairness as assigned hours relative to each member's available hours, not necessarily equal hours. A reviewer retry on these newest clarifications and the reviewer's identity remain pending.
- **Checks and metric planned:** keyboard controls, 375px phone layout, post-reload persistence, and time-to-complete measured with a stopwatch. Version A's [PR #13](https://github.com/cocv22/is117_group_business/pull/13) reports local Codex browser and unit tests; teammate verification, B's working features, cross-version timing, and saved-plan reload are still pending.
- **AI use:** ChatGPT proposed alternatives and draft specifications from our documented research; students are responsible for reviewing and deciding what to implement before asking for code.

## New FairLoad research — December 6, 2026

[Read the shared research record](research.html). Original vendor help pages were inspected for three direct/adjacent workload references:

1. **[Asana Workload](https://help.asana.com/s/article/reporting-with-workload?language=en_US)** — shows team capacity, effort measured by task counts or hours, and reassignment opportunities. **Design implication:** estimate effort in hours instead of only counting tasks.
2. **[ClickUp Workload](https://help.clickup.com/hc/en-us/articles/6310449699735-Use-Workload-view)** and [capacity guidance](https://help.clickup.com/hc/en-us/articles/30799838221335-Measure-availability-or-capacity-in-Workload-view) — considers time estimates, member schedules, and capacity. **Design implication:** show assigned/available hours separately for each member.
3. **[monday.com Workload Widget](https://support.monday.com/hc/en-us/articles/360010699760-The-Workload-Widget)** and [resource management](https://support.monday.com/hc/en-us/articles/360010166559-Resource-management-with-Workload) — shows effort, capacity and task reallocation options. **Design implication:** make the transfer proposal reviewable, editable and optional.

**Source check date:** December 6, 2026. All three are published vendor descriptions, not original FairLoad customer interviews or hands-on testing of paid features. They do not establish student demand or guarantee FairLoad effectiveness.

**Two persona hypotheses:** (1) a student who feels overloaded by unfinished project tasks; (2) a student coordinating assignments and availability. Neither has been validated.

**Two positions:** A, a transparent manual task board; B, a guided suggestion with a full task list and approval control. **Provisional choice:** B, while preserving the transparency and editability of A. Actual team approval and peer checks are pending.

**Traceable research-to-check examples:** Asana → estimated-hours field → 4h+1h+1h totals 6h; ClickUp → individual capacity → 4h/4h is 100% while 4h/8h is 50%; monday.com → approve/reject reassignment → rejection changes nothing, approval persists after reload. These are **planned checks, not executed results**.

## Example — hypothetical, not actual contribution data

If two members have equal availability and one has eight estimated hours of unfinished work while the other has two, a three-hour transfer could create a five/five split **if the tasks are suitable for reassignment**. Different availability or skills may call for a different recommendation. This example is not an algorithm output or a real team assessment.

## Planned A/B approaches

- **A — Manual workload board:** users inspect the task list and manually rebalance assignments.
- **B — Guided rebalance:** users can review, edit, or reject a rule-based suggestion.

Both versions should support the same complete task and save the team-approved plan in browser storage so a reviewer can find it after reloading. No real payment or AI model training is required.

**FairLoad review request:** [Issue #7](https://github.com/cocv22/is117_group_business/issues/7) asks a peer to trace an original source to a feature and planned check. Feedback, a decision, implementation and reviewer retry are pending.

## Team contribution status

- **cocv22:** Proposed FairLoad, coordinated AI-assisted research/Plan drafting and accepted the feedback decisions. Implemented Version A's fictional manual board, core workload calculations and keyboard-focus fix in [PR #13](https://github.com/cocv22/is117_group_business/pull/13), with Codex-reported local tests. The PR remains open pending cross-review.
- **Asu245:** Contributed the written Version B suggested-move/approval walkthrough in [PR #14](https://github.com/cocv22/is117_group_business/pull/14). Aswath's guided interface, saving and cross-tests remain incomplete/unverified. Earlier feedback in [issue #3](https://github.com/cocv22/is117_group_business/issues/3) and [issue #4](https://github.com/cocv22/is117_group_business/issues/4) applies only to the archived Never Say Never project.

**Collaboration agreement (reported by cocv22 on December 6):** Both members accepted separate feature branches with meaningful design, development, test and review responsibilities. Both [PR #13](https://github.com/cocv22/is117_group_business/pull/13) and [PR #14](https://github.com/cocv22/is117_group_business/pull/14) are open. Reviews and tests must be documented before integration; the agreement itself is not evidence of completed cross-testing.

## Earlier submitted research — preserved, not rewritten

The group originally documented a motivational white T-shirt concept called **Never Say Never**. That submitted research remains available at:

- [Archived Never Say Never page](archive/never-say-never/index.html)
- [Original research PR #1](https://github.com/cocv22/is117_group_business/pull/1)
- [Earlier peer-review request #2](https://github.com/cocv22/is117_group_business/issues/2)
- [Asu245's earlier feedback #3](https://github.com/cocv22/is117_group_business/issues/3)
- [Asu245's earlier feedback #4](https://github.com/cocv22/is117_group_business/issues/4)

The three apparel sources researched for that earlier concept **do not constitute FairLoad-specific competitor research**. FairLoad now has its own source-based research, positions, and persona hypotheses in [research.html](research.html); team review and actual user verification remain pending.

## Next project steps

1. Agree on FairLoad's customer problem, audience and one customer workflow with the teammate.
2. Review and verify the new FairLoad source comparison with the teammate; record feedback and decisions.
3. Write 3–5 user stories and measurable acceptance checks; assign comparable design, code and review responsibilities.
4. Build two working versions on GitHub Pages, demonstrate the same workflow, save/reload test where applicable, and record actual results.
5. Ask an outside-team peer to try the selected version, fix a meaningful problem and document the retest. Cross-review teammate work too.

**AI disclosure:** ChatGPT assisted in producing this initial FairLoad documentation and website. Proposed model rules and requirements remain subject to human review and testing.
