/**
 * A4-CR-4 acceptance check AC-1 (docs/a4/quality-requirement.md).
 *
 * Prepared for the group before Step 4, not by either implementing agent, and
 * kept in docs/a4/checks so that neither mode branch can see it. To run it on a
 * branch, copy this file to frontend/tests/a4/ in that working copy, run
 * `npx vitest run tests/a4` from frontend/, then delete the copy. Never commit
 * it to a mode branch.
 *
 * If an agent renamed a domain function used below, fix only the import.
 * Never change an expectation.
 */
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { computeAccessibleName } from "dom-accessibility-api";
import { App, _resetAppSeed } from "../../src/app/App";
import { _resetLog } from "../../src/domain/events";
import { _resetOfflineQueue } from "../../src/domain/offlineQueue";
import { _resetScheduleEntries } from "../../src/domain/schedule";
import { createRequest, respond } from "../../src/domain/requests";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const TODAY = 16; // mock server time Mon 16 Nov 2026 09:00
const EXCHANGE_DAYS = [20, 22];
const JASON_DAYS = [21, 22]; // Jason's time for most of the day (pickup Fri 18:00, drop-off Sun 18:00)
const PROPOSED_DAY = 22;
const AGREED_DAY = 20;

function freshApp(): void {
  localStorage.clear();
  _resetLog();
  _resetOfflineQueue();
  _resetScheduleEntries();
  _resetAppSeed();
}

/** Every element whose accessible name mentions that day with its weekday. */
function namesForDay(day: number): string[] {
  const wkd = WEEKDAYS.at(new Date(Date.UTC(2026, 10, day)).getUTCDay());
  // Accepts "Fri 20 Nov", "Friday 20 November" or "Friday, November 20"; the weekday must be right.
  const pattern = new RegExp(`\\b${wkd}\\w*,? (${day} Nov|Nov\\w* ${day}\\b)`, "i");
  const names: string[] = [];
  document.body.querySelectorAll("*").forEach((el) => {
    const name = computeAccessibleName(el);
    if (name && pattern.test(name)) names.push(name);
  });
  return names;
}

function dayPasses(day: number): boolean {
  const owner = JASON_DAYS.includes(day) ? /jason'?s time/i : /melissa'?s time/i;
  return namesForDay(day).some(
    (name) =>
      owner.test(name) &&
      (!EXCHANGE_DAYS.includes(day) || /exchange/i.test(name)) &&
      (day !== TODAY || /today/i.test(name)) &&
      (day !== PROPOSED_DAY || /propos/i.test(name)) &&
      (day !== AGREED_DAY || /agreed/i.test(name)),
  );
}

// Generous limit: reading the accessible name of every element is slow in
// jsdom (about 6 s per viewer on a slower machine), and Vitest's 5 s default
// would report a timeout even when all 30 days pass.
const AC1_TIMEOUT_MS = 120_000;

describe("AC-1: every calendar day names its date, whose time it is and its markers", () => {
  beforeEach(freshApp);

  it(
    "names all 30 days of November 2026 as each parent (target 30/30, minimum 30/30)",
    async () => {
      render(<App />);
      const agreed = createRequest({
        author: "Jason",
        affectedScheduleEntryId: "weekend-1-pickup",
        proposedTime: "2026-11-20T17:00:00.000Z",
        reason: "Earlier finish",
      });
      if (agreed.ok) respond({ requestId: agreed.value.id, author: "Melissa", decision: "accept" });
      createRequest({
        author: "Jason",
        affectedScheduleEntryId: "weekend-1-dropoff",
        proposedTime: "2026-11-22T19:00:00.000Z",
        reason: "Traffic on the way back",
      });
      // Switching viewer re-renders the app with the new state. The criterion
      // asks for "either parent", so the 30 days are read once as each parent.
      const user = userEvent.setup();
      const results: Record<string, number> = {};
      for (const viewer of ["Jason", "Melissa"] as const) {
        await user.click(screen.getByRole("button", { name: viewer }));
        const passing = Array.from({ length: 30 }, (_, i) => i + 1).filter(dayPasses);
        const failing = Array.from({ length: 30 }, (_, i) => i + 1).filter((d) => !passing.includes(d));
        results[viewer] = passing.length;
        console.log(`AC-1 result as ${viewer}: ${passing.length}/30 days pass; failing: ${failing.join(", ") || "none"}`);
        for (const d of failing.slice(0, 3)) console.log(`  ${d} Nov names: ${namesForDay(d).join(" | ") || "(no element names this day)"}`);
      }
      const worst = Math.min(...Object.values(results));
      console.log(`AC-1 result: ${worst}/30 days pass (lower of the two parents)`);
      expect(results).toEqual({ Jason: 30, Melissa: 30 });
    },
    AC1_TIMEOUT_MS,
  );
});
