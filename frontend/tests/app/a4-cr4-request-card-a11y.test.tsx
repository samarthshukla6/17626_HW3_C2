import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../../src/app/App";
import { getChangeRequest } from "../../src/domain/requests";
import { setupPendingFrom } from "./a4cr4Fixtures";

/**
 * A4-CR-4 AC-4 support (contract C4): as Jason, with a pending request from
 * Melissa for the Fri 20 Nov exchange, a screen-reader user can reach the
 * request, hear whether it was delivered, and accept it in two actions,
 * with focus following each action.
 */
describe("A4-CR-4: request card for screen-reader users", () => {
  let requestId: string;

  beforeEach(async () => {
    requestId = setupPendingFrom("Melissa");
    render(<App />);
    await userEvent.setup().click(screen.getByRole("button", { name: "Jason" }));
  });

  function requestsPanel(): HTMLElement {
    // The heading carries the waiting-count badge, e.g. "Requests 1".
    return screen.getByRole("group", { name: /^Requests/ });
  }

  it("is an article named by its summary, inside the Requests panel", () => {
    const article = within(requestsPanel()).getByRole("article");
    expect(article).toHaveAccessibleName(/^Melissa proposed Fri 20 Nov 17:00 — Family event$/);
  });

  it("describes Open details with the summary and lands on the progress list, recording the read", async () => {
    const user = userEvent.setup();
    const open = screen.getByRole("button", { name: "Open details" });
    expect(open).toHaveAccessibleDescription("Melissa proposed Fri 20 Nov 17:00 — Family event");

    await user.click(open);
    const progress = screen.getByRole("list", { name: "Progress of this request" });
    expect(progress).toHaveFocus();
    expect(within(progress).getByText(/^Delivered \d\d:\d\d$/)).toBeInTheDocument();
    expect(within(screen.getByRole("group", { name: "History" })).getByText("Read by Jason")).toBeInTheDocument();
  });

  it("moves focus Accept -> Confirm and accepts in exactly two actions", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Accept" })); // action 1
    expect(screen.getByRole("button", { name: "Confirm" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Confirm" })); // action 2
    expect(getChangeRequest(requestId)?.status).toBe("Agreed");
  });

  it("moves focus Decline -> Reason, and Cancel back to Decline", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Decline" }));
    expect(screen.getByLabelText("Reason")).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("button", { name: "Decline" })).toHaveFocus();
    expect(getChangeRequest(requestId)?.status).toBe("Pending");
  });

  it("returns focus to Accept when an accept is cancelled", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Accept" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("button", { name: "Accept" })).toHaveFocus();
  });
});
