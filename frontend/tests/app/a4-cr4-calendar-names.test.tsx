import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { computeAccessibleName } from "dom-accessibility-api";
import { App } from "../../src/app/App";
import { formatDateOnly } from "../../src/domain/format";
import type { Parent } from "../../src/domain/types";
import { setupAc1Data, setupPendingFrom } from "./a4cr4Fixtures";

/**
 * A4-CR-4 AC-1 mirror (the group's own check lives in docs/a4/checks/ and is
 * not part of this repo): every November 2026 day must have some element
 * whose accessible name holds its weekday and date, whose time it is, and
 * each marker that applies.
 */
function expectedFor(day: number): string[] {
  const label = formatDateOnly(new Date(Date.UTC(2026, 10, day)));
  const words = [label, day === 21 || day === 22 ? "Jason's time" : "Melissa's time"];
  if (day === 20 || day === 22) words.push("exchange");
  if (day === 20) words.push("agreed");
  if (day === 22) words.push("proposed");
  if (day === 16) words.push("today");
  return words;
}

function passingDays(): number[] {
  const names = Array.from(document.body.querySelectorAll("*")).map((el) => computeAccessibleName(el));
  const passing: number[] = [];
  for (let day = 1; day <= 30; day += 1) {
    const words = expectedFor(day);
    if (names.some((name) => words.every((w) => name.includes(w)))) {
      passing.push(day);
    }
  }
  return passing;
}

async function viewAs(parent: Parent): Promise<void> {
  if (parent === "Jason") {
    await userEvent.setup().click(screen.getByRole("button", { name: "Jason" }));
  }
}

describe("A4-CR-4 AC-1: every calendar day is announced in full", () => {
  beforeEach(() => {
    setupAc1Data();
  });

  for (const parent of ["Melissa", "Jason"] as const) {
    it(`announces 30 of 30 November days as ${parent}`, async () => {
      render(<App />);
      await viewAs(parent);
      expect(screen.getByText("November 2026")).toBeInTheDocument();
      const passing = passingDays();
      console.log(`AC-1 mirror (${parent}): ${passing.length} of 30 days pass`);
      expect(passing).toHaveLength(30);
    });
  }

  it("keeps the exchange buttons and opens an exchange in one click", async () => {
    const user = userEvent.setup();
    render(<App />);
    const fri = screen.getByRole("button", { name: "Open Fri 20 Nov" });
    expect(fri).toHaveAccessibleDescription("Melissa's time, exchange, agreed change");
    const sun = screen.getByRole("button", { name: "Open Sun 22 Nov" });
    expect(sun).toHaveAccessibleDescription("Jason's time, exchange, change proposed");

    await user.click(sun);
    expect(screen.getByRole("button", { name: "Open Sun 22 Nov" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("schedule-row-weekend-1-dropoff")).toBeInTheDocument();
  });

  it("exposes the month as a table with full weekday headers", () => {
    render(<App />);
    const table = screen.getByRole("table", { name: "November 2026" });
    const headers = within(table).getAllByRole("columnheader");
    expect(headers.map((h) => computeAccessibleName(h))).toEqual([
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ]);
    expect(within(table).getAllByRole("row")).toHaveLength(7);
    expect(within(table).getByRole("cell", { name: "Sat 21 Nov, Jason's time" })).toBeInTheDocument();
  });
});

describe("A4-CR-4 AC-3: whose time and markers are visible as text", () => {
  function codesOf(dayLabel: string): string[] {
    const cell = screen
      .getAllByRole("cell")
      .find((c) => computeAccessibleName(c).includes(dayLabel))!;
    return Array.from(cell.querySelectorAll(".calendar__codes > *")).map((el) => el.textContent ?? "");
  }

  it("shows M/J and the E, P, A codes in the cells, and explains them in the legend", () => {
    setupAc1Data();
    render(<App />);
    expect(codesOf("Sat 21 Nov")).toEqual(["J"]);
    expect(codesOf("Fri 20 Nov")).toEqual(["M", "E", "A"]);
    expect(codesOf("Sun 22 Nov")).toEqual(["J", "E", "P"]);
    expect(codesOf("Mon 16 Nov")).toEqual(["M"]);

    const legend = document.querySelector(".calendar__legend") as HTMLElement;
    for (const text of [
      "Melissa's time",
      "Jason's time",
      "Exchange",
      "Change proposed",
      "Agreed change",
      "Today: Mon 16 Nov",
    ]) {
      expect(within(legend).getByText(text, { exact: false })).toBeInTheDocument();
    }
    const legendCodes = Array.from(legend.querySelectorAll(".calendar__code, .calendar__chip")).map(
      (el) => el.textContent,
    );
    expect(legendCodes).toEqual(["M", "J", "E", "P", "A"]);
  });

  it("shows delivery and read as text on the proposer's card after the other parent opens it", async () => {
    setupPendingFrom("Jason");
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Open details" }));
    await user.click(screen.getByRole("button", { name: "Jason" }));
    const card = screen.getByRole("article");
    expect(within(card).getByText(/^Delivered \d\d:\d\d$/)).toBeInTheDocument();
    expect(within(card).getByText(/^Read \d\d:\d\d$/)).toBeInTheDocument();
  });
});
