# Quickstart: Validating A4-CR-4

All commands run from `frontend/`.

## Prerequisites

- Node 20 or later, with `npm install` done
- Google Chrome installed, for the browser checks
- On macOS, Safari and VoiceOver, for AC-4

## 1. Automated tests (in the repo)

```bash
npm test -- --run
npm run build
```

Expected results:

- **All existing tests pass unchanged.**
- **`tests/app/a4-cr4-calendar-names.test.tsx`** (AC-1 mirror) reports 30 of 30 November days passing, as Melissa and as Jason. The data is the demo data, plus an agreed change on Fri 20 Nov moved to 17:00 and a pending request for Sun 22 Nov at 19:00.
- **`tests/domain/a4-cr4-calendar-days.test.ts`**: whose-time and marker rules, marker order, and neutral words.
- **`tests/app/a4-cr4-axe.test.tsx`**: 0 serious or critical axe violations for the WCAG 2.0 and 2.1 A and AA tags (jsdom, so the contrast rule is excluded). It also checks the request card's names and focus moves.

## 2. Browser checks (AC-2, AC-3, AC-5): the group's script

```bash
npm run build && npx vite preview --port 4173 &
node ../docs/a4/checks/browser-checks.mjs   # kept by the group, outside this repo
```

If the group's script is not available, a local equivalent that runs the same measurements is described in research.md R10.

Expected results:

| Check | Expected |
|---|---|
| Smallest font-size ratio, 32 px against 16 px (day "21", request reason, first History entry, "Next exchange:") at 375×812 | 2.0 (minimum 1.75) |
| Sideways scroll at 375 px, 16 px and 32 px | none |
| axe serious or critical nodes, 1440×900 and 375×812 | 0 and 0 |
| Accept button top, 375×812 at 16 px | ≤ 838 px |
| Page scroll on 1440×900 and 1366×768 laptops at 16 px | none |
| Greyscale and deuteranopia screenshots, both sizes | the five AC-3 questions can be answered from visible text |

## 3. Manual: colour-free reading (AC-3)

1. Click "Reset demo data" in Demo controls.
2. As Jason, request a change to the Sun 22 Nov exchange at 19:00.
3. Create and accept a change moving Fri 20 Nov to 17:00.
4. As Melissa, open the details of Jason's pending request.
5. Switch to Jason.
6. In DevTools, open Rendering > Emulate vision deficiencies and choose Achromatopsia, then Deuteranopia.

Answer from the screen only:

| Question | Answer |
|---|---|
| Whose time is Sat 21 Nov? | J (Jason's time) |
| Which day has a proposed change? | 22, shown with a P chip |
| Which day has an agreed change? | 20, shown with an A chip |
| Has Jason's request been delivered? | the card says "Delivered …" |
| Has it been read? | the card says "Read …" |

## 4. Manual: VoiceOver (AC-4)

1. As Jason, with a pending request from Melissa for Fri 20 Nov, open the app in Safari at 1440×900.
2. Press Cmd+F5 to turn VoiceOver on.
3. Use VO+Cmd+H to move by heading to "Schedule", then VO+arrow keys through the table:
   - Fri 20 says "Melissa's time, exchange"
   - Sat 21 says "Jason's time"
   - Sun 22 says "Jason's time, exchange"
4. Move by heading to "Requests", then to "Waiting for you", then into the article for Melissa's request.
5. Activate "Open details". Focus lands on "Progress of this request", which reads "Delivered HH:MM".
6. Activate "Accept". Focus lands on "Confirm". Activate it, and the request becomes Agreed.

## 5. Manual: text size (AC-2)

1. Open Chrome Settings > Appearance > Font size, and choose Very large (or set 32 in `chrome://settings/fonts`).
2. At 375 px wide, the calendar, the cards, History and "Next exchange:" are visibly about twice their size, and nothing scrolls sideways.
