---

description: "Task list for A4-CR-4: Accessible schedule and request progress"
---

# Tasks: Accessible Schedule and Request Progress (A4-CR-4)

**Input**: Design documents from `specs/001-accessible-schedule-progress/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/ui-accessibility-contract.md](contracts/ui-accessibility-contract.md), [quickstart.md](quickstart.md)

**Tests**: Included. The spec's acceptance criteria name automated checks (AC-1, AC-2, AC-5), and plan.md lists in-repo test files that mirror them.

**Organization**: Tasks are grouped by user story (US1 to US5 in spec.md), so each story can be built and checked on its own. All paths are relative to the repository root. The app lives in `frontend/`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: the user story the task belongs to (US1 to US5)

**Rules that apply to every task**:

- Do not change any file under `frontend/src/domain/` except the new `calendarDays.ts`.
- Do not edit any existing test file.
- Every new piece of user-visible or spoken text goes in `frontend/src/copy/strings.ts`. It must use the same words for both parents and none of: late, unreliable, failed, ignored, refused, missed, no-show (product FR-012).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Tooling the tests and checks need.

- [X] T001 Add `axe-core` (4.x) as a devDependency in `frontend/package.json` (`npm install -D axe-core@^4`). It is used only by tests.
- [X] T002 [P] Write a local browser-check script, `a4-browser-checks.mjs`, in the session scratchpad (outside the repo, not committed). It uses `puppeteer-core` with the installed Google Chrome against `vite preview`, and repeats the group's checks (research.md R10):
  - `Page.setFontSizes` at 16 and 32 px, and the four font-size ratios (calendar day "21", request reason text, first History entry, "Next exchange:" line)
  - sideways scroll at 375 px
  - the Accept button's top position at 375×812
  - page scroll at 1440×900 and 1366×768
  - axe-core at 1440×900 and 375×812, counting serious and critical nodes
  - greyscale and deuteranopia screenshots

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared copy, the day model, and test data that every story uses.

**⚠️ CRITICAL**: No user-story work starts until this phase is complete.

- [X] T003 Add these neutral strings to `frontend/src/copy/strings.ts`:
  - `parentsTime(parent)` already exists; reuse it
  - `weekdayFull(index)` → "Monday" … "Sunday" (Monday first)
  - `weekdayShort(index)` → "Mo" … "Su"
  - `parentCode(parent)` → "M" or "J"
  - `markerWord(marker)` → "exchange", "change proposed", "agreed change", "today"
  - `markerCode(marker)` → "E", "P", "A" (no code for today)
  - `calendarDayName(label, parent, markers)` → `<label>, <Parent>'s time[, marker words…]`
  - `calendarDayDetails(parent, markers)` → `<Parent>'s time[, marker words…]`
  - `openDay(label)` → `Open <label>`
  - `todayLegend(label)` → `Today: <label>`
  - `requestProgressLabel()` → "Progress of this request"
- [X] T004 Create `frontend/src/domain/calendarDays.ts`, exporting the types `CalendarMarker = "exchange" | "pending" | "agreed" | "today"` and `CalendarDay`, as in data-model.md. It also exports `buildCalendarMonth(monthStartUtc: Date, rows: ScheduleRow[], now: Date): (CalendarDay | null)[][]`, which returns weeks of 7 cells, Monday first, with `null` padding. Rules, taken verbatim from data-model.md:
  - `whose` = "the parent whose time begins at the last schedule entry starting at or before 12:00 UTC that day. Before the first entry, Melissa"
  - `markers` "has no duplicates and is always in the order" `exchange`, `pending`, `agreed`, `today`
  - `entryId` = the id of the entry starting that day

  Move the existing rules out of `CustodyCalendar.tsx` without changing them.
- [X] T005 [P] Create the shared AC-1 fixture `frontend/tests/app/a4cr4Fixtures.ts`. It exports `setupAc1Data()`, which:
  1. resets demo data (`localStorage.clear()`, `_resetLog`, `_resetOfflineQueue`, `_resetScheduleEntries`, `_resetAppSeed`, then `setScheduleEntries(buildMockSchedule())`, `resetDemoData()`)
  2. with server time `2026-11-16T09:00:00.000Z`, creates a request from Jason on `weekend-1-pickup`, proposed `2026-11-20T17:00:00.000Z`, and has Melissa accept it
  3. creates a request from Jason on `weekend-1-dropoff`, proposed `2026-11-22T19:00:00.000Z`, and leaves it pending

  It also exports `setupPendingFrom(proposer)`, a single pending request on `weekend-1-pickup` (used by AC-2, AC-4 and AC-5).

  Both helpers end with `saveState()`, so the first render of `App` (`ensureSeeded` → `loadState()`) loads this data instead of resetting it.
- [X] T006 [P] Write unit tests in `frontend/tests/domain/a4-cr4-calendar-days.test.ts` for `buildCalendarMonth`, using the AC-1 data:
  - November 2026 has 6 weeks and 30 days, with the first row starting with 6 `null`s
  - Fri 20 = Melissa with markers [exchange, agreed]
  - Sat 21 = Jason with []
  - Sun 22 = Jason with [exchange, pending]
  - Mon 16 = Melissa with [today]
  - every other day = Melissa with []
  - `strings.calendarDayName` produces identical text for both viewers and contains no banned word

**Checkpoint**: The day model and copy exist and their tests pass. The UI is still unchanged.

---

## Phase 3: User Story 1 - Screen-reader user reads the calendar day by day (Priority: P1) 🎯 MVP

**Goal**: Every November day is announced with its weekday and date, whose time it is, and each marker that applies (AC-1).

**Independent Test**: `frontend/tests/app/a4-cr4-calendar-names.test.tsx` renders `App` with the AC-1 data, as Melissa and as Jason, and finds 30 of 30 days whose element name holds the date, the correct parent and the right markers.

### Tests for User Story 1

- [X] T007 [US1] Write the AC-1 mirror test in `frontend/tests/app/a4-cr4-calendar-names.test.tsx`. For each viewer (Melissa, then Jason, switching with the "Jason" button):
  1. render `<App />` after `setupAc1Data()`
  2. collect `computeAccessibleName(el)` from `dom-accessibility-api` for every element in the document
  3. count a November day as passing when some name contains:
     - its `formatDateOnly` label
     - "Jason's time" on 21 and 22 Nov, or "Melissa's time" on every other day
     - "exchange" on 20 and 22 Nov
     - "agreed" on 20 Nov
     - "proposed" on 22 Nov
     - "today" on 16 Nov

  Expect 30 passing days for each viewer. Also assert that buttons "Open Fri 20 Nov" and "Open Sun 22 Nov" still exist, and that clicking "Open Sun 22 Nov" sets `aria-pressed="true"` and shows that exchange in the Selected exchange panel. The test must fail before T008 to T010.

### Implementation for User Story 1

- [X] T008 [US1] Rewrite the grid in `frontend/src/app/CustodyCalendar.tsx` as an ARIA table, using `buildCalendarMonth` (contract C1):
  - container `role="table"` with `aria-labelledby` pointing to the month label's id (`useId`)
  - month label with `aria-live="polite"`
  - a header `role="row"` of 7 `role="columnheader"` cells, each showing `strings.weekdayShort(i)` with `aria-hidden` plus visually hidden `strings.weekdayFull(i)`
  - one `role="row"` per week of `role="cell"` items; `null` gives an empty `role="cell"`
- [X] T009 [US1] In `frontend/src/app/CustodyCalendar.tsx`, render each day's text (contract C2):
  - **Non-exchange day**: the cell (keeping the classes `calendar__day calendar__day--<parent>` and the today class) contains a `.visually-hidden` span with `strings.calendarDayName(...)` and an `aria-hidden` `.calendar__date` span holding only the day number.
  - **Exchange day**: the cell contains the existing `<button>` (same classes, `aria-pressed`, `onClick`). Remove `aria-label` from the button. Its content becomes a `.visually-hidden` span with `strings.openDay(label)` and the `aria-hidden` `.calendar__date` span. Inside the cell, add a sibling `.visually-hidden` span with `id` and `strings.calendarDayDetails(...)`, and point the button's `aria-describedby` at it.
  - **Classes**: on an exchange day, the `role="cell"` wrapper is a plain `.calendar__cell`, and the button keeps all the day classes (`calendar__day`, parent, today, exchange, pending, agreed, button, selected). On any other day, the `role="cell"` element itself carries the day classes.
- [X] T010 [US1] Update the calendar layout in `frontend/src/index.css`:
  - `.calendar__grid` becomes a flex column with a 4px gap
  - new `.calendar__row` = `display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px`
  - the header row stays at natural height
  - on desktop, week rows use `flex: 1 1 0; min-height: 0` and cells fill the row height, replacing the old `grid-auto-rows` rule
  - exchange-day cells hold a button that fills the cell (`width: 100%; height: 100%`)
  - `.calendar__date` inherits size

**Checkpoint**: T007 passes, and the existing tests in `frontend/tests/app/app.test.tsx` and `t084-t085-review-fixes.test.tsx` pass unmodified.

---

## Phase 4: User Story 2 - Parent who cannot tell colours apart (Priority: P1)

**Goal**: Whose time each day is, and the exchange, proposed and agreed markers, are visible as text, and today is named in the legend. The colours stay (AC-3).

**Independent Test**: With the AC-1 data, the visible text of the cells for 20, 21 and 22 Nov shows M with E and A, J, and J with E and P. The legend explains every code and shows "Today: Mon 16 Nov". Delivery and read lines are visible as text on Jason's card.

### Tests for User Story 2

- [X] T011 [US2] Add a `describe("visible codes (AC-3)")` block to `frontend/tests/app/a4-cr4-calendar-names.test.tsx`. It checks that:
  - the `aria-hidden` code row of the cell for Sat 21 has text "J"
  - Fri 20 has "M", "E", "A"
  - Sun 22 has "J", "E", "P"
  - the legend contains "M", "Melissa's time", "J", "Jason's time", "E", "Exchange", "P", "Change proposed", "A", "Agreed change" and "Today: Mon 16 Nov"
  - with `setupPendingFrom("Jason")`, after Melissa opens details, Jason's card shows text matching `/^Delivered \d\d:\d\d$/` and `/^Read \d\d:\d\d$/`

### Implementation for User Story 2

- [X] T012 [US2] In `frontend/src/app/CustodyCalendar.tsx`, add the code row inside each day (both button and non-button) after `.calendar__date`. It is an `aria-hidden` `<span className="calendar__codes">` holding a `.calendar__code calendar__code--who` span with `strings.parentCode(whose)`, then one `.calendar__chip calendar__chip--<marker>` span with `strings.markerCode(m)` for each marker except `today` (contract C3).
- [X] T013 [US2] In `frontend/src/app/CustodyCalendar.tsx`, update the legend:
  - keep the avatars, and add a `.calendar__code` sample "M" or "J" before each `strings.parentsTime`
  - keep each `legend-dot`, and add a `.calendar__chip--<marker>` sample containing its code after the dot, before `strings.calendarExchange()`, `calendarPending()` and `calendarChange()`
  - when the shown month contains server-today, add `.legend-ring` with `strings.todayLegend(formatDateOnly(now))`
- [X] T014 [US2] In `frontend/src/index.css`, style the codes:
  - `.calendar__day` becomes `display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px`
  - `.calendar__codes` = `display: flex; flex-wrap: wrap; justify-content: center; gap: 2px; font-size: 0.625rem; line-height: 1.1`
  - `.calendar__chip` = a small pill with 1px border and padding `0 0.25em`, font-weight 700
  - chip colours, each using its marker's dot colour as the border:
    - `--exchange`: background `--accent-soft`, border `--accent`, text `#4b4bc4`
    - `--pending`: background `--amber-soft`, border `--amber`, text `#7d5512`
    - `--agreed`: background `--ok-soft`, border `--ok`, text `#1f7a55`
  - **keep** the `::before`/`::after` dot rules unchanged (A4-FR-03). Add `padding: 9px 4px` to `.calendar__day`, so the code row never overlaps the top-corner dots or the bottom dot
  - give `.calendar__day--selected .calendar__code--who` a white colour
  - `.legend-ring` = a 12px rounded swatch with `box-shadow: inset 0 0 0 2px var(--accent)`

**Checkpoint**: T011 passes, and the calendar still shows the parent colours, the marker dots, today's ring and the selected state.

---

## Phase 5: User Story 3 - Parent with large text (Priority: P2)

**Goal**: At a 32 px default text size, the calendar, cards, History and "Next exchange:" text render at 2.0 times their size, with no sideways scrolling at 375 px. At 16 px, nothing changes (AC-2).

**Independent Test**: The scratchpad script (T002) reports a smallest ratio of 2.0 or more at least 1.75, no sideways scroll at 375 px at 16 and 32 px, the Accept button top at or above 838 px, and no page scroll at 1440×900 or 1366×768 at 16 px.

- [X] T015 [US3] In `frontend/src/index.css`, convert text sizing (research.md R4):
  - `:root` loses the `15px` font shorthand and keeps the font family, `color` and `color-scheme`
  - `body` gets `font: 0.9375rem/1.45 "Inter Variable", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`
  - every `font-size: Npx` in the file becomes `N/16 rem`: 11→0.6875, 11.5→0.71875, 12→0.75, 12.5→0.78125, 13→0.8125, 14→0.875, 15→0.9375, 17→1.0625, 18→1.125
  - the `.notice-gauge__text` SVG size stays as it is (decorative, `aria-hidden`)
- [X] T016 [US3] In `frontend/src/index.css`, change the media queries (research.md R5):
  - `(min-width: 1024px)` → `(min-width: 64em)`
  - `(min-width: 1024px) and (max-width: 1279px)` → `(min-width: 64em) and (max-width: 79.99em)`
  - `(max-width: 1023px)` → `(max-width: 63.99em)`
  - `(max-width: 560px)` → `(max-width: 35em)`
- [X] T017 [US3] In `frontend/src/index.css`, add the wrapping rules (research.md R6):
  - `.calendar__day` on phones: `aspect-ratio: auto; min-height: 2.6em` (keep `min-height: 32px` for buttons)
  - inside the phone media query: `.chip`, `.upcoming__item` and `.viewing-as__current` get `white-space: normal`
  - `.card-grid` columns become `minmax(min(320px, 100%), 1fr)`
  - add `overflow-wrap: anywhere` to `.request-card`, `.timeline-item`, `.hero__body` and `.calendar__day`
  - `.calendar__weekday` stays centred
- [X] T018 [US3] Run `npm run build && npx vite preview` in `frontend/`, then run the scratchpad script (T002). Fix `frontend/src/index.css` until the smallest ratio is ≥1.75 (target 2.0), there is no sideways scroll at 375 px at 16 and 32 px, the Accept button top is ≤838 px at 375×812 and 16 px, and there is no page scroll at 1440×900 and 1366×768 at 16 px.

**Checkpoint**: The AC-2 numbers are met, and the 16 px layout is unchanged.

---

## Phase 6: User Story 4 - VoiceOver user finds the weekend, reaches a request, checks delivery and accepts (Priority: P2)

**Goal**: A screen-reader user can reach Melissa's request, hear whether it was delivered, and accept it with Accept then Confirm, without losing focus (AC-4).

**Independent Test**: `frontend/tests/app/a4-cr4-request-card-a11y.test.tsx` passes. A manual VoiceOver run following quickstart.md §4 completes all 4 tasks.

### Tests for User Story 4

- [X] T019 [US4] Write `frontend/tests/app/a4-cr4-request-card-a11y.test.tsx`, using `setupPendingFrom("Melissa")` and `<App />` as Jason. It checks that:
  - an `article` named like `/Melissa proposed .* — /` exists inside the Requests panel
  - `getByRole("button", { name: "Open details" })` has an accessible description equal to the summary
  - clicking it focuses the element named "Progress of this request", which contains `/Delivered \d\d:\d\d/`, and the read is recorded in History ("Read by Jason")
  - clicking "Accept" focuses "Confirm", and clicking "Confirm" makes the status "Agreed", which is still two clicks
  - clicking "Decline" focuses the "Reason" input
  - clicking "Cancel" returns focus to "Decline"

### Implementation for User Story 4

- [X] T020 [US4] In `frontend/src/app/RequestCard.tsx`:
  - change the root `<div>` to `<article>`, keeping `className` and `data-testid`
  - add `aria-labelledby={summaryId}`, generating `summaryId` with `useId()` and setting it as the `id` of `.request-card__summary`
  - give the "Open details" button `aria-describedby={summaryId}`, keeping its visible text exactly "Open details"
- [X] T021 [US4] In `frontend/src/app/RequestCard.tsx`, add focus management with refs and `useEffect`:
  - `progressRef` on `ul.request-card__timestamps`, with `tabIndex={-1}` and `aria-label={strings.requestProgressLabel()}`. After `openDetails()` sets `detailsOpen`, focus it (only when opened by the user, not on the initial render)
  - when `step` becomes "accepting", focus the Confirm button
  - when it becomes "declining", focus the Reason input
  - when Cancel returns to "idle", focus the button that started the step (Accept or Decline)

  Keep `openDetails()`'s read recording, and all `respond`, `markRead` and other domain calls, exactly as they are.

**Checkpoint**: T019 passes, and `respond-flow.test.tsx`, `requestCard.test.tsx` and `t084-t085-review-fixes.test.tsx` pass unmodified.

---

## Phase 7: User Story 5 - Automated WCAG audit of the first screen (Priority: P3)

**Goal**: 0 serious or critical axe violations on the first screen at 1440×900 and 375×812, with the parents' colours still distinct and equally prominent (AC-5).

**Independent Test**: `frontend/tests/app/a4-cr4-axe.test.tsx` reports 0 serious or critical violations in jsdom. The scratchpad script reports 0 serious or critical nodes at both sizes in Chrome.

### Tests for User Story 5

- [X] T022 [P] [US5] Write `frontend/tests/app/a4-cr4-axe.test.tsx`. With `setupPendingFrom("Jason")`, render `<App />` as Melissa, then run `axe.run(document.body, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] }, rules: { "color-contrast": { enabled: false } } })` (jsdom has no layout). Expect no violation with impact "serious" or "critical", and print the rule ids on failure. Repeat with the AC-1 data as Jason.

### Implementation for User Story 5

- [X] T023 [US5] In `frontend/src/index.css`, apply the contrast fixes (research.md R7):
  - `--ink-faint: #5f667a`
  - `--ok: #1f7a55`
  - `--off: #a3443a`
  - every `#9a6a17` text colour → `#7d5512`
  - delete `opacity: 0.72` from `.calendar__day:not(.calendar__day--button)`, keeping `font-weight: 500`
  - keep `--melissa`, `--jason`, `--melissa-soft`, `--jason-soft` and the day text colours `#9a4a39` and `#1d6f66` unchanged, so both parents stay equally prominent
- [X] T024 [US5] In `frontend/src/app/App.tsx`, make the scrollable panel bodies focusable (research.md R9): add `tabIndex={0}` to the `.card__body` divs of Requests, Selected exchange and History. Give each `role="group"` (not `region`, which would duplicate the `<section>` landmark) and `aria-labelledby` pointing to its panel heading id (`requests-title`, `exchange-title`, `history-title`).
- [X] T025 [US5] Run the scratchpad script's axe step (T002) against `vite preview` at 1440×900 and 375×812, as Melissa with one pending request from Jason. Fix every serious or critical node in the relevant `frontend/src/` file until both counts are 0.

**Checkpoint**: T022 passes, and the browser axe counts are 0 and 0.

---

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T026 [P] Update the doc comments in `frontend/src/app/CustodyCalendar.tsx` and `frontend/src/app/RequestCard.tsx`, citing A4-CR-4 and the A4-FR numbers they implement.
- [X] T027 Run the scratchpad script's screenshot step (T002), with greyscale and deuteranopia at 1440×900 and 375×812, as Jason with the AC-1 data after Melissa opened Jason's request. Confirm the five AC-3 questions can be answered from visible text.
- [X] T028 From `frontend/`, run `npm test -- --run`, `npm run build` and `npm run lint`, and fix any failure without editing existing tests.
- [X] T029 Mark all tasks complete in `specs/001-accessible-schedule-progress/tasks.md`, then stage and commit all changes.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: none. T001 and T002 can run in parallel.
- **Foundational (Phase 2)**: T003, then T004; T005 and T006 can run in parallel after T004. All of Phase 2 blocks the user stories.
- **US1 (Phase 3)**: depends on Phase 2. This is the MVP.
- **US2 (Phase 4)**: depends on US1. It adds to the same calendar markup from T008 and T009.
- **US3 (Phase 5)**: depends on Phase 2. T015 to T017 edit `index.css`, so run them after T010 and T014 to avoid edit conflicts. T018 needs US1 and US2 in place to measure the final calendar.
- **US4 (Phase 6)**: depends only on Phase 2 (`strings.requestProgressLabel`). It is independent of the calendar stories.
- **US5 (Phase 7)**: T022 can be written any time after T001 and T005. T023 edits `index.css`, so run it after T017. T025 needs all the stories in place.
- **Polish (Phase 8)**: after all the stories.

### Story completion order

Phase 2 → US1 → US2 → US3 → US5. US4 can run in parallel with US1 to US3.

### Parallel opportunities

- T001 ∥ T002
- T005 ∥ T006
- US4 (T019 to T021, in `RequestCard.tsx`) ∥ US1 and US2 (in `CustodyCalendar.tsx`)
- T022 (new test file) ∥ any implementation task
- T026 ∥ T027

## Parallel Example: User Story 4 alongside User Story 1

```text
Task: "T019 [US4] Write request-card a11y test in frontend/tests/app/a4-cr4-request-card-a11y.test.tsx"
Task: "T007 [US1] Write AC-1 mirror test in frontend/tests/app/a4-cr4-calendar-names.test.tsx"
Task: "T020 [US4] article + describedby in frontend/src/app/RequestCard.tsx"
Task: "T008 [US1] ARIA table in frontend/src/app/CustodyCalendar.tsx"
```

## Implementation Strategy

### MVP first (User Story 1)

1. Complete Phase 1 and Phase 2.
2. Complete US1 (T007 to T010). Every calendar day is then announced in full, which delivers AC-1 on its own.
3. Stop and check that T007 passes and the existing tests pass.

### Incremental delivery

1. US2: visible codes, which deliver AC-3.
2. US3: scalable text, which delivers AC-2.
3. US4: card focus flow, which delivers AC-4.
4. US5: contrast and audit, which deliver AC-5.
5. Polish, then the full test, build and lint run, then commit.
