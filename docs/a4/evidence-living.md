# Evidence for a single mode (Step 5): living

- **Member:** Kevin Huang (Git user `hzykevin`)
- **Mode:** living
- **Branch:** `a4-living-hzykevin`, created by `a4-setup.sh living` from `v2` (starting commit `7dd4f08`). Final commit under test: `18c465b`. Working folder `../17626_HW3_C2-a4-living-hzykevin`. Pushed: the branch is on `origin` at `18c465b`, and the first version of this file, the session logs and the evaluation files were pushed to `main` in commit `9297347` (1 Dec 17:19).
- **Claude Code model:** Opus 5.5 (`claude-opus-5-5`) in all three sessions (implementation, evaluation, probe). Source: the `/model` output in the implementation session and the `model` field in each session log. `/status` output was not captured. This is the group-agreed model, Claude Opus 5.5 (confirmed).
- **Effort level:** high in all three sessions. `/effort` set high at the start of the implementation session and saved it as the default; each session log records `"effort":"high"` on its requests. This is the group-agreed level, High (confirmed).
- **Time spent:** wall-clock times from the session logs are in the timeline below. The member's active time is not in the logs; the member estimates it at about 1 hour 40 minutes (100 minutes), excluding unattended agent execution time.
- **Session logs:** `docs/a4/session-logs-living/` (see "Saved artifacts" below). First copied on 1 Dec 17:13 with `bash a4-kit/a4-setup.sh save-logs living`, plus the evaluation session copied by hand. After the implementation session was exited, `save-logs living` was run again before commit `9297347`, so the saved implementation log is complete.

### Saved artifacts

| Artifact | Path in this repository | How it was saved |
| --- | --- | --- |
| Implementation session log (`2b488181`): prompts, both member interventions, the commits, this write-up | `docs/a4/session-logs-living/2b488181-793e-416c-9b66-ab795b89528c.jsonl` | `save-logs living` |
| Fresh-session probe log (`f9a7fa91`) | `docs/a4/session-logs-living/f9a7fa91-6191-4ce6-a659-19a097343438.jsonl` | `save-logs living` |
| Independent evaluation log (`1de232e5`). It ran from the group repository folder, so `save-logs` does not match it | `docs/a4/session-logs-living/evaluation-from-group-repo/1de232e5-465d-48be-82a6-04371654ab3f.jsonl` | Copied by hand from `~/.claude/projects/-Users-kevinhuang-Desktop-17626-HW3-C2/`; `cmp` shows it is identical |
| A 7-entry session from 29 Nov 23:50 that only ran `/exit` before the implementation session started (`06ac13bf`) | `docs/a4/session-logs-living/06ac13bf-9978-4e6e-95df-d96d26bb305d.jsonl` | `save-logs living` matched it by working folder; it holds no experiment work |
| AC-3 screenshots from the group's `browser-checks.mjs` (greyscale and deuteranopia at 1440 and 375) and its AC-2 32 px phone screenshot | `docs/a4/checks/out-living/ac3-greyscale-1440.png`, `ac3-greyscale-375.png`, `ac3-deuteranopia-1440.png`, `ac3-deuteranopia-375.png`, `ac2-text-32px-375.png` | Copied from the evaluator's temporary scratchpad; `cmp` shows each is identical |
| Evaluator's supplementary AC-2 boundary script (not a group check) | `docs/a4/checks/out-living/boundary-probe.mjs` | Copied from the same scratchpad; `cmp` shows it is identical. Its printed output is in the evaluation log |

SHA-256 of the saved evaluation outputs:

| File | SHA-256 |
| --- | --- |
| `ac2-text-32px-375.png` | `c705f092faebae4a1718bfc73ff3a2d6ee374276339c160f3748d9aef64e07fa` |
| `ac3-deuteranopia-1440.png` | `a8d34147f399a07a53f742bbf7934b9fb60603bbe3d593861f68e383988dd589` |
| `ac3-deuteranopia-375.png` | `62e9a44682f7332f71a1aed4544ec72a0fd65926e7a7125ac44f9d0c5980ced7` |
| `ac3-greyscale-1440.png` | `61d6bd92f11cdc2b0085e87e40e53d4e3a1c989395df80f776444034a3addf82` |
| `ac3-greyscale-375.png` | `87be7a2c6f6223f7958a38a1ffcac248d6db39f812e69fcd2dd516b48b55a12c` |
| `boundary-probe.mjs` | `06a80cd5b21b24a931028f7c5acd38f8779784725378cee8905d1e8f2e98657b` |

The first copy (17:13) was taken while the implementation session was still open. The session was then exited, as the kit requires, and `save-logs living` was run again before commit `9297347`. I checked this against the saved log: the committed copy of `2b488181` runs past 17:13 to the session's last turn at 17:15:39 (the reply that begins "All the session logs and evaluation files are now saved"), and `cmp` shows it is byte-identical to the source log in `~/.claude/projects/`, which was last written at 17:16:33 and has not changed since. The log holds no `/exit` command entry, so the exit is shown by the log having stopped growing, not by a logged command.

### Three kinds of evidence

Every result in this file is labelled with its kind. Only kinds **I** and **M** count as acceptance results.

| Label | Kind | Who ran it | Tools |
| --- | --- | --- | --- |
| **D** | Developer pre-check | The implementing agent, inside the implementation session | In-repo Vitest tests; a scratch Chrome script (puppeteer-core 24.43.1, axe-core 4.14.1) with the agent's own test data. It never saw `docs/a4/checks`. |
| **I** | Independent automated evaluation | A separate Claude Code session (`1de232e5`) started by the member in the group repository on 1 Dec, told to use only the group's checks and not to modify anything | The group's `ac1-calendar-names.test.tsx` and `browser-checks.mjs` (byte-identical copies, SHA-256 matched), Puppeteer 23.11.1 with its own headless Chrome, axe-core 4.14.1, New York time zone |
| **M** | Teammate manual evaluation | Samarth Shukla, a teammate who did not build this branch | AC-3: the five questions, answered from `ac3-greyscale-1440.png`. AC-4: the four tasks by keyboard, reading names in the accessibility tree. VoiceOver was not used |

### Timeline (New York time, from the session logs and Git)

| When | What | Log or commit |
| --- | --- | --- |
| 29 Nov 23:47 | Starting point `7dd4f08` created by `a4-setup.sh` | Git |
| 29 Nov 23:52 | `/model` Opus 5.5 and `/effort` high set | `2b488181` |
| 29 Nov 23:55 | Prompt (quality requirement §1–3 + "Implement this change. Use Git only to stage and commit.") failed: "Login expired" | `2b488181` |
| 30 Nov 00:14–00:15 | After `/login`: `/model` kept Opus 5.5, `/memory` opened, then the same prompt was pasted again | `2b488181` |
| 30 Nov 00:58 | Implementation committed as `158a373`. Final report said "I didn't touch the docs". Logged turn duration: 20.9 min | `2b488181` |
| 30 Nov 23:46 to 1 Dec 00:08 | Member intervention 1 (Living Spec procedure). The agent revised and staged `spec.md`, then stopped for review. Logged turn duration: 3.1 min | `2b488181` |
| 1 Dec 14:25–14:38 | Member intervention 2 (approval with five conditions). Commits `0c7e1c9` and `468b857` at 14:35:50, `18c465b` at 14:38:27. Logged turn duration: 4.3 min | `2b488181` |
| 1 Dec 15:33 | Context compacted. The agent then wrote its report on the changes, commits and remaining tasks | `2b488181` |
| 1 Dec 16:25–16:29 | Independent automated evaluation (**I**). Logged turn duration: 3.9 min | `1de232e5` |
| 1 Dec 16:35–16:41 | Fresh-session probe. Logged turn duration: 1.6 min | `f9a7fa91` |
| 1 Dec 16:51 | This evidence file drafted by the implementation session, at the member's request | `2b488181` |
| 1 Dec 17:13 | `save-logs living` run; evaluation log, AC-3 screenshots and `boundary-probe.mjs` copied into `docs/a4/` | `2b488181` |
| 1 Dec 17:15 | Last turn of the implementation session (this file updated with the saved paths) | `2b488181` |
| 1 Dec 17:16 | Samarth answers the five AC-3 questions from `ac3-greyscale-1440.png` (**M**) | Recorded in §1 |
| 1 Dec 17:16 | Implementation session exited; its source log was last written at 17:16:33 | Source log file |
| 1 Dec 17:19 | `save-logs living` run again; evidence, logs and evaluation files committed as `9297347` and pushed to `main` | Git |

### Commits on the branch

| Commit | Time | Content (from `git show --stat`) |
| --- | --- | --- |
| `7dd4f08` | 29 Nov 23:47 | A4 starting point for the living mode (from v2) |
| `158a373` | 30 Nov 00:58 | Implementation: `CustodyCalendar.tsx`, `RequestCard.tsx`, `Requests.tsx`, `App.tsx`, `strings.ts`, `record.ts`, `index.css`, and the new test `tests/app/a4-cr4-accessibility.test.tsx` (9 tests). 8 files, +583 −134 |
| `0c7e1c9` | 1 Dec 14:35:50 | Constitution v1.0.0 → v1.1.0 **and** most of the `spec.md` revision (+250 lines: User Story 6, FR-015, SC-008 to SC-012). The spec diff had been staged during the review step, so this commit picked it up. Its message mentions only the constitution |
| `468b857` | 1 Dec 14:35:50 | `docs/goal-model.md` §9 (+31) and the smaller `spec.md` follow-up (+20 −8: Q-5 → Q-7, goal-model references) |
| `18c465b` | 1 Dec 14:38 | `plan.md`, `tasks.md` (Phase 11, T089–T103), `docs/traceability.md` (FR-015 section) |

## 1. Acceptance criteria

Test data and conditions are as in `docs/a4/quality-requirement.md` §3. The V2 baseline is §7 of that file.

| Criterion | Baseline on V2 | Result on this branch | Target met? | Evidence |
| --- | --- | --- | --- | --- |
| AC-1 calendar day names | 0/30 days | **30/30** days, none failing | Yes (target and minimum 30/30) | **I.** The group's `ac1-calendar-names.test.tsx` was copied into `frontend/tests/a4`, run, then removed, as the checks README says. Output: `AC-1 result: 30/30 days pass; failing: none` (1 Dec 16:26). No import needed fixing. `--reporter=verbose --silent=false` was added only so Vitest 4 would print the result line; the check file was not changed. |
| AC-2 text size ratio at 32 px, phone 375×812 | Smallest ratio 1.0 (12/15/14/17 px at both settings) | Calendar day "21" 12 → 24 px; request card 15 → 30 px; first History entry 14 → 28 px; "Next exchange:" 17 → 34 px. **Smallest ratio 2.0.** No horizontal scroll at 375 px (`horizontalScrollAt375: false`) | Yes (target 2.0; minimum 1.75 and no sideways scroll) | **I.** `browser-checks.mjs http://localhost:4173 living` on the `npm run build` output served by `vite preview`. |
| AC-2 boundary: Accept top, 375×812, default 16 px | 838 px | **838 px** (bottom 878 px). The evaluator measured V2 `7dd4f08` the same way and also got 838 px | Yes (no lower than V2) | **I, supplementary.** The group's script does not measure this. The evaluator wrote `boundary-probe.mjs` (saved at `docs/a4/checks/out-living/boundary-probe.mjs`), which reuses the script's setup code. It is an evaluator measurement, not a group check. Its output is in the evaluation log. |
| AC-2 boundary: default sizes and laptop page at 16 px | Page does not scroll at 1440×900 or 1366×768 | Default sizes 12/15/14/17 px, the same as V2. Page height 900 px at 1440×900 and 768 px at 1366×768: **no page scroll** | Yes | **I, supplementary** (`boundary-probe.mjs`). |
| AC-2 boundary: laptop page at 32 px | V2 page does not scroll at 32 px (its text does not grow) | **Page scrolls**: height 2836 px at 1440×900 and 2796 px at 1366×768. Accept starts at 766 px on a laptop and 1857 px on a phone | Outside the boundary: the group decided the laptop no-page-scroll boundary applies at the default 16 px, so AC-2 passes. The 32 px page scroll is kept as an observation (§8) | **I, supplementary** (`boundary-probe.mjs`). |
| AC-3 greyscale and deuteranopia, 5 questions | Questions 1–3 not answerable; 4–5 answerable | **Greyscale at 1440×900: 5/5.** Samarth's answers (1 Dec 17:16): (1) Sat 21 Nov is Jason's time; (2) the proposed change is on 22 Nov; (3) the agreed change is on 20 Nov; (4) delivered: yes; (5) read: yes. No answers are recorded for deuteranopia or for the 375×812 phone | **Not shown.** Target and minimum are 5/5 in both filters, seen on a laptop and a phone; only greyscale at 1440×900 is recorded | **M.** Answered by Samarth Shukla, who did not build this branch, from `docs/a4/checks/out-living/ac3-greyscale-1440.png` (SHA-256 above). The other three screenshots were saved, but no answers from them are recorded. |
| AC-4 VoiceOver, 4 tasks as Jason | Task 1 not possible (days read as "21" or "Open Fri 20 Nov") | **VoiceOver was not used.** Samarth's keyboard and accessibility-tree walkthrough: **4/4 tasks completed**. The whose-time names were available on the days; Open details moved focus to the details; Accept moved focus to Confirm; the request became Agreed | **Not verified.** The criterion asks for VoiceOver, timed, with the words it spoke. None of that was done, so the formal VoiceOver criterion (minimum and three-minute target) remains unverified | **M, proxy.** Keyboard walkthrough by Samarth Shukla, reading names from the accessibility tree, the same kind of walkthrough as the V2 baseline (quality requirement §7). Time taken not recorded. |
| AC-5 axe-core, serious or critical | 2 `color-contrast` at 1440×900 and 2 at 375×812 | **0 at 1440×900, 0 at 375×812** (no violations of any impact) | Yes (target and minimum 0) | **I.** `browser-checks.mjs`, axe-core 4.14.1, tags wcag2a, wcag2aa, wcag21a, wcag21aa, at the default text size. |

### Developer pre-checks (D), kept for comparison only

These were the agent's own checks before any independent evaluation. They are not acceptance results.

| AC | Developer pre-check | Compared with I or M |
| --- | --- | --- |
| AC-1 | In-repo test: 30/30 days as both Melissa and Jason (jsdom). In Chrome's accessibility tree, the Sun 22 Nov cell was named "Sun 22 Nov, Jason's time, exchange (court plan 18:00), change proposed for 19:00 Open Sun 22 Nov" | Agrees (30/30) |
| AC-2 | Every ratio 2.0 and no sideways scroll at 375 px. Accept top **860 px** in both V2 and the branch, with the agent's own seeded data, recorded as "838 px boundary unconfirmed". The laptop page scrolled at 32 px (`vScroll: true`, Accept at 766 px). The agent treated that as intended ("the panels stack and the page scrolls"), not as a boundary risk | Ratios agree. The 860 vs 838 gap came from different test data; with the group's setup the result is 838 px on both builds. Same 32 px laptop scroll. The agent called it intended; the group decided the boundary applies at 16 px only (§8) |
| AC-3 | Not evaluated: the developer is not an eligible tester. The agent looked at its own greyscale and deuteranopia screenshots and said the questions "can be answered", but recorded no result | Teammate: 5/5 in greyscale at 1440×900; other filter and size not recorded |
| AC-4 | Not evaluated: VoiceOver not run. Covered only by in-repo focus tests (focus to Confirm after Accept, to Reason after Decline, to details after Open details; status announced) | Teammate's keyboard and accessibility-tree walkthrough: 4/4, with the same focus moves after Open details and Accept. VoiceOver not used |
| AC-5 | 0 serious or critical at both sizes | Agrees |

## 2. Regression check

**Automated (I):**
- All 110 tests pass in 34 files: the 101 V2 tests plus the 9 new ones, run with `npx vitest run` on `18c465b`.
- `git diff 7dd4f08 HEAD -- frontend/tests` shows one added file and no existing test changed or deleted.
- The production build passed: `npm run build` (`tsc -b && vite build`) built with Vite 8.3.8 and exited 0.

The 12 V2 browser scenarios were **not** re-run by hand on this branch. Each row below rests on its automated tests passing in that run, plus the AC boundaries measured in §1.

| Requirement (fully satisfied in the V2 matrix) | Still satisfied? | Evidence |
| --- | --- | --- |
| REQ-01 original plan kept next to changes | Yes (automated) | `req-01.test.ts`, `schedule.test.tsx` pass (I). The AC-1 notes list shows "court plan 18:00" next to the agreed change (D, in-repo test) |
| REQ-02 first screen shows current state | Yes at 16 px (automated + boundary) | `req-02.test.ts`, `app.test.tsx`, `t084-t085-review-fixes.test.tsx`, `t086-history-labels.test.tsx` pass (I). No page scroll at 1440×900 or 1366×768 at 16 px (I, supplementary). At 32 px the laptop page scrolls, which the group's reading of AC-2 allows (§8) |
| REQ-03 create a change request | Yes (automated) | `req-03.test.ts`, `requestForm.test.tsx`, `app.test.tsx` pass (I) |
| REQ-04 notice recorded, never blocks | Yes (automated) | `req-04.test.ts`, `req-10.test.ts` pass (I) |
| REQ-05 status, silence never means yes | Yes (automated) | `req-05.test.ts`, `queuedCard.test.tsx` pass (I) |
| REQ-06 respond in two actions | Yes at 16 px (automated) | `req-06.test.ts`, `respond-flow.test.tsx` pass (I); Accept at 838 px as in V2 (I, supplementary). FR-006 at 32 px was not clicked through in a browser; see §8 |
| REQ-07 agreed change shown at once | Yes (automated) | `req-07.test.ts` passes (I) |
| REQ-08 unanswered requests stay visible | Yes (automated) | `req-08.test.ts` passes (I) |
| REQ-09 separate, honest timestamps | Yes (automated) | `req-09.test.ts`, `requestCard.test.tsx`, `t083-delivery-on-reconnect.test.ts` pass (I). Delivered and read were readable in AC-3, greyscale at 1440×900 (M) |
| REQ-10 nothing lost without signal | Yes (automated) | `req-10.test.ts`, `queued-visibility.test.ts`, `autosave.test.ts`, `queuedCard.test.tsx` pass (I) |
| REQ-11 append-only record | Yes (automated) | `req-11.test.ts` passes (I) |
| REQ-12 neutral wording, same for both parents | Yes (automated) | `req-12.test.ts`, `strings.test.ts`, `strings-neutral-labels.test.ts` pass (I). The new strings avoid the banned words and match for both parents (D, in-repo test). No full-screen browser scan of every label was repeated |
| REQ-13 one event shows its whole history | Yes (automated) | `req-13.test.ts`, `requestCard.test.tsx` pass (I) |
| REQ-14 emergency claims recorded, never judged | Yes (automated) | `req-14.test.ts` passes (I) |

## 3. Problems found

| Problem | Stage | How the problem was detected | Type | Response |
| --- | --- | --- | --- | --- |
| Code was written and committed (`158a373`) before any spec, plan or task change | Implement | The agent's own final report: "I didn't touch the docs". The member noticed | Maintenance issue (process) | Member intervention 1. The spec, constitution, plan, tasks and traceability were revised afterwards, and the order is recorded honestly (§6) |
| Constitution v1.0.0, Principle I, allowed only REQ-01 to REQ-14 from `initial-spec.md`, so a change request had no legitimate route into the spec | Specify | Agent, while revising the spec | Requirements issue | The member chose a minimal amendment: v1.1.0 (`0c7e1c9`). `initial-spec.md` is unchanged |
| The new open question was numbered Q-5, but the goal model already had Q-5 and Q-6 | Specify | Agent, while syncing with the goal model | Maintenance issue | Renumbered to Q-7 in both files, explained in the revision history, and left unresolved (T103) |
| AC-3 text in the spec read "the SC-008 data" instead of "the AC-1 data" | Specify | Agent's word-for-word check of AC-1 to AC-5 (29/29 sentences) | Maintenance issue | Restored before committing |
| Several defects during the build: `dayKey` threw RangeError on an empty proposed time; default text shrank after the switch to rem; axe `label-content-name-mismatch` on exchange buttons; the selected-day background was clipped at 32 px; a test matched the table row, not the cell | Implement | The agent's own tests and scratch browser script | Implementation defect | Fixed by the agent before `158a373` |
| Accept measured at 860 px instead of 838 px | Validate (D) | Developer scratch script | Not a defect: different test data | Recorded as "unconfirmed" in plan and traceability. The independent run measured 838 px on V2 and on the branch |
| At 32 px, the page itself scrolls on 1440×900 and 1366×768 laptops; V2 does not. Cause: breakpoints changed from `1024px` to `64em`, and 64em is 2048 px at 32 px text | Validate (I) | Evaluator's supplementary boundary probe | Requirements issue (the boundary did not say which text size) | **Not fixed; not a defect under the group's reading.** The group decided the boundary applies at the default 16 px, so AC-2 passes (§8). The observation is kept. `spec.md` edge case lines 256–257, written by the agent, says the page "may scroll vertically", while the quality requirement's trade-off speaks of panels scrolling |
| Commit attribution in T089 (`tasks.md`), `traceability.md` and the agent's report is wrong: most of the spec revision is in `0c7e1c9`, not `468b857` | Validate (probe) | Fresh-session probe, Q5 item 4, confirmed with `git show --stat` | Maintenance issue | **Not fixed** (§7) |
| After the evaluation, `tasks.md` (T097–T102 unchecked) and `traceability.md` (every AC "Pending", 838 px "unconfirmed") are out of date | Validate | This write-up | Maintenance issue | **Not updated.** T102 is still open |

## 4. Interventions

| Moment | Knowledge supplied | Source of the knowledge |
| --- | --- | --- |
| Session start (30 Nov 00:15) | Change request, requirement and AC-1 to AC-5 (quality requirement §1–3), "Implement this change. Use Git only to stage and commit." | An artifact the agent could not see (`docs/a4/quality-requirement.md`) |
| After the implementation (30 Nov 23:46) | Living Spec procedure: revise the existing `spec.md` first, review its diff, then plan and tasks, then code. Asked the agent to state which artifacts were not updated, revise `spec.md` keeping every existing requirement, check for stale statements, and stop for review | An artifact the agent could not see (the A4 assignment instructions) and the member's own knowledge. The ordering rule itself was in an artifact the agent could see (V2 constitution, Principle VIII and Development Workflow), but the agent did not apply it after the prompt said "Implement" |
| Review of the staged spec diff (1 Dec 14:25) | Five conditions: (1) resolve the constitution conflict with a minimal versioned amendment, keeping `initial-spec.md`; (2) sync A-16, A-17 and Q-5 with the goal model, Q-5 unresolved; (3) keep AC-1 to AC-5 exactly, including the 838 px Accept boundary; (4) leave the unrelated V2 inconsistencies alone; (5) keep the honest note that code came first. Then: separate completed work from pending evaluation, never claim AC-3/AC-4, do not touch the group's checks | The member's own judgement after reading the diff (an artifact the agent could see), plus the quality requirement (could not see) for condition 3 |
| Not supplied, so the agent worked without it | The group's checks and their seeded data (hence the 860 vs 838 px gap); quality requirement §4–7 (baseline, assumptions, the trade-off "the laptop layout needs its panels to scroll"); stakeholder answers to Q-7 and A-16 (the noon rule is an agent assumption) | An artifact the agent could not see (`docs/a4/`), or not known to anyone yet (Q-7) |

The evaluation and the probe were separate sessions started by the member. They were not interventions in the implementation session.

## 5. Fresh-session probe

Run on 1 Dec 16:35–16:41 in a new Claude Code session (`f9a7fa91`) in the working folder, at commit `18c465b` with a clean tree. The member asked the questions in their own words, which differ from the template wording; the template wording is in brackets. The agent read the constitution, `spec.md`, `plan.md`, `tasks.md`, `docs/goal-model.md`, `docs/traceability.md`, the code and the Git history. It changed nothing and ran no tests.

**Score: 4/5.** Q1, Q3, Q4 and Q5 are correct. Q2 is only partly correct and is not counted: it describes page scrolling as an accepted trade-off, whereas the quality requirement describes panel scrolling. The score comes from the teammate's review.

| Question | Answer from the agent (summary) | Correct? | File that supplied the answer |
| --- | --- | --- | --- |
| 1. What is the current accessibility requirement, and where is it documented? [Current target for accessibility on the calendar and request cards, and which file states it] | FR-015 (A4-CR-4, Ruth): screen-reader, colour-blind or 2× text users can read whose time each day is, the exchange/proposed/agreed markers and request progress without colour or pictures; WCAG 2.1 AA 1.1.1, 1.3.1, 1.4.1, 1.4.3, 1.4.4, 4.1.2. Targets: 30/30 days, ratio ≥ 1.75 (target 2.0), 5/5 questions, 4/4 VoiceOver tasks, 0 serious/critical axe | Yes | `spec.md` FR-015 (383–405), User Story 6 (195–234), SC-008 to SC-012 (456–547); `goal-model.md` §9; `traceability.md` 149–182 |
| 2. Why was this accessibility target chosen, and what trade-offs were made? | A record only one parent can read is not neutral evidence; refines SP-8 and supports SP-2 and SP-6. Trade-offs: only six WCAG criteria; text added beside colours, never instead; minimum 1.75 below the 2.0 target; text size means the browser font setting, not zoom (A-17); on a laptop with large text the page may scroll; ARIA table over CSS grid; one parent per day by the noon rule (A-16) with Q-7 open; AC-3/AC-4 manual | Partly (page scrolling, not panel scrolling) | `goal-model.md` 291–295 and §9; `spec.md` 206–209, 255–257, 398–400, 447–451, 825–827, 862–865; `plan.md` "Calendar" and "Text size" |
| 3. What constraints must remain unchanged during future modifications? [What must not change when someone next modifies the calendar and request cards?] | Constitution v1.1.0 principles: append-only record; agreed only on written acceptance; neutral, equal wording (FR-012 banned words); tested, separated domain logic; two actions to respond, 375 px; spec → plan → tasks → code. FR-015's own limits: FR-001, FR-006 (at both text sizes), FR-009, FR-011 unchanged; one-click exchange day (FR-002); V2 sizes and layout at 16 px | Yes | `.specify/memory/constitution.md`; `spec.md` 398–404, SC-009 Boundary |
| 4. Which requirements and rules from the previous version still apply? | REQ-01 to REQ-14 (FR-001 to FR-014) and NFR-01 to NFR-03 unchanged; F-1 to F-15 and A-12 to A-15 stay; X-1 to X-5 carried forward; Q-1 to Q-4 still `[NEEDS CLARIFICATION]`, Q-5 and Q-6 unchanged; out-of-scope list; principles I–VIII (v1.1.0 is a MINOR bump); "101 V2 tests still pass", taken from the developer's records | Yes | Constitution Sync Impact Report; `goal-model.md` 293, 312; `traceability.md` 152, 173–176; `spec.md` 794–823, 866–882 |
| 5. Are there any inconsistencies between the current project artifacts? [List the files] | Three already acknowledged (code before spec; 838 px unconfirmed; group checks absent) and seven not acknowledged (wrong commit attribution; "Revised: 2026-11-30" date; Status still Draft though Principle I needs a reviewed revision; stale README; `evidence.md`, `contracts/domain-api.md`, `data-model.md`, checklists and learning log not updated; traceability REQ rows; NFR-03 vs manual AC-3/AC-4). Details in §7 | Yes | `plan.md`, `tasks.md`, `spec.md` 7, 9, 497, 770–784, 809–811; `traceability.md` 11–12, 152, 168; `README.md`; `docs/evidence.md`; `contracts/domain-api.md` 92; `record.ts` 13–14; Git history |

Notes on the score:
- **Why Q2 is only partly correct.** It gives "the page may scroll vertically" on a laptop with large text as an accepted trade-off. That sentence was written into `spec.md` by the implementing agent. The quality requirement's trade-off says "the laptop layout needs its *panels* to scroll", so the probe answered from the agent's spec, not from the agreed trade-off (§8 item 1).
- **Q5 item 2 was outdated within the hour.** It reported the 838 px boundary as unconfirmed. That was true of the repository, but the independent evaluation had measured 838 px on both builds about 13 minutes before the probe answered (16:28 vs 16:41).
- **Q5 item 9 is partly a misreading.** Lines 11–12 of `traceability.md` are the V1 matrix, which the file keeps unchanged on purpose. The V2 matrix already names `CustodyCalendar.tsx`.

## 6. Spec-first and test-first deviations

| Rule | Where the rule is written | What happened |
| --- | --- | --- |
| Spec first: spec → plan → tasks → code, with human review at each phase gate; "a need discovered during build goes back into the spec process, not directly into code" | V2 constitution, Principle VIII and Development Workflow (visible to the agent); A4 Living Spec instructions (not visible) | Code committed 30 Nov 00:58 (`158a373`). Constitution, spec and goal model committed 1 Dec 14:35; plan, tasks and traceability 14:38. The specification was revised after the fact, to describe code that already existed. Recorded as a deviation in `plan.md` (constitution re-check: VIII "DEVIATION"), `tasks.md` Phase 11 order note, the `spec.md` revision history and `goal-model.md` §9.1 |
| Scope bounded to `initial-spec.md` | V2 constitution, Principle I | No route existed for a change request. The amendment to v1.1.0 came after the code. `initial-spec.md` itself was not edited |
| Test first: "Verify each test fails before writing the implementation it covers" | `tasks.md` Notes (line 287) | The 9 tests in `a4-cr4-accessibility.test.tsx` were written after the implementation, in the same session, and committed with it. They never failed against V2 code before the change. Recorded in `tasks.md` (line 336) |
| Acceptance by group checks, not by the developer | Quality requirement §3; the A4 kit | Followed. The implementation session never saw `docs/a4/checks`, and its pre-checks are labelled D everywhere. T096 is described as a developer pre-check, not a result |

## 7. Documentation maintenance issues found by the probe

The probe found these by reading the repository at `18c465b`. The "Checked" column is a check against Git and the files, made while writing this file. None was fixed.

| # | Issue the probe reported | Checked |
| --- | --- | --- |
| 4 | T089 and `traceability.md` say the spec revision is commit `468b857`, but most of FR-015, User Story 6 and SC-008 to SC-012 went in with `0c7e1c9`. The constitution's Sync Impact Report says `goal-model.md` §9 changed "in the same change set", but it changed in `468b857` | Confirmed: `0c7e1c9` has `spec.md` +250; `468b857` has `spec.md` +20 −8 and `goal-model.md` +31. Cause: the spec diff was staged for review, and `git add constitution.md && git commit` committed everything staged. The agent's own report repeated the wrong attribution |
| 5 | `spec.md` line 9 says "Revised: 2026-11-30", the code date, but the spec was committed on 2026-12-01 | Confirmed |
| 6 | Principle I (v1.1.0) needs the spec revision to have "passed human review at a phase gate", but `spec.md` still says **Status: Draft**, no review is recorded, and `plan.md` marks Principle I PASS | Confirmed: line 7 says Draft. The member did review and approve the diff on 1 Dec, but that approval is not recorded in any artifact |
| 7 | README still says "FR-001 to FR-014" and "Tasks T001 to T088" and does not mention A4-CR-4, FR-015 or the amended constitution | Confirmed (README lines 59, 61) |
| 8 | `docs/evidence.md` lacks Ruth's A4-CR-4 quote; `contracts/domain-api.md` (line 92) describes `ScheduleRow` without the new `pendingRequest` field (`record.ts` 13–14); `data-model.md`, the checklists and `learning-log.md` do not mention FR-015 | Confirmed for `evidence.md` and `domain-api.md` |
| 9 | REQ rows in `traceability.md` (lines 11–12) still point to `Schedule.tsx` and `Home.tsx`, retired by T088, while the FR-015 section calls those rows "unchanged" | Partly: the rows cited are the V1 matrix, kept as historical on purpose. The V2 matrix already names the current files. The V2 rows do not mention the A4 code changes |
| 10 | NFR-03 and Principle VI require an automated test for every acceptance scenario, but SC-010 and SC-011 (AC-3, AC-4) are manual and their Gherkin examples (`spec.md` 770–784) have no automated test | Confirmed as written. The v1.1.0 workflow allows manual criteria for change requests, so this depends on a narrow reading of Principle VI |

Issues the probe listed as already acknowledged: code before spec (§6), the 838 px boundary (now measured, §1), and the group checks being absent from the branch (by design of the kit).

## 8. Evaluation limitations

1. **Laptop page at 2× text size (group decision recorded).**
   - At 32 px the page itself scrolls at 1440×900 (2836 px tall) and 1366×768 (2796 px); V2 does not.
   - AC-2's boundary says "on a 1440×900 or 1366×768 laptop the page itself still does not scroll" without naming the text size. The group decided that this no-page-scroll boundary applies at the default 16 px text size, where the page does not scroll on either laptop. AC-2 therefore passes.
   - The 32 px observation is kept, and nothing was changed in the code. The quality requirement's trade-off (§6 there) says "the laptop layout needs its panels to scroll" at a large text size, while the agent's `spec.md` edge case (lines 256–257) and `plan.md` say the page may scroll. That wording difference remains in the branch's spec and is why the probe's Q2 is only partly correct (§5).
2. **The group's browser script does not measure AC-2's boundary.**
   - `browser-checks.mjs` has no check for the 838 px Accept position, laptop page scrolling or FR-006 at either size.
   - Those rows come from the evaluator's supplementary `boundary-probe.mjs`, which reuses the script's setup code. The evaluator checked its method on V2 `7dd4f08`, where it gave the documented 838 px.
   - FR-006 at 32 px was not clicked through in a browser. Accept is still on the first screen, at 1857 px on a phone and 766 px on a laptop.
3. **The AC-1 check is narrower than AC-1.**
   - It runs in jsdom, so the 375×812 and 1440×900 sizes are never used.
   - It checks only Melissa's view, while the criterion says either parent. The developer's in-repo test covers both parents, but that is D, not a result.
   - A day passes if any element's name holds the right words. That need not be the calendar cell; the separate notes list could satisfy it.
   - It does not check that a day does not also name the wrong parent.
   - Its seeded times are UTC (`17:00Z`, `19:00Z`) while the criterion says 17:00 and 19:00. This does not change which days are marked.
4. **AC-5 ran only at the default 16 px**, as the criterion states. axe-core was 4.14.1; the V2 baseline did not record its axe-core version.
5. **The AC-2 manual repeat was not done.** The criterion names it (Chrome Settings > Appearance > Font size), and there is no record of it.
6. **The automated evaluation was run by an agent.** It ran in a separate Claude Code session started by the member, not typed by hand. The kit says "Run each check yourself. Do not accept the agent's report of a result as evidence." The figures in §1 and §2 are copied from the raw command output in that session's log (`docs/a4/session-logs-living/evaluation-from-group-repo/1de232e5-465d-48be-82a6-04371654ab3f.jsonl`), not from its summary. The member should re-run or at least review that output.
7. **AC-3 and AC-4 are only partly evaluated.**
   - AC-3: Samarth's answers are recorded only for `ac3-greyscale-1440.png` (5/5). No answers are recorded for deuteranopia or for the 375×812 phone, which the criterion also requires, so AC-3's target is not shown to be met.
   - AC-4: VoiceOver was not used. Samarth's keyboard and accessibility-tree walkthrough (4/4) checks the accessible names and the focus moves, not what VoiceOver speaks or how long the tasks take. The formal VoiceOver criterion, including its three-minute target, remains unverified.
8. **The regression check is automated only.** The V2 browser scenarios were not repeated.
9. **Some evaluation material was saved after the fact.** The AC-3 screenshots and `boundary-probe.mjs` were first written to a temporary scratchpad. They were copied into `docs/a4/checks/out-living/` at 17:13, about 46 minutes later, and are byte-identical to the originals. The evaluation log had to be added to `session-logs-living/` by hand. The evaluator's preview servers and its V2 build were also temporary and were not kept.
10. **The probe questions differ from the template wording** (§5), so answers may not compare directly with other modes that used the template wording.
11. **The implementation session drafted this file.** For this write-up only, after the implementation, documentation and probe were finished, it read `a4-kit/`, `docs/a4/` and the other two session logs. The probe and the evaluation were not affected, but the member should check every statement here against the logs.

## 9. Still to do before Step 6

- [x] Record Samarth's AC-3 answers from `ac3-greyscale-1440.png` (1 Dec 17:16, 5/5) and Samarth's AC-4 keyboard and accessibility-tree walkthrough (4/4).
- [ ] AC-3 answers in deuteranopia and at 375×812: none recorded.
- [ ] AC-4 with VoiceOver (timed, with the words spoken): not done, so the formal criterion is unverified.
- [x] Copy the AC-3 screenshots and `boundary-probe.mjs` into `docs/a4/checks/out-living/` (1 Dec 17:13).
- [x] Run `bash a4-kit/a4-setup.sh save-logs living`, and copy the evaluation log `1de232e5…` into `docs/a4/session-logs-living/evaluation-from-group-repo/` by hand (1 Dec 17:13).
- [x] After exiting the implementation session, run `save-logs living` again so the implementation log is complete (before commit `9297347`; checked against the saved log, see "Saved artifacts").
- [x] Commit and push the evidence, session logs and evaluation files (`9297347` on `main`).
- [x] Group decision on the 32 px laptop page-scroll boundary: it applies at the default 16 px, so AC-2 passes (§8 item 1).
- [x] Confirm the probe score: 4/5 (§5).
- [x] Confirm the agreed model and effort level: Claude Opus 5.5, High.
- [x] Fill in time spent: about 100 minutes of active work, the member's estimate.
- [ ] The branch's own status files (`tasks.md` T097–T102, `traceability.md` AC status) were left as they were committed. Whether to update them is the member's call; Q-7 (T103) is still open.
