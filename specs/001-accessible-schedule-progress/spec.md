# Feature Specification: Accessible Schedule and Request Progress (A4-CR-4)

**Feature Branch**: `a4-discarded-samarth`

**Created**: 2026-11-28

**Status**: Approved

**Input**: Change request A4-CR-4 from Ruth, family mediator: "Some parents I work with read their phones with very large text or have the screen read aloud to them. In this app, whose weekend it is and how far a message got seem to come across mostly through colours and little pictures." Stated reason: a parent who cannot follow the calendar or the delivery steps cannot check the record, and a record that only one parent can read is not neutral evidence in mediation.

**Refined requirement**: THE SYSTEM SHALL let a parent who uses a screen reader, cannot tell colours apart, or sets a text size of up to twice the default, read whose time each calendar day is, which days hold an exchange, a proposed change or an agreed change, and how far each request got, without relying on colour or pictures, meeting WCAG 2.1 Level AA success criteria 1.1.1, 1.3.1, 1.4.1, 1.4.3, 1.4.4 and 4.1.2 for the calendar, the request cards and History.

> **Numbering note**: The requirements in this spec are numbered **A4-FR-xx**. References written as **product FR-001, FR-006, FR-009, FR-011, FR-012** mean the app's existing requirements, which this change must keep:
> - **FR-001**: the court-plan entry stays visible next to any change.
> - **FR-006**: a parent can accept or decline in two actions from the first screen.
> - **FR-009**: delivery and read times are shown on the request card.
> - **FR-011**: requests, delivery and responses are recorded.
> - **FR-012**: both parents see the same words, and none of the banned words (late, unreliable, failed, ignored, refused, missed, no-show) appear.

**Shared test data**: Every scenario and success criterion uses the same starting state: the built-in demo data after "Reset demo data", server time Mon 16 Nov 2026 09:00, with November 2026 shown. Each acceptance criterion adds its own requests on top of that. The group keeps the acceptance checks (`docs/a4/checks/ac1-calendar-names.test.tsx` and `docs/a4/checks/browser-checks.mjs`) outside the code under test. This change does not write or edit them.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Screen-reader user reads the calendar day by day (Priority: P1)

A parent who listens to the screen moves through the November 2026 calendar one day at a time. For every day, they hear:

- the weekday and date
- whose time the day is
- each marker that applies: exchange, change proposed, agreed change, today

They can then open an exchange day and hear its details next to the calendar.

**Why this priority**: The calendar is the core of the record. If a parent cannot tell whose time a day is, they cannot check the schedule at all. This story covers AC-1 and the calendar half of AC-4.

**Independent Test**: Render the app with the shared test data, plus one agreed change to the Fri 20 Nov exchange (moved to 17:00) and one pending request for the Sun 22 Nov exchange (proposed 19:00). Then read the accessible name of every one of the 30 November days, as each parent, at phone (375×812) and laptop (1440×900) sizes.

**Acceptance Scenarios**:

1. **Given** the AC-1 data and November 2026 shown, **When** a screen reader reaches Sat 21 Nov, **Then** it announces "Sat 21 Nov" and "Jason's time".
2. **Given** the AC-1 data, **When** a screen reader reaches Fri 20 Nov, **Then** it announces the weekday and date, "Melissa's time", "exchange" and "agreed".
3. **Given** the AC-1 data, **When** a screen reader reaches Sun 22 Nov, **Then** it announces the weekday and date, "Jason's time", "exchange" and "proposed".
4. **Given** server time Mon 16 Nov 2026, **When** a screen reader reaches Mon 16 Nov, **Then** it announces the weekday and date, "Melissa's time" and "today".
5. **Given** any other November day, **When** a screen reader reaches it, **Then** it announces the weekday and date and "Melissa's time", and no exchange, proposed, agreed or today marker.
6. **Given** a parent using a keyboard or a screen reader on an exchange day, **When** they activate it, **Then** that exchange opens in the panel next to the calendar in one action, the same as a mouse click today.
7. **Given** Jason is viewing, and **Given** Melissa is viewing, **When** each reads the same day, **Then** both hear exactly the same words (product FR-012).

---

### User Story 2 - Parent who cannot tell colours apart reads the schedule and a request's progress (Priority: P1)

A parent sees the screen without colour: in greyscale, or as someone with deuteranopia sees it. Without hovering for tooltips, they can still answer:

1. Whose time is Sat 21 Nov?
2. Which day has a proposed change?
3. Which day has an agreed change?
4. Has Jason's request been delivered?
5. Has it been read?

**Why this priority**: A parent who cannot see the colours cannot check the record, so the record is no longer neutral evidence. This story covers AC-3.

**Independent Test**: Use the AC-1 data, and let Melissa open the details of Jason's pending request. View the screen as Jason at 1440×900 and 375×812, using greyscale and deuteranopia screenshots. A teammate who did not build the change answers the five questions from the screenshots and the page alone.

**Acceptance Scenarios**:

1. **Given** the screen is in greyscale, **When** a parent looks at Sat 21 Nov, **Then** visible text, not colour alone, tells them it is Jason's time.
2. **Given** the screen is shown as with deuteranopia, **When** a parent looks for the proposed change, **Then** visible text identifies Sun 22 Nov as the day with a change proposed.
3. **Given** either filter, **When** a parent looks for the agreed change, **Then** visible text identifies Fri 20 Nov as the day with an agreed change. The original court-plan entry is still visible next to the agreed change (product FR-001).
4. **Given** Melissa has opened the details of Jason's request, **When** Jason looks at his request card, **Then** the card shows "Delivered …" and "Read …" as text, each with its time (product FR-009).
5. **Given** full colour vision, **When** a parent looks at the calendar, **Then** every existing colour, avatar and marker is still there. The new text sits beside them and replaces nothing.

---

### User Story 3 - Parent with large text reads the calendar, requests, History and next exchange (Priority: P2)

A parent sets the browser's default text size to 32 px, twice the 16 px default. The calendar, the request cards, History and the "Next exchange:" line all grow with it. On a 375 px wide phone the page never scrolls sideways, and the parent can still accept or decline a request in two actions.

**Why this priority**: Large text is the most common setting among the parents Ruth describes. It ranks below the P1 stories because, without it, part of the screen stays readable; without the P1 stories, some information cannot be read at all. This story covers AC-2.

**Independent Test**: As Melissa, with one pending request from Jason, at 375×812, measure the size of four texts at the 16 px and the 32 px default text size:

- the calendar day "21"
- the card text holding the request reason
- the first History entry
- the "Next exchange:" line

Then check for sideways scrolling.

**Acceptance Scenarios**:

1. **Given** the default text size is 32 px, **When** the four measured texts render, **Then** each is at least 1.75 times its size at 16 px. The target is 2.0 times.
2. **Given** the default text size is 32 px at 375 px width, **When** the page renders, **Then** it does not scroll sideways.
3. **Given** the default text size is 16 px, **When** the page renders, **Then** text sizes and layout match the current version.
4. **Given** the default text size is 16 px on a 375×812 phone, **When** a request is waiting, **Then** the Accept button starts no lower than 838 px from the top, as in V2.
5. **Given** the default text size is 16 px on a 1440×900 or 1366×768 laptop, **When** the page renders, **Then** the page itself does not scroll. Its panels may scroll inside.
6. **Given** either text size, **When** Melissa responds to Jason's request, **Then** she can accept or decline in two actions from the first screen (product FR-006).

---

### User Story 4 - VoiceOver user finds the weekend, reaches a request, checks delivery and accepts (Priority: P2)

A parent uses VoiceOver in Safari on a Mac without looking at the screen. They complete four tasks:

1. Find out whose time Fri 20, Sat 21 and Sun 22 Nov are.
2. Reach Melissa's waiting request.
3. Find out whether it was delivered.
4. Accept it with Accept, then Confirm.

**Why this priority**: This story is an end-to-end check that P1 delivered something usable. It needs User Story 1 in place first. It covers AC-4.

**Independent Test**: As Jason, with a pending request from Melissa for the Fri 20 Nov exchange, in Safari at 1440×900, a teammate completes the four tasks using only VoiceOver keys while a tester times them.

**Acceptance Scenarios**:

1. **Given** VoiceOver is on, **When** the parent moves to the Schedule calendar, **Then** VoiceOver speaks whose time Fri 20, Sat 21 and Sun 22 Nov are.
2. **Given** VoiceOver is on, **When** the parent moves by heading or landmark, **Then** they can reach the Requests area and Melissa's waiting request.
3. **Given** they have reached the request, **When** they open its details, **Then** VoiceOver speaks its delivery state, for example "Delivered" with the time or "Waiting to be delivered". Opening the details records the read exactly as it does today (product FR-009, FR-011).
4. **Given** they have reached the request, **When** they activate Accept and then Confirm, **Then** the request is accepted, recorded, and shown exactly as before (product FR-006, FR-011).

---

### User Story 5 - Automated WCAG audit of the first screen (Priority: P3)

An automated accessibility audit checks the first screen against WCAG 2.1 A and AA rules and finds no serious or critical violations.

**Why this priority**: This is a broad safety net that catches contrast, naming and structure problems the other stories might miss. It covers AC-5.

**Independent Test**: As Melissa, with one pending request from Jason, at 1440×900 and 375×812, run an automated WCAG 2.1 A/AA audit on the first screen. Count the violations rated serious or critical.

**Acceptance Scenarios**:

1. **Given** the first screen at 1440×900, **When** the audit runs, **Then** it reports 0 serious or critical violations.
2. **Given** the first screen at 375×812, **When** the audit runs, **Then** it reports 0 serious or critical violations.
3. **Given** text colours change to meet contrast, **When** both parents' colours are compared, **Then** they are still distinct and equally prominent, so neither parent looks more important.

---

### Edge Cases

- **A day with several markers**: Fri 20 Nov is an exchange, an agreed change and Melissa's time all at once. The day's announced name and its on-screen text include every marker that applies, in a fixed order, and the date, the parent and the markers all fit in the cell.
- **Today is also an exchange day**: both "today" and "exchange" are given; neither replaces the other.
- **Agreed change on a day without a court-plan exchange**: the day still shows "agreed change", whether or not the agreed time moves the exchange onto a different calendar day.
- **A day that is not an exchange day**: it is not clickable, but its date and whose time it is can still be read by a screen reader.
- **The parent shows another month**: every day in that month follows the same rules, and the month name is announced when it changes.
- **Two-line day text at 32 px on a 375 px phone**: the text wraps or is shortened inside the cell, and the page never scrolls sideways. Full words always stay in the name a screen reader announces.
- **A queued request ("Saved on this device, not sent yet")**: its progress is already given as text and stays unchanged.
- **Delivery has not happened yet**: the card says "Waiting to be delivered" as text, not as an icon or colour alone.
- **Decorative pictures (avatars, the notice gauge)**: screen readers skip them, and the same information is always in nearby text.
- **Neutral wording**: all new labels use the same words for both parents and avoid the banned words (product FR-012).

## Requirements *(mandatory)*

### Functional Requirements

**Calendar: text for everything shown by colour, picture or dot**

- **A4-FR-01**: Each day of the calendar MUST have an accessible name that contains:
  - its short weekday and date, for example "Sat 21 Nov"
  - whose time it is, in the form "<Parent>'s time"
  - each marker that applies: "exchange", "change proposed", "agreed change", "today"
- **A4-FR-02**: Whose time each day is, and every marker on a day (exchange, change proposed, agreed change, today), MUST also appear as visible text on screen. The text must be readable without colour and without hovering, at both phone and laptop sizes, including at 375 px width.
- **A4-FR-03**: The calendar MUST keep its current colours, avatars, dots, layout and legend. The new text is added beside them and removes nothing.
- **A4-FR-04**: Choosing an exchange day MUST still open that exchange in the panel next to the calendar in one action, by mouse, touch, keyboard or screen reader. The selected day MUST be reported as selected to assistive technology.
- **A4-FR-05**: Day names and markers MUST use the same words whichever parent is viewing, and MUST NOT contain any of the banned words (product FR-012).
- **A4-FR-06**: The calendar MUST be exposed with structure assistive technology can navigate: a labelled region, the month name, the weekday headings and the days in order. Its controls (previous month, next month, day buttons) MUST expose a name, a role and their state.

**Request cards and History: progress as text**

- **A4-FR-07**: A request's progress MUST be given as text on the card and be reachable by a screen reader. This covers its status, notice, and the "Delivered", "Read", "Not delivered" and "Waiting to be delivered" steps with their times. Pictures and colour MUST NOT be the only carrier of any of this.
- **A4-FR-08**: Each History entry MUST state in text who did what and when. Avatars and other pictures that only repeat nearby text MUST be hidden from screen readers. Any picture that carries information MUST have a text alternative.
- **A4-FR-09**: The request card's details, delivery and read times, the original court-plan entry next to an agreed change, and the Accept → Confirm and Decline → Confirm flows MUST behave and be recorded exactly as before (product FR-001, FR-006, FR-009, FR-011).

**Text size**

- **A4-FR-10**: Text in the calendar, the request cards, History and the "Next exchange:" line MUST scale with the default text size set in the browser. At 32 px it MUST render at least 1.75 times its 16 px size; the target is 2.0 times.
- **A4-FR-11**: At the 16 px default, text sizes and layout MUST stay as they are today. This includes the Accept button on a waiting request starting no lower than 838 px from the top on a 375×812 phone, and the page itself not scrolling on 1440×900 and 1366×768 laptops.
- **A4-FR-12**: At any default text size up to 32 px, the page MUST NOT scroll sideways at 375 px width, and all content and controls MUST stay available.

**Contrast and audit**

- **A4-FR-13**: Text in the calendar, the request cards, History and the rest of the first screen MUST meet the WCAG 2.1 AA contrast ratio: at least 4.5:1, or 3:1 for large text.
- **A4-FR-14**: Melissa's and Jason's colours MUST stay distinct from each other and equally prominent after any contrast fix.
- **A4-FR-15**: The first screen MUST have no serious or critical WCAG 2.1 A/AA violations in an automated audit, at 1440×900 and 375×812.
- **A4-FR-16**: All existing automated tests MUST still pass.

### Key Entities

- **Calendar day**: a date in the shown month. Its attributes are its weekday and date, whose time it is (Melissa or Jason, from the court plan and agreed changes), and its markers (exchange, change proposed, agreed change, today). Each attribute is shown by colour or symbol and also by text.
- **Request progress**: the steps a change request goes through, each with a server time:
  - written
  - received by server
  - delivered, or not delivered
  - read
  - accepted, declined, withdrawn or lapsed

  Each step is shown as text on the request card.
- **History entry**: one event in the shared record: who did what, and when.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001 (AC-1)**: 30 of 30 November 2026 days have an announced name with:
  - the weekday and date
  - the correct parent: "Jason's time" on 21 and 22 Nov, "Melissa's time" on every other day
  - every marker that applies: "exchange" on 20 and 22 Nov, "agreed" on 20 Nov, "proposed" on 22 Nov, "today" on 16 Nov

  This holds for both parents at phone and laptop sizes. The minimum acceptable result is 30 of 30.
- **SC-002 (AC-2)**: At a 32 px default text size, each of the four measured texts is at least 1.75 times its 16 px size (target 2.0), and the page does not scroll sideways at 375 px.
- **SC-003 (AC-3)**: A teammate who did not build the change answers 5 of 5 questions correctly from greyscale views and 5 of 5 from deuteranopia views, at laptop and phone sizes, without hovering.
- **SC-004 (AC-4)**: A teammate using only VoiceOver completes 4 of 4 tasks. The target is within 3 minutes; the minimum is 4 of 4 with no time limit.
- **SC-005 (AC-5)**: An automated WCAG 2.1 A/AA audit of the first screen finds 0 serious or critical violations at both 1440×900 and 375×812.
- **SC-006 (boundaries)**: At the 16 px default, none of these get worse:
  - Accepting or declining still takes two actions from the first screen.
  - On a 375×812 phone, the Accept button starts no lower than 838 px from the top.
  - On 1440×900 and 1366×768 laptops, the page itself does not scroll.
  - The calendar keeps its colours and layout.
  - All existing automated tests pass.

## Assumptions

- **Who is viewing**: "Either parent" means the app's existing "Viewing as" switch between Melissa and Jason. Nothing about accounts or sign-in changes.
- **Whose time each day is**: the schedule logic already decides whose time each day is. This change only exposes that decision as text and does not change it. With the AC-1 data, that gives "Melissa's time" on Fri 20 Nov (the handover is in the evening) and "Jason's time" on Sat 21 and Sun 22 Nov.
- **Laptop no-scroll rule**: "The page itself does not scroll" on 1440×900 and 1366×768 laptops applies at the 16 px default. At larger text sizes the laptop page may scroll vertically, but never sideways.
- **Marker wording**: the calendar's names use words that contain the terms the AC-1 check looks for: "exchange", "change proposed" (contains "proposed"), "agreed change" (contains "agreed") and "today". These words match the existing legend.
- **Visible text in small cells**: short text inside a day cell is acceptable, for example a parent's initial or name plus marker words, as long as:
  - a visible key or legend explains it on the same screen
  - the full words are in the announced name

  The exact visual form is a planning decision.
- **Opening details records a read**: when a responder opens a request's details, the read is recorded, as it is today. This change does not alter that behaviour; it only makes the "Open details" control and the resulting steps reachable by screen reader.
- **Scope**: the change covers the first screen: the Schedule calendar, the selected-exchange panel, request cards, History, the "Next exchange:" line, and the controls on that screen. The demo controls are a testing aid, not part of the product. They need not meet the same bar, but must not cause audit violations on the first screen while closed.
- **Browsers**: the target browsers are current Chrome, which runs the automated checks, and Safari on macOS, which is used with VoiceOver.
