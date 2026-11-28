# Change request analysis (Steps 1 and 2)

Group C2, Samarth Shukla and Kevin Huang. Packet: A4-CR-1 to A4-CR-4.

We measured every V2 figure below on the V2 production build (`v2` branch), in Chrome with New York time, starting from fresh demo data at server time Mon 16 Nov 2026 09:00. Spec references are to `specs/001-schedule-change-record/spec.md` on `v2`. Softgoal IDs SG-A4-1 to SG-A4-4 are new and are added to `docs/goal-model.md` section 9.

## Step 1: Analysis of each request

### A4-CR-1

Jason: "When I stop the truck and open the app on my phone, it tells me Melissa is waiting on me, but I have to scroll down past the calendar and everything else to reach her request and the place to answer it."

| Item | Answer |
| --- | --- |
| Quality and softgoal | Usability: how fast a parent can respond. Serves SP-2 ("current state and waiting actions visible at once, response in two steps or fewer"). New softgoal SG-A4-1: Jason can answer a waiting request during a short stop. |
| Obstacle | On a phone, the Accept and Decline buttons sit below the first screenful, so a short stop can end before Jason reaches them. |
| Likelihood | High. We reproduced it in normal use: at 375×812 px, with Jason viewing Melissa's pending request, the Accept button starts at y = 838 px, 26 px below the bottom of the screen. A shorter phone (667 px tall) puts it further out of reach. |
| Criticality | Minor. One swipe reaches the buttons, and FR-006's two actions (Accept, then Confirm) still hold. Jason still reaches the goal, at the cost of extra effort. The lapse in his stated reason only happens if every stop is too short for one swipe. |
| Classification | Change of approach. FR-006 already states the intent: "From the first screen, the responding parent MUST be able to accept or decline a pending request in no more than two actions". V2 meets it, and SC-001 passes. Jason asks for the same intent achieved by a different layout. Part of his wording does not match V2: on a phone the Requests panel already comes before the calendar (Requests heading at y = 597 px, Schedule heading at y = 1019 px). |
| Affected artifacts | REQ-02, REQ-06; FR-002, FR-006, SC-001, SC-007; plan and tasks only, since the spec intent is unchanged. Code: `frontend/src/app/App.tsx` (panel order), `frontend/src/index.css` (phone stacking), `frontend/src/app/RequestCard.tsx`. Tests: `frontend/tests/app/app.test.tsx`, `frontend/tests/app/respond-flow.test.tsx`. |
| Side effect | Putting the waiting request above the next exchange pushes the next exchange down, which works against the other half of SP-2. Likelihood Medium, criticality Minor. |
| Feasible in the prototype | Yes. It is a layout change and a more compact waiting card. |
| Assumptions | "Scroll down past" means any scrolling, not a separate screen. "A short stop" means one screenful, measured at 375×812 px. |

### A4-CR-2

Melissa: "When the kids pick up my phone, the app opens straight onto the reasons, the notes about their dad and the whole history. I'd like the personal parts to stay out of sight until I deliberately open them."

| Item | Answer |
| --- | --- |
| Quality and softgoal | Privacy: keeping the children out of the parents' conflict. Links to deferred slice I (child view) and to Melissa's interview: she wants the older child "to be able to see the schedule without being pulled into conversations between Jason and me" (E-68, S-M2:25). New softgoal SG-A4-2: a child who sees the screen is not shown reasons, notes or history. |
| Obstacle | The first screen shows request reasons, dispute notes and the full History with no deliberate step, so anyone holding the phone can read them. |
| Likelihood | Medium. It needs a child to pick up the phone, and E-68 shows the older child does use the schedule. Reproduced: Jason's reason "Dispatch changed my route" is on screen as soon as Melissa opens the app. |
| Criticality | Major. Once a child has read a dispute note it cannot be undone, which defeats the plan's goal of keeping the children out of the conflict. |
| Classification | Change of intent. FR-002 (revised in F-15) says the system "MUST show everything on one screen", and that History lists "every Case Record Entry in time order". Nothing in the spec asks for anything to be hidden. |
| Affected artifacts | REQ-02, REQ-13, REQ-14; FR-002, FR-013, FR-014. Code: `App.tsx`, `Requests.tsx`, `RequestCard.tsx`, `History.tsx`, `ExchangePanel.tsx`, `frontend/src/copy/strings.ts`. Tests: `app.test.tsx`, `t086-history-labels.test.tsx`. Goal model: slice I and the F-15 decision (section 8.6). |
| Side effect | It reverses part of F-15, which Melissa (E-07) and Ruth (E-76) asked for, and adds a tap before Jason can read the reason he needs in order to answer (A4-CR-1). Likelihood Medium, criticality Major. |
| Feasible in the prototype | Partly. Collapsing the content is easy, but a determined child can still tap "show". The real control would be a phone or app lock, which a prototype with mocked sign-in cannot show. |
| Assumptions | "The personal parts" means reasons, dispute notes, follow-ups and History text, not the schedule. The change applies to both parents equally (FR-012). "Deliberately open" means one explicit tap per item or per session. |

### A4-CR-3

Jason: "Sometimes I write a swap with no signal and then my phone closes the app to save battery. When I open it again I can't tell if my request is still waiting to go or if I have to type the whole thing again."

| Item | Answer |
| --- | --- |
| Quality and softgoal | Reliability, and the parent's confidence in it. Serves SP-6 ("recorded times match what really happened") and REQ-10. New softgoal SG-A4-3: a parent can tell, after reopening the app, that a saved request is still queued. |
| Obstacle | After the phone closes the app, Jason cannot tell whether a saved request is still queued, so he retypes it or gives up. |
| Likelihood | Low. The conditions do occur: Jason writes requests with no signal (E-36, the truck stop). But the obstacle needs V2 to lose or hide the saved request, and we could not make that happen. We took Jason offline, sent a request, and reloaded the page. The Requests panel still showed "Not sent yet", "Saved on this device, not sent yet" and "Written 09:00 (device time, not verified)", and the connection chip still showed Offline. |
| Criticality | Major if it happened, because Melissa would get less notice or none. |
| Classification | No defect, works as specified. FR-010: "While a parent's phone is offline, the system MUST save anything they submit on the phone and show 'Saved on this device, not sent yet', 'Not sent yet' in place of status, and its written time labelled 'device time, not verified'." A-14, A3 scenario 11 ("the unsent request was still there after a reload") and `frontend/tests/domain/autosave.test.ts` confirm it. |
| Affected artifacts | None needs to change. An optional wording change ("will send when you are back online") would touch only `strings.ts`. |
| Side effect | None found. |
| Feasible in the prototype | Yes, and V2 already demonstrates it. The prototype cannot make the operating system close the app, so a page reload stands in for that. |
| Assumptions | A page reload is a fair stand-in for the phone closing the app. The "Viewing as" switch returning to Melissa after a reload is a demo aid (A-1), not product behaviour. |

### A4-CR-4

Ruth: "Some parents I work with read their phones with very large text or have the screen read aloud to them. In this app, whose weekend it is and how far a message got seem to come across mostly through colours and little pictures."

| Item | Answer |
| --- | --- |
| Quality and softgoal | Accessibility. Serves SP-8 ("the record is neutral and the same for both parents"). New softgoal SG-A4-4: either parent can read whose time it is and how far a message got, with any text size and without relying on colour or pictures. |
| Obstacle | Whose time each day is, and the calendar markers (exchange, change proposed, agreed change, today), are shown only by colour and small dots, and the app's text does not get bigger when a parent sets a larger text size. A parent who uses a screen reader, cannot tell the colours apart, or needs large text cannot check the schedule. |
| Likelihood | Medium. It needs a parent who uses a screen reader or large text. The evidence is Ruth's request in this packet; none of our A1 interviews mentions it. Reproduced under that condition: calendar days expose only "16" or "Open Fri 20 Nov" to a screen reader, never whose time it is; the parent pictures are hidden from screen readers; with the browser's text size set to 32 px instead of 16 px, the app's text stays the same size (ratio 1.0). |
| Criticality | Major. That parent cannot check the schedule or the record, and a record that only one parent can read is not neutral evidence (SP-8). |
| Classification | Change of intent. The spec has no accessibility requirement: NFR-01 and SC-007 only cover a 375 px width ("the page is no wider than the viewport ... and every label and button is fully visible"). The request is partly a different problem than its wording suggests: "how far a message got" is already given as text in V2 ("Waiting to be delivered", "Delivered 09:00", "Read 09:00", "Not delivered"), shown on the sender's card without a tap, so that half works as specified. The real gaps are the calendar and the fixed text size. |
| Affected artifacts | REQ-01, REQ-02; FR-001, FR-002, FR-012, NFR-01, SC-007; a new accessibility requirement. Code: `frontend/src/app/CustodyCalendar.tsx`, `frontend/src/app/ui/Avatar.tsx`, `frontend/src/app/NoticeGauge.tsx`, `strings.ts`, `index.css`. Tests: new accessibility tests next to `frontend/tests/app/app.test.tsx`. |
| Side effect | Longer text and larger type push the Accept button further down on a phone (makes A4-CR-1 worse) and crowd the fixed desktop layout from F-15. Likelihood Medium, criticality Minor. |
| Feasible in the prototype | Yes. Accessible names, text labels, relative font sizes and colour contrast are all front-end changes, and each can be measured with an automated check or a short manual walkthrough. |
| Assumptions | "Very large text" means the browser or phone text size set to twice the default (32 px instead of 16 px). "Read aloud" means a screen reader; we use VoiceOver on macOS as the reference. "How far a message got" means not sent yet, waiting, delivered, read and not delivered. |

### Obstacles in the L8 format

| Obstacle | Definition | Category | Likelihood | Criticality | Artifacts that change |
| --- | --- | --- | --- | --- | --- |
| O-1 Answer below the fold | Accept and Decline start 26 px below a 375×812 screen | Unusability | High | Minor | Plan, tasks, code (spec unchanged) |
| O-2 Personal text on open | Reasons, notes and History are visible with no deliberate step | Hazard (to the children) | Medium | Major | Spec, plan, tasks, code |
| O-3 Saved request looks lost | Jason cannot tell that a queued request survived | Misinformation | Low | Major | None (works as specified) |
| O-4 Colour-only meaning, fixed text size | Whose time and markers are colour only; text ignores the text-size setting | Unusability | Medium | Major | Spec, plan, tasks, code |

O-4 refines into four causes, each with a countermeasure checked in `docs/a4/quality-requirement.md`: days name only the date (AC-1, AC-3, AC-4); markers are dots only (AC-1, AC-3); text size is fixed in pixels (AC-2); green status text is at 2.92:1 contrast, below 4.5:1 (AC-5).

## Step 1: Comparison of requests

| Pair | Relationship | Reason |
| --- | --- | --- |
| A4-CR-1 and A4-CR-2 | Conflict | CR-1 wants Jason's answer reachable at once, while CR-2 hides the reason he needs to decide behind an extra deliberate tap. |
| A4-CR-1 and A4-CR-3 | Reinforcement | Both protect Jason's short stops, so that requests and answers go out in time. |
| A4-CR-1 and A4-CR-4 | Conflict | Larger text and added labels make cards and days longer, which pushes Accept further below the fold on a phone. |
| A4-CR-2 and A4-CR-3 | Independent | One hides content from whoever holds the phone; the other concerns the sender's offline queue. |
| A4-CR-2 and A4-CR-4 | Dependency | Whatever CR-2 hides behind a control must itself be usable with a screen reader and large text, so CR-2 depends on CR-4's criteria. |
| A4-CR-3 and A4-CR-4 | Reinforcement | "How far a message got" includes "Not sent yet"; keeping delivery state readable as text serves both. |

## Step 2: Ranking and selection

| Rank | Request | Reason for the rank |
| --- | --- | --- |
| 1 | A4-CR-4 | Change of intent, Medium likelihood and Major criticality. Its side effect is Minor and can be bounded. No stakeholder disagrees with it. Fully feasible, and every criterion can be measured. Reinforces CR-3. |
| 2 | A4-CR-2 | Change of intent with the same ratings, and with interview evidence (E-68). But it conflicts with CR-1 and with our own F-15 decision, is only partly feasible, and first needs Melissa to say what counts as personal. |
| 3 | A4-CR-1 | High likelihood but Minor criticality, and a change of approach, so it cannot be the selected request. A small layout change for a later sprint. |
| 4 | A4-CR-3 | No defect, works as specified. Nothing to implement. |

**Selected request:** A4-CR-4.

**Why the team chose the selected request over each of the other requests:**

- Over A4-CR-2: both are changes of intent rated Medium and Major, so we broke the tie on side effects and conflicts. CR-2 would undo part of the one-screen change (F-15) that Melissa (E-07) and Ruth (E-76) asked for, it conflicts with CR-1, and its real protection, a phone lock, is outside the prototype. CR-4 has no stakeholder conflict, and its one side effect can be bounded in the acceptance criteria.
- Over A4-CR-1: CR-1 is a change of approach, so the spec would not change, and the obstacle costs Jason one swipe.
- Over A4-CR-3: V2 already keeps the promise in FR-010, so there is nothing to change.

We weighed the requests by the cost of each failure, as in the L7 trade-off examples, not by a fixed order of qualities. A child reading a dispute note and a parent unable to read the schedule are both Major. A missed swipe is Minor, and a lost request did not happen in V2.

**Conflicts between requests, and which request takes priority:**

- A4-CR-4 over A4-CR-1: CR-4 takes priority where larger text and labels lengthen the phone layout. We bound the loss in the quality requirement: at the default text size, Accept must not start lower on a 375×812 screen than it does in V2 (838 px). CR-1 stays open for a later sprint.
- A4-CR-2 against A4-CR-1 and F-15: not selected, and not deleted. Both requests stay in the goal model with the conflict marked (`docs/goal-model.md` section 9), and open question Q-7 asks Melissa which parts are personal and which child the request is about.

**Disagreement that remained:** None at the end. Kevin first leaned towards A4-CR-2, because it has interview evidence (E-68) and CR-4 does not. We agreed on CR-4 once we compared the conflicts: CR-2 conflicts with CR-1 and with F-15, while CR-4 conflicts with no stakeholder. We record that CR-4's evidence comes only from the packet, and Q-8 asks Ruth which screen readers and text sizes her parents use.
