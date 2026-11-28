import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { App } from "../../src/app/App";
import { setupAc1Data, setupPendingFrom } from "./a4cr4Fixtures";

/**
 * A4-CR-4 AC-5 support: axe-core with the WCAG 2.0/2.1 A and AA rule sets on
 * the first screen. jsdom has no layout, so colour contrast is checked in a
 * real browser instead (quickstart.md section 2); every structural rule
 * (names, roles, ARIA, lists, tables, landmarks) runs here on every test run.
 */
async function seriousOrCritical(): Promise<string[]> {
  const result = await axe.run(document.body, {
    runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
    rules: { "color-contrast": { enabled: false } },
  });
  return result.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}

describe("A4-CR-4 AC-5: no serious or critical WCAG A/AA violations (structural rules)", () => {
  it("first screen as Melissa with one pending request from Jason", async () => {
    setupPendingFrom("Jason");
    render(<App />);
    expect(await seriousOrCritical()).toEqual([]);
  });

  it("first screen as Jason with the AC-1 data", async () => {
    setupAc1Data();
    render(<App />);
    await userEvent.setup().click(screen.getByRole("button", { name: "Jason" }));
    expect(await seriousOrCritical()).toEqual([]);
  });
});
