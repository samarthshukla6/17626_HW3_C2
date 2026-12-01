# Implementation Plan: Schedule Change & Trusted Record

**Branch**: `001-schedule-change-record` | **Date**: 2026-11-16 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-schedule-change-record/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Build FR-001 to FR-014 as a frontend-only prototype (Vite + React + TypeScript) deployed as a
static site on Vercel. A framework-free domain layer (event log, simulated server clock,
per-parent device clock and offline queue, notice/status/overdue derivation) is the only place
business rules live; every UI view is a read derived from that append-only event log. State
persists to `localStorage` with a "Reset demo data" escape hatch. A labelled Demo Controls panel
drives the server clock, device-clock skew, online/offline state, and simulated delivery
failure, so every Acceptance Example in the spec can be reproduced by hand. Vitest covers the
domain layer one `describe` block per REQ ID; React Testing Library covers the two-action
respond flow (FR-006).

## Technical Context

**Language/Version**: TypeScript 5.x, React 18, Node 20+ (build tooling only; nothing server-side ships)

**Primary Dependencies**: Vite (build/dev server), React + ReactDOM, Vitest (+ `jsdom` test
environment), `@testing-library/react`, `@testing-library/user-event`

**Storage**: Browser `localStorage` only, one versioned JSON key holding the event log, clock
state, and per-parent online/offline flags. No database, no backend.

**Testing**: `vitest run` (non-watch; `npm test` maps to this exactly) for domain-layer unit
tests, one `describe` block per REQ ID covering every scenario in spec.md's "Acceptance Examples
(exact values)"; `@testing-library/react` + `@testing-library/user-event` for the FR-006
two-action respond flow.

**Target Platform**: Static web page served by Vercel (no server functions, no rewrites, there
is exactly one page and no client-side routes). Mobile-first, usable down to 375px (NFR-01);
evergreen desktop/mobile browsers.

**Project Type**: web (frontend-only). A single `frontend/` project, there is no `backend/`,
so the template's frontend+backend split does not apply.

**Performance Goals**: None beyond a responsive prototype UI; this is a requirements prototype,
not a system under load (Constitution Principle VII).

**Constraints**: No server routes or backend of any kind (NFR-02, Constitution Principle VII);
domain logic MUST be pure TypeScript with no React dependency (Constitution Principle VI); every
in-scope screen MUST render usably at 375px width (NFR-01); `npm test` MUST run once and exit
(`vitest run`), never watch mode.

**Scale/Scope**: One case, two parent viewpoints (Melissa, Jason, A-1), mock data only (A-6).
Not multi-tenant, not multi-case.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Spec-Bounded Scope | Plan covers exactly FR-001 to FR-014 / NFR-01 to 03; no screen or capability beyond them (Demo Controls is explicitly labelled as a testing aid, not a product feature) | PASS |
| II. Traceability | Vitest `describe` blocks are one per REQ ID; domain modules and UI components are named after the FR/REQ they serve | PASS |
| III. Append-Only Case Record | Domain layer is event-sourced: the event log is the only persisted record of actions, append-only by construction, with author + simulated-server time on every event | PASS |
| IV. Mutual Acceptance Only | Status is a pure derivation from events; "Agreed" only derives from an explicit `accept` event, never from clock advancement or any other event type | PASS |
| V. Neutral, Equal Treatment | All system-facing text routed through one `copy/strings` module so FR-012's closed word list (SC-005) is mechanically checkable; both parents render through the same components with no parent-specific branching in wording | PASS |
| VI. Tested, Separated Domain Logic | Domain layer (`src/domain/`) has zero React imports; UI (`src/app/`) only calls domain functions and renders their derived results | PASS |
| VII. Prototype Simplicity | Mock data (A-6) seeded at reset; no backend; no real auth (A-1's "Viewing as" switch); two-action respond flow (FR-006); 375px mobile-first | PASS |
| VIII. Phased Review | Q-1 to Q-4 remain `[NEEDS CLARIFICATION]` in spec.md and are deliberately not resolved here; the plan builds against the documented working assumptions A-3/A-4 instead, per the Development Workflow section | PASS (proceeding on assumptions, not guesses) |

No violations. Complexity Tracking table is omitted below as a result.

*Post-Phase-1 re-check*: data-model.md and the contracts keep the domain layer's only state as
the event log plus clock/offline-queue state (no new persisted entity introduced outside that);
UI contract still routes every mutation through the domain API. No new violations. PASS.

## Project Structure

### Documentation (this feature)

```text
specs/001-schedule-change-record/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   ├── domain-api.md
│   └── ui-contract.md
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
frontend/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── src/
│   ├── main.tsx
│   ├── domain/                  # pure TypeScript, no React, Constitution Principle VI
│   │   ├── events.ts            # Event/CaseRecordEntry type, appendEvent, getEvents (REQ-11)
│   │   ├── clock.ts             # simulated server clock + per-parent device offset (REQ-09)
│   │   ├── offlineQueue.ts      # per-parent save/flush of unsent items (REQ-10)
│   │   ├── delivery.ts          # delivered / read / delivery-failed events (REQ-09)
│   │   ├── requests.ts          # create/edit/withdraw/respond, status + notice + overdue
│   │   │                        # derivation (REQ-03, 04, 05, 06, 08, 14)
│   │   ├── record.ts            # data for the next exchange, calendar, exchange history and History (REQ-01, 02, 07, 13)
│   │   ├── mockData.ts          # A-6 seed schedule and starting clock
│   │   └── store.ts             # localStorage load/save/reset (NFR-02, A-2)
│   ├── copy/
│   │   └── strings.ts           # every system-facing string; backs FR-012 / SC-005
│   └── app/                     # React UI, calls domain/, never reimplements rules
│       ├── App.tsx              # the one screen: next exchange and all panels (REQ-02, F-15)
│       ├── ViewingAsSwitch.tsx  # A-1
│       ├── CustodyCalendar.tsx  # Schedule panel; exchange days open an exchange (REQ-01, F-15)
│       ├── ExchangePanel.tsx    # chosen exchange, its history, request form (REQ-03, 07, 13)
│       ├── Requests.tsx         # REQ-02, REQ-05, REQ-06
│       ├── History.tsx          # REQ-02, REQ-11
│       ├── RequestCard.tsx      # shared request card (REQ-05, 06, 08, 09, 10, 11, 14)
│       └── DemoControls.tsx     # labelled testing aid, not part of the product
└── tests/
    ├── domain/                  # one file (one `describe`) per REQ ID
    │   ├── req-01.test.ts
    │   ├── req-02.test.ts
    │   ├── ...
    │   └── req-14.test.ts
    └── app/
        └── respond-flow.test.tsx  # React Testing Library, FR-006
```

**Structure Decision**: single `frontend/` project at the repo root; no `backend/` directory , 
there is no server component (Technical Context). Domain logic and UI are separate top-level
folders inside `src/` so the domain layer's framework-free constraint (Principle VI) is visible
in the file layout, not just a convention.

## Complexity Tracking

*No Constitution Check violations, table intentionally omitted.*

## V2 revision plan

V2 changes only behaviour traced from F-1 to F-10, plus the later one-screen change F-15 described below. The event log remains append-only, the server clock remains trusted, and REQ-01 to REQ-14 stay stable.

### Domain changes

- A locally queued item has no server request status and carries its written device time (F-1, F-2, REQ-05, REQ-10).
- Notice keeps the server-received calculation official and adds written-time context when the figures differ (F-6, REQ-04).
- Delivery distinguishes waiting for an offline recipient, failed, delivered and read. Retry appends new delivery evidence and keeps the failure event (F-4, F-5, REQ-09, REQ-11).
- Read is recorded only from an explicit detail-open action, never from rendering Home or Requests (F-3, A-12, REQ-09).

### UI changes

- The selected parent has a persistent pressed style and visible current-parent label (F-7, REQ-02).
- Successful submission opens Requests and shows a confirmation banner (F-8, REQ-02, REQ-03).
- Event descriptions and timestamps use separate lines at 375 px (F-9, REQ-09, REQ-13).
- The decline alternative control stores its raw local input until confirmation, then converts it once (F-10, REQ-06).

### Tests and trade-offs

V2 tests use the exact examples in `spec.md`. Domain tests cover notice context, queued semantics and delivery retry. App tests cover explicit read, selected-parent state, submission feedback, readable timestamps and the alternative control. V1 tests remain as regression coverage, with expected copy changed only where the V2 spec changed it.

V2 provides explicit retry, not production background retry scheduling. Push notifications, retry limits and network backoff need real infrastructure and remain outside this prototype. Q-3 stays open: V2 displays both figures but does not make unverified phone time authoritative.

### One-screen update (F-15)

After V2 was deployed, review showed that four separate areas made a parent hunt for things, and the spec asked for exactly that. FR-002 and FR-003 were revised first. The plan change is UI only: `App.tsx` composes the next exchange, the Schedule calendar, the selected exchange, Requests and History on one screen, with no client-side navigation. `Home.tsx`, `Schedule.tsx` and `EventDetail.tsx` were replaced by `CustodyCalendar.tsx` and `ExchangePanel.tsx`, which call the same `record.ts` functions (`getSchedule`, `getHomeSummary`, `getEventTimeline`). No domain rule changed. On screens 1024 px and wider the page is fixed and long panels scroll inside themselves; below that the panels stack (NFR-01). Tracked as T088.

### Consistency analysis

The V2 spec, plan, data model, contracts and Phase 10 tasks cover every changed requirement and finding. No Constitution conflict, uncovered V2 requirement, or unowned task remains. The Spec Kit prerequisite check passes when `SPECIFY_FEATURE_DIRECTORY` points to this feature. This older checkout has no `.specify/feature.json`, so the explicit directory is required. No HIGH or CRITICAL inconsistency remains.

## A4 revision plan: A4-CR-4 (FR-015)

**Input**: spec.md revision 468b857 (User Story 6, FR-015, SC-008 to SC-012, A-16, A-17, Q-7) and
constitution v1.1.0 (0c7e1c9).

**Order of work, stated honestly**: the code for this change was committed first (158a373), then
the spec, this plan and the tasks were brought up to date. The plan below describes the design
that is in that commit, plus the evaluation that has not happened yet.

### Scope

FR-015 changes how the schedule and a request's progress are presented, not what happens. No
domain rule changes: status, notice, overdue, delivery and read are derived exactly as before,
and the event log is untouched (FR-005, FR-009, FR-011). The only domain-layer change is a read
field, `ScheduleRow.pendingRequest` in `record.ts`, so the calendar can say what time was
proposed. Every new piece of text lives in `copy/strings.ts`, so the FR-012 word-list tests
cover it.

### Calendar (SC-008, SC-010)

- The month is exposed as a table (`role="table"`, `row`, `columnheader`, `cell`) over the
  existing CSS grid. Each week is its own 7-column grid, so the layout matches V2. A native
  `<table>` was not used because the fixed desktop layout needs the grid, and `display:
  contents` on table rows drops their semantics in some Safari versions (risk for SC-011).
- Each day cell contains a visually hidden description, which becomes the cell's accessible
  name: date with weekday, "today", whose time it is (A-16), "exchange (court plan HH:MM)",
  "agreed change to HH:MM", "change proposed for HH:MM".
- Exchange-day buttons keep their V2 names ("Open Fri 20 Nov") and `aria-pressed`, and point
  at the description with `aria-describedby`. The visible number and parent initial sit on an
  `aria-hidden` layer above the button, so the button's visible text never conflicts with its
  name (axe rule `label-content-name-mismatch`). Choosing the day still opens the exchange in
  one click (FR-002).
- On screen: each day shows the parent's initial (M or J) beside the date; the legend explains
  M, J and the today ring; days with a marker are listed as text under the legend. Weekday
  headers become "Mo Tu We …" so a Monday "M" can't be read as Melissa. Colours, avatars and
  dots are kept.
- Whose time a day is uses the court-plan time at 12:00 (A-16), as V2 did. Q-7 (an agreed
  change that moves an exchange to another day) is open and is not designed for here.

### Text size (SC-009)

- Font sizes move from `px` to `rem`. The root stays at 100% of the browser default and body
  text is `0.9375rem`, so at the 16 px default every size is identical to V2.
- Breakpoints move from `px` to `em` (1024 px = 64em). At 16 px the layout is identical; with
  larger text the panels stack and the page scrolls vertically instead of clipping text
  inside fixed-height panels. Still one screen with no navigation (FR-002).
- Grid columns use `minmax(0, 1fr)`, and chips and shortcut buttons may wrap, so nothing runs
  past 375 px at 32 px text.

### Contrast (SC-012, WCAG 1.4.3)

Darker text tokens for faint, green, red and amber text, at 4.5:1 or more on their
backgrounds. Plain calendar days are made quieter with a paler background, not opacity on the
text. Melissa's and Jason's colours are unchanged and equally prominent.

### Request cards and screen-reader flow (SC-011)

- Each card is an `article` named by a heading (`h4`) holding the request summary.
- Focus moves to Confirm after Accept, to Reason after Decline, back to the opening button on
  Cancel, and to the details list after "Open details". Accepting is still two actions (FR-006).
- A polite live region in the Requests panel announces "You accepted Melissa's request.
  Status: Agreed" (or declined).
- Upcoming-exchange shortcut buttons get an accessible name that says whose time begins (the
  avatar was the only cue).

### Verification

- In-repo automated tests (`frontend/tests/app/a4-cr4-accessibility.test.tsx`, named A4-CR-4):
  all 30 day names for both parents, the on-screen marked-day list and initials, one-click
  exchange days, focus movement, the response announcement, and the FR-012 word list for the
  new strings. These are the developer's tests, not the group's.
- The group's independent checks (`docs/a4/checks/`, kept outside the code under test and not
  present in this checkout) decide SC-008, SC-009 and SC-012. SC-010 and SC-011 are manual and
  need a teammate who did not build the branch. None of these has been run yet.
- Risk: SC-009 states that the Accept button started 838 px from the top in V2. The developer's
  own scratch measurement, with self-seeded data, put it at 860 px in both V2 and the new
  build. The data differ, so this does not show a regression, but it also does not show the
  boundary is met. Only the group's run can settle it.
- Risk: for the recipient, delivery is shown after "Open details" (FR-009, A-12). The SC-011
  tester should expect that step.

### Constitution re-check (v1.1.0)

| Principle | Check | Result |
|---|---|---|
| I. Spec-Bounded Scope | FR-015 comes from approved change request A4-CR-4, recorded in spec.md with source, requirement and acceptance criteria. Nothing beyond FR-015 is added. | PASS |
| II. Traceability | Code comments, tests and tasks name A4-CR-4. | PASS |
| III. Append-Only Case Record | No change to the event log or its derivations. | PASS |
| IV. Mutual Acceptance Only | No change; Agreed still derives only from an `accept` event. | PASS |
| V. Neutral, Equal Treatment | New text is in `strings.ts` and passes the word-list tests; both parents get the same words and equally prominent colours. | PASS |
| VI. Tested, Separated Domain Logic | Only a read field was added to `record.ts`; it has no React dependency. | PASS |
| VII. Prototype Simplicity | No new dependency or backend; 375 px still works, now also at twice the text size. | PASS |
| VIII. Phased Review | The order was not followed: code came before the spec, plan and tasks. Recorded in spec.md's revision history and here. Q-7 stays `[NEEDS CLARIFICATION]`. | DEVIATION, recorded |
