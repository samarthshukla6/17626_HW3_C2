# Learning Log, Assignment 4

## 1. Change Impact and Prioritization (group)

We traced each request through the A3 traceability matrix to requirements, code and tests, added softgoals SG-A4-1 to 4 (`goal-model.md` §9), and reproduced each obstacle on V2 (`docs/a4/analysis.md`):

- CR-1 (Jason scrolls to answer): change of approach, High/Minor. FR-006 already holds; Accept sits at 838 px, 26 px below a 375×812 screen.
- CR-2 (Melissa hides personal parts): change of intent, Medium/Major, interview E-68.
- CR-3 (Jason's offline request): no defect. Our offline-and-reload test showed V2 meets FR-010.
- CR-4 (Ruth: colours, pictures, large text): change of intent, Medium/Major. Delivery steps were already text; the gaps were colour-only days and fixed text size.

Ranking: CR-4, CR-2, CR-1, CR-3. CR-2 and CR-4 were both Medium likelihood and Major criticality. We broke the tie on side effects, stakeholder conflicts and feasibility. Kevin initially argued for CR-2 because it had interview evidence (E-68), while CR-4 came from the packet. CR-2 conflicts with CR-1 and the one-screen decision F-15 (X-8), and its real privacy protection, a phone lock, is outside the prototype. CR-4 had no stakeholder conflict, and we could bound its layout cost. We chose CR-4 and added Q-8 to ask Ruth which screen readers and text sizes her parents use. CR-1 was a change of approach and CR-3 already worked on V2 (analysis.md, README).

## 2. Quality Requirement and Acceptance Criteria (group)

Ruth said, “Some parents I work with read their phones with very large text or have the screen read aloud to them. In this app, whose weekend it is and how far a message got seem to come across mostly through colours and little pictures.” (CR-4, `docs/a4/analysis.md`)

We turned this into three checks on the design: provide text and accessible names alongside visual cues, make text follow the browser setting, and meet AA contrast (`quality-requirement.md` §4).

- AC-1. A screen reader names all 30 November days. Target and minimum: 30/30. One unnamed day can hide an exchange.
- AC-2. Measure four pieces of text at 32 px and 16 px. Target: 2.0×. Minimum: 1.75× with no sideways scrolling. WCAG 1.4.4 calls for 200% text resizing, and some headings grow less than body text.
- AC-3. A teammate who did not build the branch answers five questions in greyscale and deuteranopia, at laptop and phone sizes. Target and minimum: 5/5. Each question checks a fact that colour alone could hide.
- AC-4. A teammate completes four timed VoiceOver tasks. Target: 4/4 within 3 minutes, roughly the length of Jason’s short stop. Minimum: 4/4 without a time limit.
- AC-5. Check axe results for serious or critical findings. Target and minimum: zero, because these issues can block users.

Assumptions: VoiceOver stands in for phone readers, 32 px is "very large", and deuteranopia stands in for colour blindness. We left out page zoom (V2 already reflows) and sizes above 2×.

V2 baseline (§7): AC-1 was 0/30, AC-2’s minimum text ratio was 1.0, and AC-3 questions 1–3 were unanswerable. For AC-4, task 1 failed in a keyboard walkthrough with Chrome’s accessibility tree, so this is proxy evidence. AC-5 found two serious contrast violations at each viewport size. The first version of AC-2, which asked for delivery steps as text, already passed 5/5. We replaced it with the text-size criterion. Commit `02e29cb` corrected the AC-4 test method and `21edaaa` regenerated the AC-3 screenshots.

Trade-off (§6): We gave up some compactness for readable labels and larger text. At the 16 px default on a 375×812 phone, Accept must start no lower than y = 838 px so CR-1 does not get worse. The group agreed that laptop page scrolling is checked at 16 px (`evidence-living.md` §§8–9). At 32 px the living branch’s page scrolls, while the quality requirement describes its panels scrolling. That wording difference remains.

## 3. Maintenance Mode Observations (each member)

### Samarth Shukla, discarded spec

On 28 Nov: start `a16be58` 14:44, spec `4adb18c` 15:06, code `61127b0` 15:34, probe 15:47 (`evidence-discarded.md`).

- Missing context (specify and validate, maintenance). The session log showed the agent could not find the old docs or constitution. It worked from the pasted criteria and built a stand-in browser script because the group checks were also absent. I ran the group checks separately.
- Plan contradicted spec (plan, requirements). `/speckit-analyze` caught a proposal to replace dots with letters, directly contradicting A4-FR-03. The agent fixed the plan, research, contract and tasks before coding.
- Layout bugs (implement, implementation). The agent’s screenshots showed overlapping weeks at 1366×768 and split dates at 32 px. It fixed both.
- Default view changed (implement, requirements). The final report and probe Q5 showed shorter weekday labels and no dimming at 16 px. We accepted the changes because the contrast requirement conflicted with preserving the original appearance.
- New artifacts already disagreed (plan through validate, maintenance). Probe Q5 found 11 disagreements, including the spec versus the contract on exchange-day names, the spec versus `calendarDays.ts` on whose time it is, and stale dependency and test counts in `plan.md`. These are maintenance issues because files that should describe the same behavior or implementation had drifted.
- Process and evaluation mistakes. I pushed early at about 16:05 and reset at 16:11. I also answered AC-3 on my own branch and used a keyboard check for AC-4. Those initial checks left the teammate and VoiceOver conditions open. Kevin later independently checked the discarded branch in greyscale and deuteranopia at both 1440×900 and 375×812. He confirmed 5/5 in all four cases after comparing answers with me. Kevin also ran the follow-up VoiceOver check on discarded and completed all four tasks within three minutes.

Interventions: Five recorded events. Using the same source rule as for living, the first message counts once and its sources include both the remembered workflow and the pasted quality requirement. The source counts are three own-knowledge, two unseen-artifact and one confirmation tags (evidence-discarded §4 and the shared setup in quality-requirement.md).

Probe 3/5. Q2 partly recovered Ruth’s reason but missed the numeric rationale and the agreed compactness trade-off. Q4 recovered only earlier rules that survived in code comments and tests. The 101 existing tests stayed unchanged, but the probe showed that passing tests did not recover the lost rationale.

Reflection from the recorded run: The standalone spec was enough to get the change running. The probe still found gaps in the reasons behind the rules.

### Kevin Huang, living spec

Start `7dd4f08` 29 Nov; code `158a373` 30 Nov 00:58; spec `0c7e1c9`/`468b857` and plan `18c465b` 1 Dec (`evidence-living.md`).

- Code before spec (implement, maintenance process). I noticed it when the final report said the docs had not been touched. I stopped for a spec review and required that we preserve the real sequence. It is recorded in the spec revision history, `plan.md`, `tasks.md` and `goal-model.md` §9.1. The nine tests added afterward never failed against V2.
- No route for new requirements (specify, requirements). The agent found Principle I allowed only REQ-01 to REQ-14. I chose a minimal v1.1.0 amendment.
- References drifted (specify, maintenance). While syncing the goal model, the agent found a duplicate Q-5 and renumbered it to Q-7. A word-for-word check caught the AC-3 data reference pointing to SC-008 instead of AC-1. The agent fixed both before committing.
- Build defects (implement, implementation). The agent’s tests and browser script caught a `dayKey` RangeError and layout and accessibility defects. It fixed them before `158a373`.
- Boundary checks (validate). The scratch script gave 860 px with different seed data. The independent check reproduced 838 px on both V2 and living, so that difference was a test setup issue. `boundary-probe.mjs` found page scrolling on laptops at 32 px. This exposed a requirements wording gap, and the group agreed that the no-page-scroll boundary applies at 16 px.
- Stale records (validate, maintenance). Probe Q5 and `git show --stat` caught incorrect commit attribution. The evaluation write-up found pending checks that were still listed in the tasks and traceability. I recorded the gaps.

Interventions: Three events, including the opening prompt. The second and third events each drew on multiple sources (evidence-living §4).

Probe 4/5. Q2 was partial because it repeated the spec’s page-scroll wording instead of the quality requirement’s panel-scroll trade-off. The spec grew from 636 to 886 lines and preserved the existing rules. An agent session ran the independent checks, and I used its raw output. The manual AC-2 repeat was not done. Samarth answered AC-3 only in greyscale at 1440 px. The initial AC-4 check used the keyboard, and the V2 browser scenarios were not rerun. Samarth later ran the VoiceOver check on living and completed all four tasks within three minutes.

My reflection: Next time, I’d ask the agent to update the spec first and pause for a review before changing the code. That gives me a chance to check that the acceptance criteria match what we meant while it’s still easy to change the plan.

## 4. Mode Comparison (group)

| Measure | Living spec | Accumulated changes | Discarded spec |
| --- | --- | --- | --- |
| Acceptance criteria met | AC-1 30/30; AC-2 met under the 16 px interpretation; AC-3 partial (greyscale 1440 only); AC-4 target met (Samarth, VoiceOver 4/4 within 3 min); AC-5 0 | Not run (group of two) | AC-1 30/30; AC-2 met under the 16 px interpretation; AC-3 met (Kevin, 5/5 in both filters at both sizes); AC-4 target met (Kevin, VoiceOver 4/4 within 3 min); AC-5 0 |
| Regressions found | None in checks run (110/110 tests) | Not run (group of two) | None in checks run (117/117 tests and browser walkthrough) |
| Interventions, by knowledge source | 3 events: visible artifact 2, unseen artifact 3, own knowledge 2, confirmation 0 | Not run (group of two) | 5 events: visible artifact 0, unseen artifact 2, own knowledge 3, confirmation 1 |
| Maintenance issues found | 5 evidence rows | Not run (group of two) | 6 evidence rows |
| Probe answers correct, out of 5 | 4 | Not run (group of two) | 3 |
| Time spent | ~100 min member time + ~34 min logged agent time | Not run (group of two) | ~43 min member time + ~40 min agent time |

AC-4 follow-up: We tested each other’s branches with VoiceOver. The tester reported reading the calendar row by row and hearing “Delivered” on the request and “Confirm” after Accept. Both runs finished within the three-minute target. This follow-up is based on our reported results.

We count each recorded intervention once, including each opening message, then tag each distinct source per event. Source totals can exceed event totals. Maintenance counts use rows classified as maintenance in §3 of each evidence file. Probe Q5 separately found 10 items for living (three known, seven new, one partly a misreading) and 11 disagreements for discarded. A probe answer earns one point only if it recovers the rationale and agreed trade-off asked for. Both Q2 answers were partial and scored zero, consistent with the evidence. Discarded Q4 was also partial.

Verdict: We chose living for V3 (`a4-living-hzykevin` at `18c465b`, README, traceability §A4, commit `ee0e547`). The living spec kept FR-015 and its rationale with the existing requirements. Both branches passed the reported automated checks, but living was better for handing off the next change: its probe recovered more of the earlier rules, while discarded reconstructed only rules that survived in comments or tests. No dissent was recorded. As a group of two, we ran living and discarded to compare the extremes of keeping and dropping the old spec (README).

Mode and confounds: Loss of old rationale in discarded is consistent with removing the spec, especially in Q2 and Q4. The 4–3 probe difference also depends on wording and marking. The 3–5 intervention difference could reflect prompting: Kevin initially asked for implementation, while Samarth requested spec-first work. Each mode had a different person and only one run, so run-to-run agent variation and differences in evaluation could affect the results. Living also had an expired login, context compaction, and work spread across three days. The member-only estimates are about 100 and 43 minutes. The latter subtracts about 40 agent minutes from 83 total. Living’s 34 agent minutes are the sum of logged turns. The timing sources differ, so we cannot attribute the gap to mode alone.

## 5. Reflection (group)

Human judgement: choosing CR-4, testing CR-3, replacing AC-2, the 838 px baseline finding and the interpretation of the 16 px boundary, Kevin's conditions, Samarth's analyze request, and scoring the probes. The agent alone chose the breakpoints and the noon rule (A-16).

Where the truth lives: on living, in `spec.md`, the constitution and the goal model, while tasks and the README are stale. On discarded, the new change is in `specs/001-accessible-schedule-progress/spec.md` and its `contracts/ui-accessibility-contract.md`. Earlier rules survive in REQ/FR comments across about 20 source files and in the tests. On both, the reasons for our numbers stay in `docs/a4/` on `main`.

Next and tenth change: living costs a spec edit plus syncing, which stays flat only if paid each time. Discarded is cheap but loses reasons each time. Accumulated is cheap per change, but by the tenth a reader merges ten deltas.

When to choose each: living for long-lived records like this; accumulated for separate audits or parallel teams; discarded for prototypes with strong tests.

Evidence for management: the probe tables, the problem tables, the branch histories (`158a373` before `0c7e1c9`) and the logs. But with one run per mode, different people and no accumulated run, this shows tendencies, not proof.
