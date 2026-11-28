# Quality requirement (Step 3)

Group C2. Each member pastes sections 1 to 3 of this file as the first message of the Claude Code session.

## 1. Selected change request

| Field | Value |
| --- | --- |
| ID | A4-CR-4 |
| From | Ruth, family mediator |
| Request | "Some parents I work with read their phones with very large text or have the screen read aloud to them. In this app, whose weekend it is and how far a message got seem to come across mostly through colours and little pictures." |
| Stated reason | A parent who cannot follow the calendar or the delivery steps cannot check the record, and a record that only one parent can read is not neutral evidence in mediation. |

## 2. Requirement

We refined Ruth's words in three steps:

1. "Whose weekend it is and how far a message got come across mostly through colours and little pictures."
2. Either parent can read the schedule and a request's progress without colour or pictures, and at any text size.
3. Every piece of information that the calendar shows through colour, a picture or a dot (whose time each day is, an exchange, a proposed change, an agreed change, today) is also given as text, both on screen and in the name a screen reader announces; the app's text grows with the text size the parent sets; and text meets the WCAG 2.1 AA contrast ratio.

**Requirement:** THE SYSTEM SHALL let a parent who uses a screen reader, cannot tell colours apart, or sets a text size of up to twice the default, read whose time each calendar day is, which days hold an exchange, a proposed change or an agreed change, and how far each request got, without relying on colour or pictures, meeting WCAG 2.1 Level AA success criteria 1.1.1, 1.3.1, 1.4.1, 1.4.3, 1.4.4 and 4.1.2 for the calendar, the request cards and History.

## 3. Acceptance criteria

The checks named below are kept by the group outside the code under test. Test data in every criterion: the built-in demo data after "Reset demo data", server time Mon 16 Nov 2026 09:00, November 2026 shown.

### AC-1

WHEN a parent moves a screen reader through the November 2026 calendar, THE SYSTEM SHALL announce, for every day, its date with the weekday, whose time it is, and each marker that applies: exchange, change proposed, agreed change, today.

- **What is measured:** the name that assistive technology receives for each of the 30 days of November 2026 in the Schedule calendar, as either parent, on a phone (375×812 px) and a laptop (1440×900 px), with one agreed change to the Fri 20 Nov exchange (moved to 17:00) and one pending request for the Sun 22 Nov exchange (proposed 19:00), network online.
- **How the criterion is measured:** automated. The group's check `docs/a4/checks/ac1-calendar-names.test.tsx` renders the app with that data and reads the accessible name of every element. A day passes when some element's name holds its weekday and date (for example "Sat 21 Nov"), the correct parent ("Jason's time" on 21 and 22 Nov, "Melissa's time" on the other days), "exchange" on 20 and 22 Nov, "agreed" on 20 Nov, "proposed" on 22 Nov, and "today" on 16 Nov. The check prints the number of passing days.
- **Target:** 30 of 30 days.
- **Minimum acceptable:** 30 of 30 days.
- **Boundary:** Other quality: usability for sighted parents does not get worse; the calendar keeps its colours and layout, and choosing an exchange day still opens that exchange next to the calendar in one click. Functional: FR-001 (the court-plan entry stays next to any change) and FR-012 (the same words for both parents, and none of the banned words late, unreliable, failed, ignored, refused, missed, no-show).

### AC-2

WHEN a parent sets the text size of the browser to 32 px, twice the 16 px default, THE SYSTEM SHALL render the text of the calendar, the request cards, History and the next exchange at least 1.75 times its size at the default, with no horizontal scrolling at 375 px width.

- **What is measured:** the computed font size of four texts (the calendar day "21", the card text holding the request reason, the first History entry, the "Next exchange:" line) at a 16 px and a 32 px default text size, as Melissa with one pending request from Jason, at 375×812 px, network online.
- **How the criterion is measured:** automated. The group's script `docs/a4/checks/browser-checks.mjs` sets Chrome's default font size through the DevTools Protocol (`Page.setFontSizes`), measures the four texts at both sizes, reports the smallest of the four ratios, and reports whether the page scrolls sideways. A manual repeat: Chrome Settings > Appearance > Font size, then look at the same four texts.
- **Target:** every ratio 2.0.
- **Minimum acceptable:** every ratio at least 1.75, and no horizontal scrolling at 375 px.
- **Boundary:** Other quality: usability on a phone does not get worse; at the default text size on a 375×812 phone, the Accept button on a waiting request starts no lower than in V2 (838 px from the top), and on a 1440×900 or 1366×768 laptop the page itself still does not scroll. At the default 16 px, text sizes and the layout stay as they are. Functional: FR-006 (accept or decline in two actions from the first screen) still holds at both text sizes.

### AC-3

WHEN the screen is shown without colour, in greyscale or as seen with deuteranopia, THE SYSTEM SHALL still let a parent answer five fixed questions about the schedule and a request.

- **What is measured:** whether a teammate who did not build the branch answers five questions from the screen alone: (1) whose time is Sat 21 Nov, (2) which day has a proposed change, (3) which day has an agreed change, (4) has Jason's request been delivered, (5) has it been read. Data: the AC-1 data, plus Melissa having opened the details of Jason's pending request. Seen as Jason on a 1440×900 laptop and a 375×812 phone, network online.
- **How the criterion is measured:** manual. Run `docs/a4/checks/browser-checks.mjs`, which saves greyscale and deuteranopia screenshots of both sizes to `docs/a4/checks/out-<label>/`, or apply the same filter in DevTools. The teammate answers from the screenshots and the page without hovering for tooltips, and the tester records each answer as right or wrong.
- **Target:** 5 of 5 questions right in both filters.
- **Minimum acceptable:** 5 of 5 questions right in both filters.
- **Boundary:** Other quality: the screen stays as easy to scan for parents with full colour vision; text is added beside the colours, not instead of them, and nothing is removed. Functional: FR-001 (the original court-plan entry stays visible next to an agreed change) and FR-009 (the delivery and read times stay on the request card).

### AC-4

WHEN a parent uses VoiceOver on macOS without looking at the screen, THE SYSTEM SHALL let them find whose weekend 20 to 22 Nov is, open Melissa's waiting request, tell whether it was delivered, and accept it.

- **What is measured:** whether a teammate completes four tasks with VoiceOver only, as Jason, with a pending request from Melissa for the Fri 20 Nov exchange, in Safari on a laptop at 1440×900 px, network online: (1) say whose time Fri 20, Sat 21 and Sun 22 Nov are; (2) reach Melissa's request; (3) say whether it was delivered; (4) accept it with Accept and Confirm.
- **How the criterion is measured:** manual and timed. The teammate turns VoiceOver on (Cmd+F5), looks away from the screen, and uses only VoiceOver keys. The tester reads out the four tasks, times them, and records each as done or not done, with the words VoiceOver spoke.
- **Target:** 4 of 4 tasks within 3 minutes.
- **Minimum acceptable:** 4 of 4 tasks, with no time limit.
- **Boundary:** Other quality: usability for sighted parents does not get worse; accepting still takes two actions from the first screen. Functional: FR-006 (two actions), FR-009 and FR-011 (the request, its delivery and the acceptance are recorded and shown exactly as before).

### AC-5

WHEN an automated WCAG audit runs on the first screen, THE SYSTEM SHALL show no serious or critical accessibility violations.

- **What is measured:** axe-core 4 violations with impact "serious" or "critical", rule sets wcag2a, wcag2aa, wcag21a and wcag21aa, on the first screen as Melissa with one pending request from Jason, at 1440×900 px and 375×812 px, network online.
- **How the criterion is measured:** automated. `docs/a4/checks/browser-checks.mjs` injects axe-core into the page, runs it at both sizes, and prints the count of serious and critical violation nodes with the rule names.
- **Target:** 0 at both sizes.
- **Minimum acceptable:** 0 at both sizes.
- **Boundary:** Other quality: the record stays neutral; Melissa's and Jason's colours stay distinct and equally prominent, so neither parent is shown as more important. Functional: FR-012 (identical labels for both parents), and all existing automated tests still pass.

## 4. Supporting analysis

We used the WCAG success criteria, as the brief suggests for accessibility. The chain from law to test, as in the L7 lecture:

| Level | For A4-CR-4 |
| --- | --- |
| Law | ADA Title III, which courts apply to apps open to the public (Robles v. Domino's, 2019) |
| Standard | WCAG 2.1 Level AA, the benchmark used for ADA compliance |
| Success criteria | 1.1.1 Non-text Content, 1.3.1 Info and Relationships, 1.4.1 Use of Color, 1.4.3 Contrast (Minimum), 1.4.4 Resize Text, 4.1.2 Name, Role, Value |
| Code | accessible names in `CustodyCalendar.tsx`, relative font sizes and colour tokens in `index.css`, labels in `strings.ts` |
| Test | AC-1 to AC-5 |

Each piece of information Ruth mentions, how V2 shows it, and the criterion it fails:

| Information | How V2 shows it | WCAG criterion | V2 result | Criterion that checks it |
| --- | --- | --- | --- | --- |
| Whose time a day is | Day tint (coral or teal), and the parent pictures in the legend | 1.4.1, 1.3.1 | Fails: no text, the day's name is only its number | AC-1, AC-3, AC-4 |
| Exchange day | A blue dot; the button is named "Open Fri 20 Nov" | 1.4.1, 4.1.2 | Partly: the date is named, "exchange" is not | AC-1, AC-3 |
| Proposed and agreed change | A yellow or green dot | 1.4.1 | Fails: dot only | AC-1, AC-3 |
| Today | A blue ring | 1.4.1 | Fails: ring only | AC-1 |
| Parent pictures | Illustrations hidden from screen readers (`alt=""`, `aria-hidden`) | 1.1.1 | Passes: text beside each picture names the parent, including the legend ("Melissa's time") | none |
| How far a message got | Text lines on the sender's card ("Waiting to be delivered", "Delivered 09:00", "Read 09:00", "Not delivered") | 1.4.1 | Passes: shown as text without a tap | AC-3 questions 4 and 5 (regression guard) |
| Notice gauge | A half-ring picture hidden from screen readers, with "105 h notice at server" as text beside it | 1.1.1 | Passes | none |
| Text size | Font sizes fixed in pixels; the root size is 15 px whatever the parent sets | 1.4.4 | Fails for a parent who enlarges text through the text-size setting: ratio 1.0 at 32 px (page zoom still works) | AC-2 |
| Contrast | Green status text #2f9e6f on its pale green background #dff4ea, for example the "Online" chip | 1.4.3 | Fails: 2.92:1 against the required 4.5:1, 2 serious axe findings | AC-5 |

Page zoom is not a criterion: V2 already reflows at 320 px width with no horizontal scrolling, so a zoom criterion would pass on V2.

## 5. Assumptions

| Assumption | Reason | Evidence that would overturn the assumption |
| --- | --- | --- |
| VoiceOver on macOS stands in for the screen readers on Ruth's parents' phones | Both of us have Macs; we cannot test TalkBack | Ruth naming a screen reader that announces the calendar differently |
| Twice the default text size (32 px) is "very large text" | WCAG 1.4.4 asks for text resized up to 200% | Ruth's parents using larger system text sizes than 200% |
| The 30 days of November 2026 represent the calendar | It is the demo month that holds exchanges, changes and today | Another month laid out differently, for example one starting on a Monday |
| A teammate who did not build the branch is a fair tester for AC-3 and AC-4 | We have no screen reader users or colour-blind users to test with | A screen reader user failing a task that we passed |
| Deuteranopia stands in for colour blindness | Red-green deficiency is the most common type (about 8% of men) and Melissa's coral and Jason's teal are a red-green pair | A parent with another type who cannot tell the days apart |
| AC-1: all 30 days must pass (minimum 30, not fewer) | A single unnamed day means a screen reader user misses that day's exchange or change, which is the failure Ruth describes | A stakeholder accepting that days with nothing on them may stay unnamed |
| AC-2: target ratio 2.0, minimum 1.75 | 2.0 means text follows the setting fully; 1.75 leaves room for headings that grow less than body text | Ruth's parents needing more than twice the default size |
| AC-3: 5 of 5 questions | The five questions cover the five pieces of information the calendar and card show by colour; missing one leaves a gap | A question that colour-blind parents never need to ask |
| AC-4: 3 minutes for 4 tasks | About the time of a stop or a break in the day, the situation Jason describes in A4-CR-1 | VoiceOver users taking longer on any well-labelled page |
| AC-5: zero serious or critical findings | axe rates these as blocking or likely to block a user; moderate and minor findings do not block | A moderate finding that does block one of Ruth's parents |
| Boundary: Accept no lower than 838 px at 375×812 | 838 px is where Accept starts in V2, so the change must not make A4-CR-1 worse | Jason agreeing to a larger default text size in exchange for one more swipe |

## 6. Trade-off

Compactness gives ground. Day names get longer, and screen reader output gets wordier. At a large text size, cards grow, the laptop layout needs its panels to scroll, and on a phone the Accept button moves further down. Jason (A4-CR-1) can accept this because, at the default text size, AC-2's boundary keeps Accept no lower than in V2. Melissa can accept it because nothing she sees today is removed; text is added beside the colours. Ruth gains a record that both parents can read, which is what SP-8 needs.

## 7. Baseline on Prototype V2

Measured on 28 Nov 2026 on the `v2` build, Chrome, New York time.

| Criterion | Result on V2 | Passes? | Evidence |
| --- | --- | --- | --- |
| AC-1 | 0 of 30 days named with whose time; exchange days are named only "Open Fri 20 Nov" and other days only by their number | No | `ac1-calendar-names.test.tsx` output: "AC-1 result: 0/30 days pass" |
| AC-2 | Smallest ratio 1.0: calendar day 12 px, card 15 px, History 14 px, next exchange 17 px at both 16 px and 32 px settings; no horizontal scroll | No | `browser-checks.mjs` output; `docs/a4/checks/out-v2-baseline/ac2-text-32px-375.png` |
| AC-3 | Questions 1 to 3 cannot be answered: Sat 21 Nov differs from Melissa's days only by tint, and the proposed and agreed days only by a small dot that greyscale and deuteranopia turn to grey; questions 4 and 5 can be answered from the card text | No | `out-v2-baseline/ac3-greyscale-1440.png`, `ac3-deuteranopia-1440.png` and the 375 px pair |
| AC-4 | Task 1 cannot be done: the calendar days are read as "21" or "Open Fri 20 Nov", with no parent; after Accept, focus falls back to the top of the page | No | Keyboard-only walkthrough of the four tasks on V2, reading the names in Chrome's accessibility tree (what VoiceOver announces); accessible names read by `ac1-calendar-names.test.tsx` |
| AC-5 | 2 serious `color-contrast` violations at 1440×900 and 2 at 375×812 (green text at 2.92:1) | No | `browser-checks.mjs` output |

We revised one criterion after measuring. Our first AC-2 asked each request card to show its latest delivery step as text without opening details. V2 already passed it, 5 of 5 steps, because the sender's card shows its delivery lines without a tap. Following the brief, we replaced it with the text-size criterion above, which covers the "very large text" half of Ruth's request.
