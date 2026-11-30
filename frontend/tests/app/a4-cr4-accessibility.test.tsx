import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { computeAccessibleName } from "dom-accessibility-api";
import { App, _resetAppSeed } from "../../src/app/App";
import { RequestCard } from "../../src/app/RequestCard";
import { _resetLog } from "../../src/domain/events";
import { _resetOfflineQueue } from "../../src/domain/offlineQueue";
import { setScheduleEntries, _resetScheduleEntries } from "../../src/domain/schedule";
import { buildMockSchedule } from "../../src/domain/mockData";
import { resetDemoData } from "../../src/domain/store";
import { createRequest, getChangeRequest, respond, _resetRequestIdCounter } from "../../src/domain/requests";
import { BANNED_WORDS, strings } from "../../src/copy/strings";
import { resetDomain, FRI_20_NOV } from "../domain/testHelpers";
import type { Parent } from "../../src/domain/types";

/**
 * A4-CR-4 (AC-1): with the demo data, an agreed change to the Fri 20 Nov
 * exchange (moved to 17:00) and a pending request for the Sun 22 Nov exchange
 * (proposed 19:00), every November day has an element whose accessible name
 * gives its weekday and date, whose time it is, and each marker that applies.
 */
function seedAc1Data(): void {
  localStorage.clear();
  _resetLog();
  _resetOfflineQueue();
  _resetScheduleEntries();
  _resetRequestIdCounter();
  _resetAppSeed();
  setScheduleEntries(buildMockSchedule());
  resetDemoData();
  const agreed = createRequest({
    author: "Melissa",
    affectedScheduleEntryId: "weekend-1-pickup",
    proposedTime: "2026-11-20T17:00:00.000Z",
    reason: "School concert ends early",
  });
  if (!agreed.ok) throw new Error("seed failed");
  respond({ requestId: agreed.value.id, author: "Jason", decision: "accept" });
  const pending = createRequest({
    author: "Jason",
    affectedScheduleEntryId: "weekend-1-dropoff",
    proposedTime: "2026-11-22T19:00:00.000Z",
    reason: "Dispatch changed my route",
  });
  if (!pending.ok) throw new Error("seed failed");
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function expectedFor(day: number): { date: string; must: string[]; mustNot: string[] } {
  const weekday = WEEKDAYS[new Date(Date.UTC(2026, 10, day)).getUTCDay()];
  const parent = day === 21 || day === 22 ? "Jason's time" : "Melissa's time";
  const markers = [
    day === 20 || day === 22 ? "exchange" : "",
    day === 20 ? "agreed" : "",
    day === 22 ? "proposed" : "",
    day === 16 ? "today" : "",
  ].filter(Boolean);
  const unused = ["exchange", "agreed", "proposed", "today"].filter((m) => !markers.includes(m));
  return { date: `${weekday} ${day} Nov`, must: [parent, ...markers], mustNot: unused };
}

describe("A4-CR-4 AC-1: every calendar day is announced in words", () => {
  beforeEach(seedAc1Data);

  for (const viewer of ["Melissa", "Jason"] as Parent[]) {
    it(`names all 30 November days with weekday, date, parent and markers, as ${viewer}`, async () => {
      const user = userEvent.setup();
      render(<App />);
      if (viewer === "Jason") {
        await user.click(screen.getByRole("button", { name: "Jason" }));
      }
      const calendar = screen.getByRole("table", { name: "November 2026" });
      const names = within(calendar).getAllByRole("cell").map((el) => computeAccessibleName(el));

      let passing = 0;
      for (let day = 1; day <= 30; day += 1) {
        const { date, must, mustNot } = expectedFor(day);
        const name = names.find((n) => n.startsWith(`${date},`));
        expect(name, date).toBeDefined();
        for (const text of must) expect(name, date).toContain(text);
        for (const text of mustNot) expect(name, date).not.toContain(text);
        passing += 1;
      }
      expect(passing).toBe(30);
    });
  }

  it("shows the same facts as text on screen: an initial per day and a list of marked days", () => {
    render(<App />);
    const notes = screen.getByRole("list", { name: "Marked days, November 2026" });
    const lines = within(notes).getAllByRole("listitem").map((li) => li.textContent);
    expect(lines).toEqual([
      "Mon 16 Nov: today",
      "Fri 20 Nov: exchange (court plan 18:00), agreed change to 17:00",
      "Sun 22 Nov: exchange (court plan 18:00), change proposed for 19:00",
    ]);
    const initials = Array.from(document.querySelectorAll(".calendar__who")).map((el) => el.textContent);
    expect(initials).toHaveLength(30);
    expect(initials[20]).toBe("J"); // Sat 21 Nov
    expect(initials[21]).toBe("J"); // Sun 22 Nov
    expect(initials.filter((i) => i === "M")).toHaveLength(28);
  });

  it("keeps exchange days as one-click buttons that open the exchange next to the calendar", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Open Sun 22 Nov" }));
    const exchange = screen.getByRole("region", { name: "Selected exchange" });
    expect(within(exchange).getByText("Sun 22 Nov 18:00, drop-off, Melissa's time begins (court plan)")).toBeInTheDocument();
  });
});

describe("A4-CR-4 AC-4: focus follows the two-action respond flow", () => {
  beforeEach(() => {
    resetDomain([FRI_20_NOV], "2026-11-16T09:00:00.000Z");
  });

  function renderPendingFromMelissa(onAnnounce?: (text: string) => void) {
    const created = createRequest({
      author: "Melissa",
      affectedScheduleEntryId: FRI_20_NOV.id,
      proposedTime: "2026-11-20T17:00:00.000Z",
      reason: "School concert ends early",
    });
    if (!created.ok) throw new Error("seed failed");
    render(
      <RequestCard
        request={getChangeRequest(created.value.id)!}
        viewer="Jason"
        onChanged={() => {}}
        onAnnounce={onAnnounce}
      />,
    );
    return created.value.id;
  }

  it("gives each request card a heading a screen reader can jump to", () => {
    renderPendingFromMelissa();
    expect(
      screen.getByRole("heading", { name: "Melissa proposed Fri 20 Nov 17:00 — School concert ends early" }),
    ).toBeInTheDocument();
  });

  it("moves focus to the details after Open details, which then show the delivery", async () => {
    const user = userEvent.setup();
    renderPendingFromMelissa();
    await user.click(screen.getByRole("button", { name: "Open details" }));
    const details = screen.getByRole("list", { name: "Details of Melissa's request" });
    expect(details).toHaveFocus();
    expect(within(details).getByText("Delivered 09:00")).toBeInTheDocument();
  });

  it("moves focus to Confirm after Accept, back to Accept on Cancel, and announces the result", async () => {
    const user = userEvent.setup();
    const announced: string[] = [];
    const id = renderPendingFromMelissa((text) => announced.push(text));
    await user.click(screen.getByRole("button", { name: "Accept" }));
    expect(screen.getByRole("button", { name: "Confirm" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("button", { name: "Accept" })).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "Accept" })); // action 1
    await user.click(screen.getByRole("button", { name: "Confirm" })); // action 2
    expect(getChangeRequest(id)?.status).toBe("Agreed");
    expect(announced).toEqual(["You accepted Melissa's request. Status: Agreed"]);
  });

  it("moves focus to the Reason field after Decline", async () => {
    const user = userEvent.setup();
    renderPendingFromMelissa();
    await user.click(screen.getByRole("button", { name: "Decline" }));
    expect(screen.getByLabelText("Reason")).toHaveFocus();
  });
});

describe("A4-CR-4: new wording is the same for both parents and avoids FR-012's word list", () => {
  it("every new string avoids every banned word", () => {
    const samples = (["Melissa", "Jason"] as Parent[]).flatMap((p) => [
      strings.parentInitial(p),
      strings.timeBegins(p, "pickup"),
      strings.timeBegins(p, "dropoff"),
      strings.requestDetailsLabel(p),
      strings.respondedAnnouncement("accept", p),
      strings.respondedAnnouncement("decline", p),
      strings.calendarDayName("Sat 21 Nov", [strings.parentsTime(p)]),
    ]);
    samples.push(
      strings.calendarToday(),
      strings.calendarTodayMarker(),
      strings.calendarExchangeMarker("18:00"),
      strings.calendarAgreedMarker("17:00"),
      strings.calendarProposedMarker("19:00"),
      strings.calendarDayNote("Fri 20 Nov", ["exchange (court plan 18:00)"]),
      strings.calendarNotesLabel("November 2026"),
      strings.previousMonth(),
      strings.nextMonth(),
    );
    for (const text of samples) {
      for (const banned of BANNED_WORDS) {
        expect(text.toLowerCase()).not.toContain(banned);
      }
    }
    expect(strings.respondedAnnouncement("accept", "Jason")).toBe(
      strings.respondedAnnouncement("accept", "Melissa").replace("Melissa", "Jason"),
    );
  });
});
