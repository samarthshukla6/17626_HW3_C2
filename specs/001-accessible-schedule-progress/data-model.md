# Data Model: Accessible Schedule and Request Progress (A4-CR-4)

This change adds no stored data. The entities below are **derived view models**, computed on every render from the existing schedule rows (`getSchedule()`) and the server clock (`getServerTime()`). The domain and record are unchanged.

## CalendarDay (new; `frontend/src/domain/calendarDays.ts`)

| Field | Type | Source and rule |
|---|---|---|
| `key` | `string` (YYYY-MM-DD, UTC) | the date of the cell |
| `date` | `Date` (UTC midnight) | the date of the cell |
| `dayOfMonth` | `number` | `date.getUTCDate()` |
| `label` | `string` | `formatDateOnly(date)`, for example "Sat 21 Nov" |
| `whose` | `Parent` | the parent whose time begins at the last schedule entry starting at or before 12:00 UTC that day. Before the first entry, Melissa. This is the existing rule in `whoseDay()`, moved unchanged. |
| `markers` | `CalendarMarker[]` | fixed order: `exchange`, `pending`, `agreed`, `today` (rules below) |
| `entryId` | `string \| undefined` | the id of the schedule entry starting that day, if any. If set, the day is an "exchange day" and renders as a button. |

**Marker rules** (each one is the existing rule from `CustodyCalendar.tsx`):

- `exchange`: some schedule entry's `startDateTime` falls on this UTC day.
- `pending`: some entry starting this day has a `pendingLabel`, meaning a request on it is waiting for a response.
- `agreed`: some entry has an `agreedChange` whose `proposedTime` falls on this day.
- `today`: `key` equals the UTC day of the server time.

**Validation**:

- `markers` has no duplicates and is always in the order above.
- `whose` is always `"Melissa"` or `"Jason"`.

## CalendarMarker

`"exchange" | "pending" | "agreed" | "today"`

| Marker | Visible code (added beside the existing dot) | Chip colour (same as the dot) | Spoken word (`strings`) |
|---|---|---|---|
| exchange | E | accent | "exchange" |
| pending | P | amber | "change proposed" |
| agreed | A | green | "agreed change" |
| today | (ring on cell, plus the legend line "Today: Mon 16 Nov") | accent ring | "today" |

## Whose-time code

| Parent | Visible code | Cell colour (unchanged) | Spoken words |
|---|---|---|---|
| Melissa | M | `--melissa-soft` / #9a4a39 | "Melissa's time" |
| Jason | J | `--jason-soft` / #1d6f66 | "Jason's time" |

## CalendarMonth (render-time grouping)

- `weeks: (CalendarDay | null)[][]`: rows of 7 cells, Monday first. A leading `null` pads the days before the 1st, and trailing `null`s fill the last week.
- For November 2026 (the 1st is a Sunday), that gives 6 rows: 6 empty cells, then 30 days, then 6 trailing empty cells.

## Request progress (existing, unchanged)

The request card already holds its progress as text:

- status ("Status: Pending")
- notice label
- one line per item: written, received by server, delivered, read, not delivered, waiting

This change only alters how the card is exposed (an `article`, a description, and focus targets). See [contracts/ui-accessibility-contract.md](contracts/ui-accessibility-contract.md).
