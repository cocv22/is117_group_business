# FairLoad — IS117 Group Business

FairLoad is a classroom demo for student project teams. Compare unfinished work with each member’s availability, review a reassignment, and save the fictional plan in your browser.

## Review 4 — Improve

- [Improve project record and Canvas submission link](https://cocv22.github.io/is117_group_business/improve.html#improve)
- [Outside-team feedback and reviewer slider retry, issue #18](https://github.com/cocv22/is117_group_business/issues/18)
- [Feedback-driven hour slider improvement, merged PR #25](https://github.com/cocv22/is117_group_business/pull/25)
- [Review 4 full-task retest follow-up, issue #33](https://github.com/cocv22/is117_group_business/issues/33)

**Launch choice: Version A.** A real outside student originally completed the uncoached task on both demos and preferred A's difficulty ratings. The student said hour selection was tedious, so both versions received easier sliders (PR #25). The same student retried **hour selection** and reported that it was easier. Cesar subsequently confirmed a **separate complete uncoached post-fix Version A retest**: the outside reviewer changed the tasks, saved, refreshed and found the saved changes remained. [Issue #33 documents this new student report](https://github.com/cocv22/is117_group_business/issues/33#issuecomment-7471759283). The reviewer’s identity, browser/device, timings and detailed click log were not supplied.

**Earlier reviewer follow-up:** The student described an earlier experience as “all is smooth like last time, relatively easy to access with minimal guidance.” That report by itself did not confirm a full uncoached run; the later independent retest described above is a separate confirmation. See [Review 4 issue #33](https://github.com/cocv22/is117_group_business/issues/33).

**Team-initiated visual redesign:** The active FairLoad pages now load `dark-theme.css` last, switching white/green surfaces to near-black and navy with light text and blue accents. This was requested by the team, **not** by the outside reviewer. The feedback-driven improvement for Review 4 remains the hour sliders in PR #25. Source checks cover theme-link placement and key text contrast; manual post-release keyboard and 375px checks are documented separately when performed.

## Review 3 — Build A/B

- [Build A/B project record and Canvas submission link](https://cocv22.github.io/is117_group_business/build.html#build)
- [Homepage](https://cocv22.github.io/is117_group_business/)
- [Version A — manual workload board](https://cocv22.github.io/is117_group_business/version-a.html): edit tasks and availability, then select a new owner for an eligible task.
- [Version B — guided reassignment](https://cocv22.github.io/is117_group_business/version-b.html): request a suggested move, then edit, reject or approve it.
- [Shared repository](https://github.com/cocv22/is117_group_business) · [Review 3 checklist #16](https://github.com/cocv22/is117_group_business/issues/16) · [v1 integration contract](docs/INTEGRATION.md)

Both versions start with 8h assigned to Member A and 2h to Member B, with 8h available each. Moving an eligible 3h task produces 5h/5h at 62.5% utilization each. **Save Plan** stores the reviewed plan in the current browser. **Reset example** clears that version’s saved plan. Use fictional data only.

### Run locally

Use the latest `main`, which GitHub Pages deploys. From the repository root, run:

```sh
python -m http.server 8000
```

Open [the local Build A/B record](http://localhost:8000/build.html#build), or preview the site with VS Code Live Server. Use the same address and port when testing save and reload.

```sh
node --test tests/*.test.cjs
```

The demos and tests require no installed packages. The recorded Review 3 development tests covered keyboard reassignment at 375px, desktop task editing, save/reload/reset in both versions, and storage errors. The original 12 Node tests passed; the expanded suite passed **20/20 tests**, plus JavaScript syntax and Git diff checks, in [GitHub Actions](https://github.com/cocv22/is117_group_business/actions/runs/47732671215). The new deletion-focus check tests source/markup; Cesar subsequently reported testing the published Version B's cursor/focus behavior; a complete keyboard-only run was not separately documented. A hosted Chromium check verified the homepage, the Build record, and both demo workflows at 375px. See [PR #19](https://github.com/cocv22/is117_group_business/pull/19) and [PR #20](https://github.com/cocv22/is117_group_business/pull/20).

### Contributions and merged PRs

| PR | Contribution |
| --- | --- |
| [#13](https://github.com/cocv22/is117_group_business/pull/13) | Cesar Carrillo (`cocv22`) built the manual board and workload calculations with Codex assistance. The PR records the focus fix and development checks. |
| [#14](https://github.com/cocv22/is117_group_business/pull/14) | Aswath (`Asu245`) created Version B's guided-reassignment approach and documented the suggestion/approval walkthrough; the team confirms he developed the working Version B implementation. |
| [#17](https://github.com/cocv22/is117_group_business/pull/17) | Aswath cross-examined the Version A design, including availability, transfer rules and the planned save flow. |
| [#19](https://github.com/cocv22/is117_group_business/pull/19) | Guided Version B and shared save/reload integration, committed by Cesar (`cocv22`) on behalf of the team. Aswath developed Version B according to the team; Codex assisted with code preparation and tests. |
| [#20](https://github.com/cocv22/is117_group_business/pull/20) | Cesar and Codex prepared the homepage links and Build A/B project record. |
| [#24](https://github.com/cocv22/is117_group_business/pull/24) | Difficulty ratings added to Version A. |
| [#25](https://github.com/cocv22/is117_group_business/pull/25) | Slider usability improvement in both versions, based on outside-team feedback, followed by a successful reviewer retest. |
| [#29](https://github.com/cocv22/is117_group_business/pull/29) | Aswath (`Asu245`) added guided before/after utilization previews and an optional Add task box, preserved the shared 8h/2h starter, and documented checks. |
| [#30](https://github.com/cocv22/is117_group_business/pull/30) | Review 3 QA reset-error fix and regression test integrated into Aswath's PR #29. |
| [#31](https://github.com/cocv22/is117_group_business/pull/31) | Review 3 keyboard-focus correction and regression contract test for removing tasks in Version B. |

### Review 3 launch decision and outside-team feedback — December 6, 2026

**Version A is the selected launch version.** Both versions completed the uncoached outside-team save/reload task, but the reviewer preferred A because it adds task difficulty ratings to the comparison of assigned hours and availability. Both remain working published alternatives; Version B offers guided suggestions and explicit approval, while Version A gives direct control.

The outside reviewer found manual hour entry tedious. **Decision: fix.** [Merged PR #25](https://github.com/cocv22/is117_group_business/pull/25) adds capacity-aware hour sliders to both versions and a difficulty slider to Version A. The same reviewer retested the new hour selection and reported that it was easier. The full observation and resolution are in [closed feedback issue #18](https://github.com/cocv22/is117_group_business/issues/18).

Cesar reported live Version A checks for reassignment, task editing and restrictions, persistence, validation, overload handling, slider recalculation, and 375px layout. Aswath's independently performed Version A check was reported as passed (reset 8h/2h, transfer 3h to 5h/5h, save/reload). Aswath also reported completing the earlier Version B workflow; his enhanced version was merged in PR #29. Cesar's post-merge Version B cross-review is now recorded in [issue #22](https://github.com/cocv22/is117_group_business/issues/22): reset restored the four-task 8h/2h sample; approving the eligible 3h move resulted in 5h/5h (62.5% each); Save Plan and reload preserved the result; Add Task, cursor/focus behavior and the 375px responsive layout were reported working. A full keyboard-only session and physical-phone test were not separately documented. Codex development and scripted checks are recorded separately from the human observations. The participant's browser/device, version order, and completion times were not captured; no timing claim is made. See the [updated Build A/B project record](https://cocv22.github.io/is117_group_business/build.html#build) for the evidence table.

## Review 2 archive — December 6, 2026

The [Review 2 Plan](https://cocv22.github.io/is117_group_business/plan.html#plan) established the shared customer task, the two planned approaches, and the team’s division of responsibilities. Due dates were deferred. [Plan feedback #9](https://github.com/cocv22/is117_group_business/issues/9) documents the request to simplify the plan and clarify how fairness accounts for availability.

The [FairLoad research record](https://cocv22.github.io/is117_group_business/research.html) compares [Asana Workload](https://help.asana.com/s/article/reporting-with-workload?language=en_US), [ClickUp Workload](https://help.clickup.com/hc/en-us/articles/6310449699735-Use-Workload-view), and the [monday.com Workload Widget](https://support.monday.com/hc/en-us/articles/360010699760-The-Workload-Widget) using vendor documentation reviewed on December 6, 2026. The research informed the use of effort estimates, availability and human approval. Its initial preference for the guided approach was a hypothesis for comparison. See [research review issue #7](https://github.com/cocv22/is117_group_business/issues/7).

## Earlier project archive

The original concept was a motivational T-shirt called **Never Say Never**. Its [archived site](archive/never-say-never/index.html), [research PR #1](https://github.com/cocv22/is117_group_business/pull/1), [peer-review request #2](https://github.com/cocv22/is117_group_business/issues/2), and Aswath’s feedback in [#3](https://github.com/cocv22/is117_group_business/issues/3) and [#4](https://github.com/cocv22/is117_group_business/issues/4) document that submission.

**AI disclosure:** ChatGPT and Codex assisted with research, planning, implementation and development tests. The students review the work and record real participant feedback and launch decisions.
