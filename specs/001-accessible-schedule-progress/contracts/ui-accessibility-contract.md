# UI Accessibility Contract (A4-CR-4)

This contract defines what the first screen exposes to parents and to assistive technology. The tests, and the group's external checks, rely on these names and behaviours.

## C1. Calendar table

| Element | Role | Accessible name |
|---|---|---|
| Month label | (text, `aria-live="polite"`) | "November 2026" |
| Calendar container | `table` | from the month label (`aria-labelledby`) |
| Weekday header | `columnheader` | full weekday, for example "Monday". The visible "Mo" is `aria-hidden`. |
| Week | `row` | (content) |
| Day | `cell` | contains the day text in C2 |
| Previous and next month | `button` | "Previous month" / "Next month" (unchanged) |

## C2. Day text (A4-FR-01, A4-FR-05)

**Format**: `<Ddd D Mon>, <Parent>'s time[, exchange][, change proposed][, agreed change][, today]`

The parts are always in this order. Only the markers that apply are included.

**Non-exchange day**: the cell contains visually hidden text in the format above.

**Exchange day**: the cell contains:

- `button` with:
  - name exactly `Open <Ddd D Mon>` (unchanged from V2)
  - `aria-pressed` set to `true` when it is the selected exchange (unchanged)
  - `aria-describedby` pointing to the details span
- details span (visually hidden): `<Parent>'s time, exchange[, change proposed][, agreed change][, today]`

**Expected text, AC-1 data** (agreed change on Fri 20 Nov moved to 17:00; pending request on Sun 22 Nov proposed for 19:00; server time Mon 16 Nov 09:00):

| Day | Cell content (name) |
|---|---|
| Mon 16 Nov | "Mon 16 Nov, Melissa's time, today" |
| Fri 20 Nov | "Open Fri 20 Nov" + "Melissa's time, exchange, agreed change" |
| Sat 21 Nov | "Sat 21 Nov, Jason's time" |
| Sun 22 Nov | "Open Sun 22 Nov" + "Jason's time, exchange, change proposed" |
| any other day *d* | "<Ddd d Nov>, Melissa's time" |

The words are identical whichever parent is viewing, and contain none of: late, unreliable, failed, ignored, refused, missed, no-show.

## C3. Visible day codes (A4-FR-02, A4-FR-03)

- **Date number**: in its own element whose text is only the number (for example "21"), `aria-hidden`.
- **Code row** (`aria-hidden`):
  - whose-time initial, `M` or `J`
  - then chips `E`, `P`, `A`, in marker order, each chip in its marker's dot colour, with text contrast ≥4.5:1
- **Dots**: the existing exchange, proposed and agreed dots stay in place. The code row must not overlap them.
- **Today**: the ring stays on the cell.
- **Legend** (visible text, not hidden from assistive technology):
  - Melissa's and Jason's avatars, each with a code sample: "M Melissa's time", "J Jason's time"
  - the existing dot, then a sample chip, with each meaning: "E Exchange", "P Change proposed", "A Agreed change"
  - when the shown month contains server-today, the ring swatch with "Today: <Ddd D Mon>"
- **At 375 px**, at any text size up to 32 px, the date and every code stay fully visible inside the cell. Codes may wrap onto a second line, and the page never scrolls sideways.

## C4. Request card (A4-FR-07, A4-FR-09)

- **Root**: `article` labelled by the summary paragraph ("<Proposer> proposed <date time> — <reason>").
- **Text that stays as it is**:
  - "Status: <status>" / "Not sent yet"
  - notice label
  - item lines: "Request sent by …", "Written …", "Received by server …", "Delivered …", "Read …", "Not delivered …", "Waiting to be delivered …"
- **"Open details" button**:
  - The name is unchanged.
  - `aria-describedby` points to the summary.
  - Activating it records the read exactly as before, then moves focus to the progress list (`aria-label` "Progress of this request", `tabIndex=-1`).
- **Focus moves**:
  - Accept → focus to the Confirm button.
  - Decline → focus to the Reason input.
  - Cancel → focus back to the button that opened the step.
  - The flows still take two actions: Accept, then Confirm.
- Decorative pictures (avatar, notice gauge, item dots) are hidden from assistive technology.

## C5. History

- Each entry is a list item. Its text states who did what ("Request sent by Jason", "Delivered to Melissa", …) and the server date and time. The avatar is hidden from assistive technology. (Unchanged.)

## C6. Text size and layout (A4-FR-10 to A4-FR-12)

- **Font sizes**: every font size is relative to the browser default.
- **At the 16 px default**: the computed sizes equal the V2 pixel values.
- **At 32 px**: the calendar day number, the request reason text, the first History entry and the "Next exchange:" line are each 2.0 times their default size.
- **Breakpoints** are in `em`:
  - At 16 px they match V2: the desktop layout from 1024 px, and the phone rules up to 560 px.
  - At 32 px, laptops use the stacked layout with vertical page scrolling.
  - At every text size, there is no sideways scroll at 375 px.

## C7. Scrollable panels

- Any panel body that can scroll inside the desktop dashboard is keyboard-focusable (`tabIndex=0`).
- Each such body is named by its panel heading, so keyboard and screen-reader users can scroll it.
