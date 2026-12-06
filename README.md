# FairLoad — IS117 Group Business

**Working direction (proposed December 6, 2026):** FairLoad is a student-team workload-balancing service. It aims to help groups see uneven task assignments and suggest manageable, team-approved redistribution of unfinished work.

- **Published concept page:** https://cocv22.github.io/is117_group_business/
- **Shared repository:** https://github.com/cocv22/is117_group_business
- **Status:** Concept / documentation only. There is **no working balancing model, customer research for FairLoad, saved-plan workflow, A/B implementation, or FairLoad user test** yet. The team has not approved or tested the pivot together.
- **Suggested scope:** Team members and available hours → unfinished tasks and estimated effort → workload visualization → rule-based redistribution suggestion → human review → saved demo plan and reload check.
- **Principle:** Consider availability, task complexity, skills, and transferability. Do not label a teammate “incompetent,” infer motive from workload, or automatically reassign completed tasks.

## Example — hypothetical, not actual contribution data

If two members have equal availability and one has eight estimated hours of unfinished work while the other has two, a three-hour transfer could create a five/five split **if the tasks are suitable for reassignment**. Different availability or skills may call for a different recommendation. This example is not an algorithm output or a real team assessment.

## Planned A/B approaches

- **A — Manual workload board:** users inspect the task list and manually rebalance assignments.
- **B — Guided rebalance:** users can review, edit, or reject a rule-based suggestion.

Both versions should support the same complete task and save the team-approved plan in browser storage so a reviewer can find it after reloading. No real payment or AI model training is required.

## Team contribution status

- **cocv22:** Proposed the FairLoad pivot and requested its initial documentation and concept-page draft with ChatGPT assistance. Future design and coding decisions need explicit review.
- **Asu245:** Contributed earlier feedback on the previous Never Say Never research in [issue #3](https://github.com/cocv22/is117_group_business/issues/3) and [issue #4](https://github.com/cocv22/is117_group_business/issues/4). No FairLoad-specific design, implementation or testing is attributed yet.

**Collaboration plan (not yet agreed):** Both members must make identifiable design, development, testing and review contributions. Changes should enter through a branch and pull request where possible. The project owner will review teammate changes before integrating them; contributions and checks will be recorded in the shared project document.

## Earlier submitted research — preserved, not rewritten

The group originally documented a motivational white T-shirt concept called **Never Say Never**. That submitted research remains available at:

- [Archived Never Say Never page](archive/never-say-never/index.html)
- [Original research PR #1](https://github.com/cocv22/is117_group_business/pull/1)
- [Earlier peer-review request #2](https://github.com/cocv22/is117_group_business/issues/2)
- [Asu245's earlier feedback #3](https://github.com/cocv22/is117_group_business/issues/3)
- [Asu245's earlier feedback #4](https://github.com/cocv22/is117_group_business/issues/4)

The three apparel sources researched for that earlier concept **do not constitute FairLoad-specific competitor research**. FairLoad still needs its own research, positions, and persona hypotheses documented before that checkpoint can be considered fulfilled for the new direction.

## Next project steps

1. Agree on FairLoad's customer problem, audience and one customer workflow with the teammate.
2. Research three relevant/adjacent sources; separately label observations, assumptions, design decisions and planned checks.
3. Write 3–5 user stories and measurable acceptance checks; assign comparable design, code and review responsibilities.
4. Build two working versions on GitHub Pages, demonstrate the same workflow, save/reload test where applicable, and record actual results.
5. Ask an outside-team peer to try the selected version, fix a meaningful problem and document the retest. Cross-review teammate work too.

**AI disclosure:** ChatGPT assisted in producing this initial FairLoad documentation and website. Proposed model rules and requirements remain subject to human review and testing.
