# CoParent Record: spec-driven development sprint

17-626 Requirements for Information Systems, Assignments 3 and 4. Team: Samarth Shukla, Kevin Huang.

This repo holds our sprint for a co-parenting schedule and communication app for ABC Design Services. We used GitHub Spec Kit and an AI coding agent to go from stakeholder interviews to two working prototypes. The stakeholders are Melissa, who has primary custody, Jason, the co-parent and a long-haul truck driver, and Ruth, their family mediator.

The sprint feature: a parent asks to change the custody schedule, and both parents can trust the record of what happened. A request is never blocked for short notice but the notice is recorded, a change only counts once both parents agree in writing, and every action is kept in an append-only record with honest, server-verified times.

## Assignment 4: change requests and spec maintenance

After using Prototype V2, the stakeholders sent four change requests about quality (A4-CR-1 to A4-CR-4). We analysed all four, selected A4-CR-4 (Ruth: whose weekend it is and how far a message got came across mostly through colours and little pictures), turned it into five measurable acceptance criteria, and each of us implemented it alone under a different spec maintenance mode. As a group of two we ran the living spec and discarded spec modes, the two extremes of keeping and dropping the existing specs.

| # | Deliverable | Link |
|---|---|---|
| 1 | Mode branches | Kevin Huang, living spec: [`a4-living-hzykevin`](https://github.com/samarthshukla6/17626_HW3_C2/tree/a4-living-hzykevin). Samarth Shukla, discarded spec: [`a4-discarded-samarth`](https://github.com/samarthshukla6/17626_HW3_C2/tree/a4-discarded-samarth) |
| 2 | Prototype V3 (living spec branch) | https://17626-hw-3-c2-v3.vercel.app |
| 3 | Change request analysis | [docs/a4/analysis.md](docs/a4/analysis.md) |
| 4 | Quality requirement and evidence | [docs/a4/quality-requirement.md](docs/a4/quality-requirement.md); evidence: [living](docs/a4/evidence-living.md), [discarded](docs/a4/evidence-discarded.md); session logs: [living](docs/a4/session-logs-living), [discarded](docs/a4/session-logs-discarded); acceptance checks: [docs/a4/checks](docs/a4/checks) |
| 5 | Traceability matrix | [docs/traceability.md, section "A4 matrix (Prototype V3)"](docs/traceability.md#a4-matrix-prototype-v3) |
| 6 | Learning log | [docs/a4/learning-log-a4.md](docs/a4/learning-log-a4.md) |

Prototype V2 stays deployed at https://17626-hw-3-c2-v2-two.vercel.app/ for comparison. The goal model changes for A4 are in [docs/goal-model.md](docs/goal-model.md) section 9.

## Deliverables

| # | Deliverable | Link |
|---|---|---|
| 1 | GitHub Version 1: initial goal model, specification, Spec Kit artifacts and prototype source | [v1 branch](https://github.com/samarthshukla6/17626_HW3_C2/tree/v1) (tag [`v1.0`](https://github.com/samarthshukla6/17626_HW3_C2/releases/tag/v1.0)) |
| 2 | GitHub Version 2: revised goal model, specification, Spec Kit artifacts and prototype source | [v2 branch](https://github.com/samarthshukla6/17626_HW3_C2/tree/v2) (tag [`v2.0`](https://github.com/samarthshukla6/17626_HW3_C2/releases/tag/v2.0)) |
| 3 | Prototype V1 | https://17626-hw-3-c2.vercel.app/ |
| 4 | Prototype V2 | https://17626-hw-3-c2-v2-two.vercel.app/ |
| 5 | Requirements analysis and learning log | [docs/learning-log.md](docs/learning-log.md) |

Supporting documents:

- [docs/goal-model.md](docs/goal-model.md): merged goal model, sprint scope, overlaps, dependencies, conflicts, assumptions, and the V2 revisions (section 8)
- [docs/traceability.md](docs/traceability.md): requirements traceability matrix for V1 and V2, and every evaluation finding (F-1 to F-15)
- [docs/initial-spec.md](docs/initial-spec.md): our hand-written V1 requirements, REQ-01 to REQ-14
- [specs/001-schedule-change-record/spec.md](specs/001-schedule-change-record/spec.md): the Spec Kit specification, with its revision history for V2
- [docs/evidence.md](docs/evidence.md): every stakeholder quote we cite, with its transcript line

## Using the prototypes

Both prototypes run in the browser with mock data and no login. Use "Viewing as" at the top to act as Melissa or Jason. V2 puts everything on one screen: pick a marked day on the calendar to see that exchange, its history and the "Request a change" form, and answer requests in the Requests panel on the right. The "Demo controls" button is a testing aid, not part of the product: it moves the server clock, skews Jason's phone clock, takes either parent offline, fails the next delivery, or resets the data. A good way to compare the versions is the truck-stop case: set the server time to Wed 18 Nov 16:00, take Jason offline, send a request for Fri 20 Nov as Jason, advance the clock 4 hours and bring him back online.

## What changed from V1 to V2

We changed the goal model and the spec first, then the plan, tasks and code. Details are in `docs/goal-model.md` section 8 and `docs/traceability.md`.

- Notice (F-6, conflict X-3): V1 counted notice only from the server time, so Jason's truck-stop request written 50 hours ahead was labelled 46 hours. V2 keeps the server figure as the official one and shows the written figure next to it as unverified context. Question Q-3 stays open for the stakeholders.
- Read receipts (F-3): V1 marked a request as read as soon as its card appeared. V2 records a read only when the recipient opens the details.
- Delivery states (F-4, F-5): V2 separates "waiting to be delivered" from "not delivered" and lets the sender retry a failure while keeping the failure in the record.
- Unsent requests (F-1, F-2): an item still on the sender's phone shows "Not sent yet" and its written time, with no status.
- Usability (F-7 to F-10): the current parent is highlighted, a submitted request is confirmed, times sit on separate lines, and declining with an alternative works.
- Fixes found while verifying V2 (F-11 to F-14): requests sent to an offline parent are delivered when they reconnect, delivered and read times are both shown, the confirmation only appears for the parent who submitted, and History uses readable labels.
- Visual redesign (presentation only): illustrated avatars, a custody calendar, a notice gauge and delivery steps. The calendar shows only the schedule, never counts or scores of either parent (FR-012).
- One screen (F-15): reviewing the deployed V2 showed that switching between four areas made a parent hunt for things. We changed FR-002 and FR-003 first, then put the next exchange, the clickable calendar, the chosen exchange with its history and request form, Requests and History on one screen with no navigation. On a laptop the page doesn't scroll; on a phone the panels stack.

## Run locally

```sh
cd frontend
npm install
npm test        # one test file per requirement, plus the V2 fixes
npm run build
npm run dev
```

## Repository structure

```
├── frontend/              # Prototype source and tests (Vite + React + TypeScript)
├── specs/001-schedule-change-record/
│   ├── spec.md            # Spec Kit feature spec (FR-001 to FR-014) and revision history
│   ├── plan.md, research.md, data-model.md, contracts/, quickstart.md
│   ├── tasks.md           # Tasks T001 to T088, each tagged with its REQ or finding
│   └── checklists/        # Requirements-quality checklists
├── .specify/              # Spec Kit config and project constitution
├── docs/
│   ├── goal-model.md      # Merged goal model, sprint decisions and V2 revisions
│   ├── initial-spec.md    # Our hand-written requirements REQ-01 to 14
│   ├── traceability.md    # Requirements traceability matrix and findings
│   ├── learning-log.md    # Requirements analysis and reflection
│   ├── evidence.md        # Stakeholder quotes cited, with transcript lines
│   └── sources/           # Both teammates' interview transcripts and A2 goal models
└── README.md
```

## Roles and responsibilities

| Member | Contributions |
|---|---|
| Samarth Shukla | Steps 1 to 3: merged both A2 goal models, chose the sprint scope, analysed overlaps, dependencies and conflicts, wrote the initial spec, ran Spec Kit from constitution to implementation, reviewed every generated artifact, tested Prototype V1 in a browser and sent back two rounds of fixes, and deployed V1. In Step 6, verified V2 in a browser, fixed the four defects it found (F-11 to F-14), revised FR-002 and FR-003 for the one-screen layout (F-15) and rebuilt the V2 screen, and deployed V2. |
| Kevin Huang | Steps 4 and 5: evaluated Prototype V1 against twelve scenarios, built the traceability matrix, classified findings F-1 to F-10, revised the goal model and the spec, and ran Spec Kit to plan, task and implement Prototype V2. |
| Both | Learning log, README and the final check of both deployments. |
| Samarth Shukla (A4, discarded spec) | Steps 1 to 3 with Kevin: drafted the change request analysis, the quality requirement and the group's acceptance checks, and measured the V2 baseline. Steps 4 and 5: implemented A4-CR-4 alone in discarded mode and wrote its evidence. Step 6: answered the colour-free questions (AC-3) and ran the keyboard walkthrough (AC-4) on the living branch, and updated the traceability matrix and this README. |
| Kevin Huang (A4, living spec) | Steps 1 to 3 with Samarth: reviewed the analysis and argued the case for A4-CR-2 before the group settled on A4-CR-4. Steps 4 and 5: implemented A4-CR-4 alone in living mode, revised the constitution and spec, and wrote its evidence with an independent evaluation session. His branch is Prototype V3. |
| Both (A4) | Ranking and selection of A4-CR-4, the choice of modes and of the V3 branch, and the A4 learning log. |
