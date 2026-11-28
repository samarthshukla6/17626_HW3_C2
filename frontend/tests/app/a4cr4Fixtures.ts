import { _resetAppSeed } from "../../src/app/App";
import { _resetLog } from "../../src/domain/events";
import { _resetOfflineQueue } from "../../src/domain/offlineQueue";
import { _resetDelivery } from "../../src/domain/delivery";
import { _resetScheduleEntries, setScheduleEntries } from "../../src/domain/schedule";
import { buildMockSchedule } from "../../src/domain/mockData";
import { resetDemoData, saveState } from "../../src/domain/store";
import { _resetRequestIdCounter, createRequest, respond } from "../../src/domain/requests";
import type { Parent } from "../../src/domain/types";

/**
 * A4-CR-4 test data: the built-in demo data after "Reset demo data", server
 * time Mon 16 Nov 2026 09:00. Every helper ends with saveState() so the
 * first render of <App /> (ensureSeeded -> loadState) loads exactly this.
 */
function resetToDemoData(): void {
  localStorage.clear();
  _resetLog();
  _resetOfflineQueue();
  _resetDelivery();
  _resetRequestIdCounter();
  _resetScheduleEntries();
  _resetAppSeed();
  setScheduleEntries(buildMockSchedule());
  resetDemoData();
}

function mustCreate(author: Parent, entryId: string, proposedTime: string): string {
  const result = createRequest({ author, affectedScheduleEntryId: entryId, proposedTime, reason: "Family event" });
  if (!result.ok) {
    throw new Error(`fixture: createRequest failed: ${result.error.message}`);
  }
  return result.value.id;
}

/**
 * AC-1 data: one agreed change to the Fri 20 Nov exchange (moved to 17:00)
 * and one pending request for the Sun 22 Nov exchange (proposed 19:00).
 */
export function setupAc1Data(): void {
  resetToDemoData();
  const agreedId = mustCreate("Jason", "weekend-1-pickup", "2026-11-20T17:00:00.000Z");
  const accepted = respond({ requestId: agreedId, author: "Melissa", decision: "accept" });
  if (!accepted.ok) {
    throw new Error(`fixture: respond failed: ${accepted.error.message}`);
  }
  mustCreate("Jason", "weekend-1-dropoff", "2026-11-22T19:00:00.000Z");
  saveState();
}

/** One pending request from `proposer` for the Fri 20 Nov exchange (AC-2, AC-4, AC-5). */
export function setupPendingFrom(proposer: Parent): string {
  resetToDemoData();
  const id = mustCreate(proposer, "weekend-1-pickup", "2026-11-20T17:00:00.000Z");
  saveState();
  return id;
}
