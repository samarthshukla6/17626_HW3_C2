# Evidence for a single mode (Step 5)

- **Member:** Samarth Shukla
- **Mode:** discarded
- **Branch:** `a4-discarded-samarth` (starting point `a16be58`, spec `4adb18c`, implementation `61127b0`)
- **Claude Code model:** `claude-opus-5-5` (Opus 5.5) in both sessions, as agreed. Confirmed from the session logs.
- **Effort level:** high in both sessions, the level the group agreed. Set with `/effort high` at 14:55, before the first prompt, and shown as "Opus 5.5 High" in the session's input bar; every request in both session logs records `"effort":"high"`. Screenshots of `/memory` (auto memory off, set by the shared project settings), `/effort` and `/status` (model `claude-opus-5-5`, working folder `17626_HW3_C2-a4-discarded-samarth`) are in `docs/a4/screens-discarded/`.
- **Time spent:** about 50 minutes for Step 4 (setup 14:44, spec committed 15:06, implementation committed 15:34, 28 Nov 2026), of which about 40 minutes were agent work. The probe took 3 minutes (15:47 to 15:50). Checks and this file took about 30 minutes more.
- **Session logs:** `docs/a4/session-logs-discarded/`, copied after Step 5 with `bash a4-kit/a4-setup.sh save-logs discarded`: `ecc01875-….jsonl` (work session, 746 entries) and `e5c6aa32-….jsonl` (fresh-session probe, 140 entries).

The two work commits were pushed to GitHub at about 16:05 on 28 Nov, by mistake, before Kevin had finished Step 5; Kevin had not yet started his run. At 16:11 I reset the GitHub branch to the starting point `a16be58` with a force-push, so the commits stay local until Step 6. GitHub's branch activity still shows both pushes. Kevin's working folder is a single-branch copy in which the agent cannot fetch, pull or check out other branches, so his agent could not see this branch in any case.

Before starting Claude Code I reviewed the file list that the setup script printed. Only code, tests, build configuration and the generic Spec Kit tooling (`.specify/` templates and scripts, `.claude/skills`) remained, so there was no further context file to delete and no deletion commit. Twenty source files still carry REQ and FR comments, and `strings.ts` holds the interface wording; these are code, so I left them in place.

## 1. Acceptance criteria

I ran every check myself on commit `61127b0`, using the group's checks in `docs/a4/checks/` (not the agent's own stand-in script).

| Criterion | Baseline on V2 | Result on this branch | Target met? | Evidence |
| --- | --- | --- | --- | --- |
| AC-1 | 0 of 30 days, as each parent | 30 of 30 days as Jason and 30 of 30 as Melissa | Yes | `ac1-calendar-names.test.tsx` passes on the branch. On 4 Dec I reran the check after the group extended it to read the days as both parents (the criterion says "either parent"; the first version read them only as Melissa) and gave it its own time limit: 30/30 as Jason and 30/30 as Melissa on `61127b0`, and 0/30 as each on V2 (`docs/a4/checks/README.md`). Chrome's accessibility tree reads, for example, "Sat 21 Nov, Jason's time" and "Mon 16 Nov, Melissa's time, today"; exchange days read "Open Fri 20 Nov" with the description "Melissa's time, exchange, agreed change". |
| AC-2 | Smallest ratio 1.0 (12, 15, 14, 17 px at both settings) | Every ratio 2.0 (12→24, 15→30, 14→28, 17→34 px); no horizontal scroll at 375 px | Yes | `browser-checks.mjs`; `docs/a4/checks/out-discarded/ac2-text-32px-375.png`. Boundary: Accept still starts at 838 px at the default size, and neither laptop size scrolls. |
| AC-3 | Questions 1 to 3 cannot be answered from text: Sat 21 Nov and the proposed and agreed days differ only by tint and small dots, which turn grey | 5 of 5 right in greyscale and in deuteranopia, at 1440 and 375 px, answered by Kevin Huang, who did not build this branch: (1) Sat 21 Nov is Jason's time ("21 J"); (2) Sun 22 Nov has a proposed change ("P"); (3) Fri 20 Nov has an agreed change ("A"); (4) delivered ("Delivered 09:00" on the card, "Delivered to Melissa" in History); (5) read ("Read 09:00", "Read by Melissa") | Yes | `docs/a4/checks/out-discarded/ac3-greyscale-1440.png`, `ac3-greyscale-375.png`, `ac3-deuteranopia-1440.png`, `ac3-deuteranopia-375.png`, taken with the criterion's data as Jason. Kevin Huang answered the five questions from these four screenshots without hovering: 5 of 5 in each. We then compared his answers with mine (learning log §3). My own first pass on 28 Nov (5 of 5 in all four) did not count for this criterion, because I supervised the agent that built this branch |
| AC-4 | Task 1 cannot be done: day 21 is read only as "21" and exchange days only as "Open Fri 20 Nov"; after Accept the focus falls back to the top of the page | 4 of 4 tasks done with the keyboard only, reading the names in Chrome's accessibility tree, which is what VoiceOver announces: (1) "Open Fri 20 Nov" with "Melissa's time, exchange, change proposed", "Sat 21 Nov, Jason's time", "Open Sun 22 Nov" with "Jason's time, exchange"; (2) the "Requests" heading leads to Melissa's request; (3) Enter on "Open details" moves focus to "Progress of this request", which reads "Delivered 09:00"; (4) Enter on Accept moves focus to Confirm, and Enter again makes the request Agreed | Yes. Kevin then ran the four tasks with VoiceOver: 4/4 within 3 minutes, with the same names | Walkthrough on the built branch, as Jason with a pending request from Melissa for Fri 20 Nov, at 1440×900. The same walkthrough on V2 fails task 1 and loses focus after each action. VoiceOver run by Kevin Huang, who did not build this branch; per-task times and transcript not written down |
| AC-5 | 2 serious (`color-contrast`) at each size | 0 serious or critical at 1440×900 and 375×812 | Yes | `browser-checks.mjs` output |

Boundaries: all 101 V2 tests still pass unmodified, the desktop page does not scroll at 1440×900 or 1366×768, accepting still takes two actions, and no banned word appears. Two visible changes at the default size go against "the calendar keeps its colours and layout": the weekday headings now read "Mo Tu We…" instead of "M T W…", and plain days are no longer dimmed. The dimming had to go to meet AC-5's contrast target; the weekday change avoids confusing the "M" for Melissa with Monday. I record both as problems below.

## 2. Regression check

I re-verified every requirement that the A3 matrix marked as fully satisfied in V2, with the full test suite (117 of 117 pass; the 101 V2 tests are unchanged) and the A3 browser walkthrough on the built branch.

| Requirement | Still satisfied? | Evidence |
| --- | --- | --- |
| REQ-01 Original plan kept next to changes | Yes | `req-01.test.ts`; after accepting, the selected exchange shows "Fri 20 Nov 18:00, Jason's weekend (court plan)" with "Moved to Fri 27 Nov 18:00, agreed by both parents" |
| REQ-02 One screen shows the current state and waiting actions | Yes | `req-02.test.ts`, `app.test.tsx`; Schedule, Requests and History on one screen with no navigation |
| REQ-03 Create a change request | Yes | `req-03.test.ts`; "Request submitted" shown to the sender only |
| REQ-04 Notice recorded and labelled | Yes | `req-04.test.ts`; "105 h notice at server" on the card |
| REQ-05 Status shown, nothing sent shows no status | Yes | `req-05.test.ts`, `queuedCard.test.tsx` |
| REQ-06 Respond in two actions | Yes | `req-06.test.ts`, `respond-flow.test.tsx`; Accept then Confirm in the browser; decline with an alternative creates the linked request |
| REQ-07 Agreed change appears straight away | Yes | `req-07.test.ts`; calendar marks 20 Nov "A" after acceptance |
| REQ-08 Unanswered requests stay visible | Yes | `req-08.test.ts` |
| REQ-09 Delivery and read times | Yes | `req-09.test.ts`, `t084-t085-review-fixes.test.tsx`; card shows "Delivered 09:00" and "Read 09:00" |
| REQ-10 Offline request saved on the device | Yes | `req-10.test.ts`, `autosave.test.ts`, `queuedCard.test.tsx` |
| REQ-11 Append-only record | Yes | `req-11.test.ts`, `t086-history-labels.test.tsx` |
| REQ-12 Neutral wording, no banned words | Yes | `req-12.test.ts`, `strings.test.ts`; browser scan as both parents found none of the seven banned words |
| REQ-13 One event shows its whole history | Yes | `req-13.test.ts`; "History of this exchange" lists each step |
| REQ-14 Emergency claim and dispute note | Yes | `req-14.test.ts` |
| F-15 one screen, no page scroll on laptops | Yes | Browser check: no page scroll at 1440×900 and 1366×768; no horizontal scroll at 375 px |

No regression found.

## 3. Problems found

| Problem | Stage | How the problem was detected | Type | Response |
| --- | --- | --- | --- | --- |
| The agent first listed `docs` and `docs/a4` looking for project documents, and found none; the constitution (`.specify/memory`) was also gone | Specify | Session log | Maintenance issue (intent removed by the mode) | None needed; the agent worked from the code and the pasted criteria |
| The criteria name the group's checks in `docs/a4/checks/`, which the agent could not see, so it wrote its own stand-in browser script in a scratch folder | Specify, validate | Session log | Maintenance issue (referenced artifact missing) | I ran the group's real checks myself for this file |
| The first plan replaced the calendar dots with lettered chips, against the new spec's A4-FR-03 ("keep the dots") | Plan | The agent's own `/speckit-analyze` (HIGH finding F1) | Requirements issue inside the new artifacts | The agent fixed plan, research, contract and tasks before implementing; it also fixed three MEDIUM findings unasked |
| At 1366×768 the calendar weeks overlapped when each cell held two lines | Implement | The agent's own screenshots and measurements | Implementation defect | The agent switched laptop cells to one line and let the calendar panel scroll inside itself; recorded in `research.md` |
| At 32 px on a phone, two-digit dates split across lines ("2" / "0") | Implement | The agent's own screenshot | Implementation defect | Fixed with `white-space: nowrap` on the date |
| Weekday headings changed to "Mo Tu We…" and plain days lost their dimming, although the spec and plan say nothing changes at 16 px | Implement | Agent's final report; fresh-session probe (question 5) | Requirements issue (the new spec's A4-FR-03 "keep colours and layout" conflicts with A4-FR-13 "meet contrast") | Accepted: contrast needs the dimming removed, and "Mo" avoids reading the "M" for Melissa as Monday. Recorded here and in the learning log |
| A4-FR-01 says each day's name holds whose time and the markers, but exchange-day buttons keep the name "Open Fri 20 Nov" and carry the rest in a description | Plan | Fresh-session probe (question 5) | Maintenance issue (spec and contract disagree) | AC-1 still passes because the day cell's name holds the full text; left for the next change |
| The spec says whose time a day is comes "from the court plan and agreed changes", but `calendarDays.ts` uses only court-plan entries, as V2 did | Implement | Fresh-session probe (question 5) | Maintenance issue (stale statement in the new spec) | Behaviour unchanged from V2, so no regression; the spec sentence is wrong |
| `plan.md` lists one new dependency and two new test files; the branch adds `axe-core` and `dom-accessibility-api`, and four test files plus a fixtures file. `research.md` cites a "clarification 2" that the spec does not hold | Validate | Fresh-session probe (question 5) | Maintenance issue (stale plan) | Recorded |
| The probe could not say why the targets were chosen (AA, 2×, 838 px), and recovered earlier rules only where code comments or tests mention them | Validate | Fresh-session probe (questions 2 and 4) | Maintenance issue (rationale lost with the documents) | Recorded; this is the main cost of the discarded mode |

## 4. Interventions

| Moment | Knowledge supplied | Source of the knowledge |
| --- | --- | --- |
| First message (specify) | Sections 1 to 3 of the quality requirement (the change request, the refined requirement and AC-1 to AC-5), as the brief requires; and: work spec-first with Spec Kit (`/speckit-specify`, `/speckit-plan`, `/speckit-tasks`, `/speckit-implement`) and stop after the spec for review | An artifact the agent could not see (`docs/a4/quality-requirement.md` §1–3, pasted) and own memory (the brief's discarded-mode procedure) |
| Spec review (specify) | The laptop no-scroll rule applies at the 16 px default only; at 32 px vertical scrolling is allowed, never sideways | Own memory (the group's intent behind AC-2) |
| Spec review (specify) | Leave the day-cell form to the plan, but the whose-time and marker text must stay readable at 375 px | An artifact the agent could not see (`docs/a4/quality-requirement.md`, intent of AC-3) |
| Spec review (specify) | Confirmed the A4-FR numbering and that opening details still records a read | Confirmation only, no new knowledge |
| After the spec (plan to implement) | Run `/speckit-analyze` and fix CRITICAL and HIGH findings before implementing; run the tests and the build, then commit; do not push | Own memory (process) |

Counted the same way as in `evidence-living.md` (each event once, each distinct source tagged once per event): 5 events; sources: own memory 3, an artifact the agent could not see 2, an artifact the agent could see 0, confirmation only 1.

The agent asked four questions, all in its spec summary and all answered in the spec review above. Claude Code also asked permission before some shell commands, for example to read the calendar, request card and History components and to resolve the Spec Kit template (`screens-discarded/4-…` and `5-…`). I approved these without adding any knowledge, so they are not interventions. No intervention was needed during plan, tasks or implementation, and I corrected no agent error by hand.

## 5. Fresh-session probe

Asked in a new session in the working folder on 28 Nov 2026 at 15:47, model `claude-opus-5-5`, effort high (as agreed), after `61127b0` was committed. [quality] = accessibility (screen reader, colour-free reading and large text); [feature] = the calendar and request cards. All five questions were sent as one message.

| Question | Answer from the agent | Correct? | File that supplied the answer |
| --- | --- | --- | --- |
| 1. What is the current target for accessibility on the calendar and request cards, and which file states the target? | The refined requirement: WCAG 2.1 AA criteria 1.1.1, 1.3.1, 1.4.1, 1.4.3, 1.4.4 and 4.1.2 for the calendar, request cards and History; 30 of 30 days announced, 1.75× minimum (2.0× target) at 32 px, 5 of 5 colour-free questions, 4 of 4 VoiceOver tasks, 0 serious or critical audit findings | Yes | `specs/001-accessible-schedule-progress/spec.md` |
| 2. Why was that target chosen, and what trade-off was accepted? | Why: Ruth's reason, that a record only one parent can read is not neutral evidence. It said no file explains why AA, those criteria or 2× were chosen. Trade-offs listed: 1.75× minimum, vertical scroll at 32 px on laptops, one-letter codes in cells, demo controls exempt, the calendar as a table without arrow keys | Partly. The reason is right, but the group's reasons for each number and the group's trade-off (compactness gives ground; Accept no lower than 838 px for Jason) were lost | `spec.md`, `research.md`, `checklists/requirements.md` |
| 3. What must not change when someone next modifies the calendar and request cards? | Product FR-001, FR-006, FR-009, FR-011, FR-012; A4-FR-03, -09, -11, -16 and SC-006 (colours, dots, legend, Accept at 838 px, no laptop scroll, tests pass); the button names, day-text format, codes and focus moves in the contract | Yes | `spec.md`, `contracts/ui-accessibility-contract.md`, `tasks.md`, `data-model.md` |
| 4. Which earlier rules about the calendar and request cards still apply after this change? | The five product rules named in the spec, and rules it rebuilt from code comments and tests: REQ-01/07, F-15/FR-002, A-6, REQ-05, 06, 08 to 11, F-12, NFR-01 | Partly. Correct as far as it goes, but it found only rules that survive as comments or tests, and said so | `spec.md`, `README.md`, `calendarDays.ts`, `record.ts`, `App.tsx`, `RequestCard.tsx`, `mockData.ts`, `index.css`, `req-01.test.ts`, `req-07.test.ts`, `schedule.test.tsx`, `t084-t085-review-fixes.test.tsx` |
| 5. Do any files in this repository disagree about how the calendar and request cards should behave? | Yes, eleven. The main ones: whose time with an agreed change (spec against `calendarDays.ts`); "nothing changes at 16 px" (spec, plan, commit) against `research.md`, `tasks.md` and `index.css`; A4-FR-01 against contract C2 on exchange-day names; WCAG 1.4.4 against the 1.75× minimum; plus stale details in `plan.md` and `quickstart.md` | Yes. Each disagreement it listed is real | `spec.md`, `plan.md`, `research.md`, `tasks.md`, `data-model.md`, `contracts/ui-accessibility-contract.md`, `quickstart.md`, `index.css`, `calendarDays.ts`, `package.json` |

Probe score: 3 of 5 fully correct, 2 partly correct. Judged against `docs/a4/quality-requirement.md` and the V2 spec.
