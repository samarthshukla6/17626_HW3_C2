# Implementation Plan: Accessible Schedule and Request Progress (A4-CR-4)

**Branch**: `a4-discarded-samarth` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-accessible-schedule-progress/spec.md`

## Summary

Both parents must be able to read the custody calendar, the request cards and History:

- with a screen reader
- without telling colours apart
- at up to twice the default text size

Today, whose time a day is, and the exchange, change-proposed, agreed-change and today markers, are shown only by colour, avatars and 6 px dots. All text sizes are fixed in pixels, and several text colours are below 4.5:1 contrast.

The approach is front-end only, and the domain and record logic stay unchanged:

1. **Calendar as an accessible table.** The calendar month becomes an ARIA table: rows, column headers with full weekday names, and day cells. Each cell carries the full day text for assistive technology: date, whose time, and its markers.
2. **Visible text codes.** Each cell shows text codes: an initial, M or J, for whose time, and lettered marker chips, E, P or A, in the dot colours. The existing dots stay. A legend explains the codes and states which day is today.
3. **Scalable text.** Font sizes move from `px` to `rem`, and layout breakpoints from `px` to `em`. At the 16 px default, everything renders exactly as before. At 32 px, text doubles and phones never scroll sideways. Laptops switch to the stacked layout and scroll vertically.
4. **Contrast fixes.** Failing colour tokens are darkened, and the 72 % opacity on non-exchange days is removed.
5. **Request cards.** Each card becomes a labelled `article`. Focus moves predictably for screen-reader users: Open details goes to the progress list, Accept goes to Confirm, and Cancel goes back to Accept. The existing button names stay unchanged.
6. **Verification.** In-repo tests check the AC-1 names and run a structural axe audit. A local browser script measures text size, sideways scrolling, contrast and the axe audit.

## Technical Context

**Language/Version**: TypeScript ~7.0, React 19.3

**Primary Dependencies**: Vite 8, lucide-react (icons), @dicebear (avatars). New dev dependency: `axe-core` 4.x, used only in tests.

**Storage**: Browser `localStorage`, through the existing `domain/store.ts`. Unchanged.

**Testing**: Vitest 4 with jsdom, plus @testing-library/react and user-event. `dom-accessibility-api` (already installed through testing-library) computes accessible names.

**Target Platform**: Current Chrome, which runs the automated checks, and Safari on macOS, which is used with VoiceOver. Viewports are 375×812, 1366×768 and 1440×900.

**Project Type**: Single-page web app (`frontend/`), with no backend. The "server" is simulated in the domain layer.

**Performance Goals**: No change. All the extra work is static markup per day cell, for at most 42 cells.

**Constraints**:
- At the 16 px default, the visual result is identical: the same sizes and layout, the Accept button no lower than 838 px on a 375×812 phone, and no page scroll on 1440×900 or 1366×768 laptops.
- No banned words (product FR-012).
- Existing tests pass unchanged.

**Scale/Scope**: About 6 components, 1 stylesheet, 1 copy module, and 2 new test files.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

The project has no `.specify/memory/constitution.md`, so the gate uses the spec's binding constraints:

| Gate | Status |
|------|--------|
| Product FR-001: the court-plan entry stays next to any change. The ExchangePanel is untouched apart from styling. | PASS |
| Product FR-006: accepting or declining takes two actions. The buttons and steps are unchanged; only focus moves. | PASS |
| Product FR-009 and FR-011: delivery, read and response are recorded and shown as before. No domain changes. | PASS |
| Product FR-012: same words for both parents, no banned words. All new copy lives in `copy/strings.ts`, which the existing banned-word tests scan. | PASS |
| Existing tests stay unmodified. The day buttons keep the name "Open <Ddd D Mon>", and the card keeps "Open details". | PASS |
| Nothing is removed visually: colours, avatars, dots, legend and layout stay. Lettered chips are added beside the dots (research.md R3). | PASS |

**Post-design re-check**: PASS. There are no violations to track.

## Project Structure

### Documentation (this feature)

```text
specs/001-accessible-schedule-progress/
├── plan.md              # This file
├── research.md          # Phase 0 decisions R1 to R10
├── data-model.md        # Derived view entities (CalendarDay, markers)
├── quickstart.md        # How to validate AC-1 to AC-5 locally
├── contracts/
│   └── ui-accessibility-contract.md   # Accessible names, visible codes, focus rules
├── checklists/requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── app/
│   │   ├── CustodyCalendar.tsx   # ARIA table, day text, visible codes, legend (main change)
│   │   ├── RequestCard.tsx       # article wrapper, describedby, focus management
│   │   ├── App.tsx               # focusable scroll regions
│   │   ├── History.tsx           # unchanged apart from styling
│   │   └── ExchangePanel.tsx     # unchanged apart from styling
│   ├── copy/strings.ts           # new neutral strings (day details, codes, weekday names, today)
│   ├── domain/calendarDays.ts    # NEW: pure builder for CalendarDay view models (testable)
│   └── index.css                 # rem/em conversion, contrast tokens, cell codes, wrapping
└── tests/
    ├── app/a4-cr4-calendar-names.test.tsx   # NEW: AC-1 mirror (30/30 days, both parents)
    ├── app/a4-cr4-axe.test.tsx              # NEW: axe-core structural audit, card focus/names
    └── domain/a4-cr4-calendar-days.test.ts  # NEW: CalendarDay builder unit tests
```

**Structure Decision**: Keep the existing single `frontend/` project. The day-status logic currently lives inside `CustodyCalendar.tsx`. It moves to a pure `domain/calendarDays.ts` module, so names and markers can be unit-tested without rendering. The calendar component then only renders that model.

## Complexity Tracking

No constitution violations. Nothing to track.
