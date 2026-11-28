# Phase 0 Research: Accessible Schedule and Request Progress (A4-CR-4)

The plan's Technical Context left no NEEDS CLARIFICATION items. The decisions below settle the design choices that the spec left to planning.

## R1. Calendar semantics: ARIA table built from divs

- **Decision**: The calendar uses these roles:
  - `role="table"`, with `aria-labelledby` pointing to the month label
  - one `role="row"` for the weekday headers, holding seven `role="columnheader"` cells
  - one `role="row"` per week, holding `role="cell"` items

  Empty leading cells are `role="cell"` with no content.
  Each row is its own CSS grid of seven `minmax(0, 1fr)` columns. The table is a flex column, so on desktop the rows still share the height equally.
- **Rationale**:
  - A month is tabular data. VoiceOver and other screen readers offer table navigation, such as VO+arrows, and announce row and column headers.
  - `cell` and `row` take their accessible name from their content in ARIA 1.2, as `dom-accessibility-api` and browsers implement it. So a non-interactive day gets a real name without putting `aria-label` on a generic `span`, which ARIA prohibits and axe flags.
  - Explicit roles survive any CSS `display` value. A native `<table>` with `display: grid` loses its semantics in some WebKit versions.
- **Alternatives considered**:
  - **Native `<table>`**: needs a full layout rewrite and risks losing semantics under grid or flex display.
  - **`role="grid"`**: implies arrow-key roving focus, which we would have to implement. A half-working grid is worse than a table.
  - **`<ol>` of days**: `listitem` has no name from content, so non-exchange days would have no name.
  - **`aria-label` on spans**: prohibited on the generic role, and flagged by axe as `aria-prohibited-attr`.

## R2. What each day says to assistive technology

- **Decision**:
  - **Non-exchange day**: the cell contains visually hidden text, for example "Sat 21 Nov, Jason's time".
  - **Exchange day**: the cell contains the existing button, whose accessible name stays exactly `Open <Ddd D Mon>`, for example "Open Fri 20 Nov", plus a visually hidden details span, for example "Melissa's time, exchange, agreed change". The button references that span through `aria-describedby`.
  - **Visible digits and codes** are `aria-hidden`, so they are not read twice.
  - **Order** is fixed: date, whose time, exchange, change proposed, agreed change, today.
  - **Words**: "<Parent>'s time", "exchange", "change proposed", "agreed change", "today". All come from `copy/strings.ts`.
- **Rationale**:
  - The cell's computed name then always holds the weekday and date, whose time, and every marker. That is what the AC-1 check reads, for every element.
  - The button name stays "Open Fri 20 Nov", so the existing tests (`app.test.tsx`, `t084-t085-review-fixes.test.tsx`) pass unmodified.
  - VoiceOver reads a button's description after its name, so a Tab user also hears whose time it is and the markers.
  - The words match the legend that sighted parents already see, and contain the AC-1 terms "exchange", "proposed", "agreed" and "today".
- **Alternatives considered**:
  - **Putting everything in the button name**: changes the names three existing tests query by exact match.
  - **Only an `aria-label` on the cell**: VoiceOver ignores author names on table cells in some versions; text content is the most reliable.

## R3. Visible text for whose time and markers (readable at 375 px)

- **Decision**: Under the date number, each day cell shows a row of small text codes:
  - the whose-time initial, **M** or **J**, in the cell's own parent colour
  - lettered chips **E** (exchange), **P** (change proposed) and **A** (agreed change)

  Each chip uses the colour of its marker's dot: accent, amber and green. The chip is a soft background with a coloured border and dark text, at ≥4.5:1 contrast. **The existing 6 px dots stay exactly where they are** (A4-FR-03). The cell gets enough padding that the code row never overlaps them.

  The legend keeps the avatars and colours, and adds the codes:
  - "M Melissa's time", "J Jason's time"
  - "E Exchange", "P Change proposed", "A Agreed change"
  - "Today: Mon 16 Nov", shown with the ring swatch whenever the shown month contains today

  The weekday headers become two letters ("Mo Tu We Th Fr Sa Su"), so the parent initial "M" is not confused with Monday. Each header also has a hidden full weekday name.
- **Rationale**:
  - Single letters fit a 42 px wide cell at 375 px, even at 32 px text: the date is 24 px and a chip is about 22 px wide. Chips wrap onto a second line when needed.
  - Full words would not fit at 32 px. A separate text list of marked days would grow with every exchange and push the laptop layout past 768 px.
  - The dots stay, and the chips repeat their colours next to the letter, so sighted parents scan the calendar the same way. Text is added beside the colour and nothing is removed (A4-FR-03, AC-3 boundary).
  - The parent's own colour stays on the whole cell.
  - "Today" appears as text in the legend because a fourth code would crowd the cell. The ring stays on the cell itself.
- **Alternatives considered**:
  - **Replacing the dots with the chips**: rejected because A4-FR-03 requires the dots to stay. Instead, the phone cell becomes taller (`min-height` in `em`) so the dots and the code row fit together.
  - **Full names ("Jason")**: do not fit at 32 px.
  - **A text list of marked days below the calendar**: unbounded height on desktop.
  - **Icons or symbols**: these are pictures, which is exactly what the change request asks not to rely on.

**Adjustments found during browser verification (T018)**:

- **Laptops (≥64em)**: a two-line cell (date above codes) did not fit the 40 px weeks at 1366×768, and weeks overlapped. In the laptop layout, the date and its codes therefore share one centred line, for example "16 M". Exchange days, which carry more codes, get `padding-bottom: 10px`, so their wrapped second line stays above the bottom dot.
- **Calendar weeks** share the height equally, but never shrink below their text (`min-height: min-content`). On screens shorter than the boundary sizes, the calendar panel scrolls inside itself, like the other panels, instead of letting weeks overlap. Measured with no overlap and no page scroll at 1440×900, 1366×768, 1280×720 and 1024×768.
- **Dates never split**: `.calendar__date` is `white-space: nowrap`, and phone cells use 1 px side padding, so "20" at 32 px stays on one line in a 42 px cell. Only the code row wraps.

## R4. Text that scales with the browser text size

- **Decision**:
  - `:root` keeps the browser default font size (`100%`). `body` gets `font: 0.9375rem/1.45` (15 px at default).
  - Every `font-size` in `index.css` becomes `px / 16` rem, for example 12px → 0.75rem and 12.5px → 0.78125rem.
  - The SVG text in the decorative gauge stays as it is, because the gauge is `aria-hidden` and has a text twin.
- **Rationale**:
  - `rem` follows the browser's default text size. That is what Chrome's Settings > Appearance > Font size and the CDP `Page.setFontSizes` change.
  - Dividing by 16 gives the exact old pixel sizes at the default, and exactly twice those sizes at 32 px. The ratio is 2.0, which meets the target.
- **Alternatives considered**:
  - **`em` throughout**: compounding makes exact parity harder.
  - **A root size of `93.75%` with rem relative to 15 px**: works, but every conversion needs `/15`, which is error-prone.
  - **CSS `zoom` or a JS text-size setting**: does not respond to the browser setting.

## R5. Breakpoints that respond to text size

- **Decision**: Media queries move from `px` to `em`, using 16 px as the base:
  - 1024px → `64em`
  - 1023px → `63.99em`
  - 1279px → `79.99em`
  - 560px → `35em`
- **Rationale**:
  - In media queries, `em` is the browser's initial font size, which the text-size setting changes. At 16 px, the breakpoints are identical to today's.
  - At 32 px, a 1440 px laptop counts as narrower than 128em, so it gets the stacked layout with normal vertical scrolling and no clipped panels. That matches clarification 2: at 32 px, vertical scrolling is allowed and sideways scrolling never is. It also satisfies 1.4.4 on laptops.
  - Phones at 375 px get the same phone rules at every text size.
- **Alternatives considered**: Keeping `px` breakpoints would leave the fixed-height desktop layout at 32 px, so panels would clip the doubled text.

## R6. No sideways scrolling at 375 px and 32 px

- **Decision**:
  - Calendar cells drop the fixed `aspect-ratio` on phones, and use `min-height` in `em`.
  - Code rows use `flex-wrap`.
  - Any `white-space: nowrap` text that can exceed the viewport is allowed to wrap below the phone breakpoint: chips, `.upcoming__item` and `.viewing-as__current`.
  - `overflow-wrap: anywhere` applies to text containers.
  - `.card-grid` uses `minmax(min(320px, 100%), 1fr)`.
- **Rationale**:
  - The page already sets `overflow-x: hidden`, but that hides overflow rather than preventing it. A check that compares `scrollWidth` with `clientWidth` would still catch the overflow, and clipped text breaks 1.4.4.
  - The check is done in a real Chrome at 32 px (see R10).

## R7. Contrast (1.4.3)

Measured with the WCAG relative-luminance formula:

| Token / use | Before | After | Ratio after (on white / its soft bg) |
|---|---|---|---|
| `--ink-faint` (hints, weekday headers, times, tagline) | #8d93a5, 3.07 | #5f667a | ≥5.6 / ≥4.7 |
| `--ok` (agreed status, nothing-waiting, online chip, toast) | #2f9e6f, 3.36 | #1f7a55 | 5.29 / 4.60 on `--ok-soft` |
| `--off` (offline chip, form errors) | #c2584c, 3.58 | #a3443a | 6.10 / 4.98 on `--off-soft` |
| Amber text (#9a6a17 on `--amber-soft`) | 4.22 | #7d5512 | 5.91 |
| Non-exchange days at 72 % opacity | ≈3.1 | opacity removed; non-exchange days stay distinct through lighter weight (500 against 700) | 5.22 (Melissa), 5.19 (Jason) |
| Accent text on `--accent-soft` | 4.57 | unchanged; code chips use `#4b4bc4` | 5.77 |

- **Neutrality (AC-5 boundary)**: Melissa's and Jason's day colours are already equal in contrast (5.22 and 5.19), and stay unchanged and equally prominent. The fill colours `--melissa`, `--jason`, `--amber` and `--accent` are kept for non-text use: borders and chip borders.

## R8. Request cards and screen-reader flow (AC-4)

- **Decision**:
  - The card root becomes `<article aria-labelledby="<summary id>">`.
  - "Open details" keeps its name and gets `aria-describedby` pointing to the summary.
  - After it is activated, focus moves to the progress list, which gets `tabIndex=-1` and `aria-label` "Progress of this request". Reads are recorded exactly as before.
  - After Accept or Decline, focus moves to the first new control: Confirm for accept, or the Reason input for decline. Cancel returns focus to the button that opened the step.
  - Focus is moved with refs and `useEffect`, never through extra user actions.
- **Rationale**:
  - Today, activating Open details, Accept or Decline removes the focused button, and VoiceOver focus falls back to the page body. A blind parent then has to search again for Confirm.
  - Moving focus keeps the parent at two actions, Accept then Confirm (product FR-006).
  - `article` lets VoiceOver jump between cards and announces whose request each card is.
- **Alternatives considered**:
  - **A live-region announcement only**: the parent still has to find Confirm.
  - **Renaming "Open details" to include the proposer**: two existing tests query the exact name.

## R9. Focusable scroll regions (axe `scrollable-region-focusable`, WCAG 2.1.1)

- **Decision**: The card bodies that scroll inside the desktop dashboard (Requests, Selected exchange, History) get `tabIndex={0}`. Each gets `role="group"` and `aria-labelledby` pointing to its panel heading. A group is not a landmark, so there is no duplicate landmark inside the labelled `<section>`. `aria-labelledby` on a role-less div would be prohibited.
- **Rationale**: On a 1440×900 screen, History overflows and contains no focusable element. axe rates that a serious violation, and keyboard users could not scroll it.

## R10. How we verify locally (the group's checks are outside this repo)

- **Decision**:
  - **In-repo, run by `npm test`**:
    - an AC-1 mirror test, which builds the AC-1 data through the domain API, renders `App` as each parent, computes every element's accessible name with `dom-accessibility-api`, and expects 30 of 30 days to pass
    - unit tests for the CalendarDay builder
    - an axe-core run in jsdom with the `wcag2a`, `wcag2aa`, `wcag21a` and `wcag21aa` tags. `color-contrast` is disabled, because jsdom has no layout.
  - **Out of repo, in the scratchpad**: a puppeteer-core script, using the installed Chrome against `vite preview`, that repeats the group's browser checks:
    - `Page.setFontSizes` at 16 and 32 px, with the four font-size ratios and a sideways-scroll test
    - axe-core at 1440×900 and 375×812
    - the Accept button's top position
    - laptop page scroll at 1366×768 and 1440×900
    - greyscale and deuteranopia screenshots
- **Rationale**:
  - The spec says the group keeps the acceptance checks outside the code under test, so we don't write files into `docs/a4/checks/`.
  - The in-repo tests guard against regressions. The scratchpad script gives evidence for the browser-only criteria.
- **Alternatives considered**: Adding puppeteer as a project dependency, which is too heavy for a test-only need that runs only once here.
