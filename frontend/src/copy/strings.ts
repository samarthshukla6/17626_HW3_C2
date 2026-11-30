import type { EventType, Parent } from "../domain/types";

/**
 * FR-012's closed banned-word list. Every string this module exports is
 * checked against it (tests/domain/strings.test.ts, tests/domain/req-12.test.ts).
 * "overdue" describes the request, not a person, and is allowed.
 */
export const BANNED_WORDS = [
  "late",
  "unreliable",
  "failed",
  "ignored",
  "refused",
  "missed",
  "no-show",
] as const;

export const strings = {
  nothingWaiting: (): string => "Nothing is waiting for you.",

  waitingForYou: (otherParent: Parent, date: string): string =>
    `Waiting for you: respond to ${otherParent}'s request for ${date}`,

  nextExchange: (
    dateTime: string,
    location: string,
    whoseTimeBegins: Parent,
    kind: "pickup" | "dropoff" = "pickup",
  ): string =>
    kind === "dropoff"
      ? `Next exchange: ${dateTime}, ${location}, ${whoseTimeBegins}'s time begins`
      : `Next exchange: ${dateTime}, ${location}, ${whoseTimeBegins}'s weekend begins`,

  missingReasonOnCreate: (): string => "Add a reason for the change",

  missingReasonOnDecline: (): string => "Add a reason for declining",

  eventAlreadyStarted: (): string => "This exchange has already started, so it can't be changed.",

  entryHasPendingRequest: (): string =>
    "This exchange already has a pending request. It needs a response or a withdrawal first.",

  changeProposedWaiting: (): string => "Change proposed, waiting for response",

  agreedChangeLabel: (): string => "Agreed change",

  changedByAgreementOriginalKept: (): string => "Changed by agreement, original kept",

  noticeGiven: (hours: number): string => `${hours} h notice at server`,

  shortNoticeGiven: (hours: number): string =>
    `Short notice: ${hours} h at server (plan asks for 48 h)`,

  writtenNoticeContext: (hours: number): string =>
    `Written ${hours} h before (device time, not verified)`,

  overdueFlag: (): string => "Awaiting response, overdue",

  lapsedMessage: (): string => "No response before the exchange, original schedule applied.",

  savedOnDeviceNotSentYet: (): string => "Saved on this device, not sent yet",

  notSentYet: (): string => "Not sent yet",

  waitingForOfflineParent: (): string => "Waiting to be delivered (other parent offline)",

  waitingForDelivery: (): string => "Waiting to be delivered",

  requestSubmitted: (): string => "Request submitted",

  notDelivered: (): string => "Not delivered",

  deliveredAt: (time: string): string => `Delivered ${time}`,

  readAt: (time: string): string => `Read ${time}`,

  notDeliveredAt: (time: string): string => `Not delivered ${time}`,

  /**
   * T066: a neutral label for an item in a request's list, replacing the
   * raw event type ("create", "accept", ...). Covers every item type REQ-09
   * tracks delivery/read for (create, accept, decline, edit, withdraw,
   * follow-up, dispute-note) - "delivered"/"read"/"delivery-failed" are
   * never themselves "items" shown this way.
   */
  itemLabel: (type: EventType, author: Parent): string => {
    switch (type) {
      case "create":
        return `Request sent by ${author}`;
      case "accept":
        return `Accepted by ${author}`;
      case "decline":
        return `Declined by ${author}`;
      case "edit":
        return `Edited by ${author}`;
      case "withdraw":
        return `Withdrawn by ${author}`;
      case "follow-up":
        return `Follow-up from ${author}`;
      case "dispute-note":
        return `Dispute note from ${author}`;
      default:
        return `${author} - ${type}`;
    }
  },

  /**
   * T086 (REQ-02, REQ-11, REQ-12, F-14): readable, neutral label for every
   * entry in the History area, including the delivery and read entries,
   * which are authored on behalf of the recipient's app.
   */
  historyLabel: (type: EventType, author: Parent): string => {
    switch (type) {
      case "delivered":
        return `Delivered to ${author}`;
      case "read":
        return `Read by ${author}`;
      case "delivery-failed":
        return `Not delivered to ${author}`;
      default:
        return strings.itemLabel(type, author);
    }
  },

  // Step 6b visual redesign: labels for the dashboard layout. Kept here so
  // the FR-012 banned-word scan covers them too.
  appName: (): string => "CoParent Record",
  appTagline: (): string => "Shared custody schedule",
  greeting: (viewer: Parent): string => `Hi ${viewer}`,
  serverTimeChip: (time: string): string => `Server time ${time}`,
  connectionChip: (online: boolean): string => (online ? "Online" : "Offline"),
  nextExchangeTitle: (): string => "Coming up",
  waitingTitle: (): string => "Waiting for you",
  calendarTitle: (): string => "Custody calendar",
  timeUntil: (days: number, hours: number): string =>
    days > 0 ? `in ${days} d ${hours} h` : hours > 0 ? `in ${hours} h` : "starting now",
  parentsTime: (parent: Parent): string => `${parent}'s time`,
  calendarExchange: (): string => "Exchange",
  calendarChange: (): string => "Agreed change",
  calendarPending: (): string => "Change proposed",
  // F-15: one screen, labelled panels, no navigation between sections.
  scheduleTitle: (): string => "Schedule",
  requestsTitle: (): string => "Requests",
  historyTitle: (): string => "History",
  calendarHint: (): string => "Choose a marked day to open that exchange.",
  selectedExchangeTitle: (): string => "Selected exchange",
  exchangeHistoryTitle: (): string => "History of this exchange",
  noChangesForExchange: (): string => "No changes have been requested for this exchange.",
  otherRequestsTitle: (): string => "Other requests",
  noRequests: (): string => "No requests yet.",
  noHistory: (): string => "No events yet.",
  demoControlsButton: (): string => "Demo controls",

  // A4-CR-4: everything the calendar shows by colour, picture or dot is also
  // given in words, on screen and in what a screen reader announces. The
  // same words are used for both parents (FR-012).
  parentInitial: (parent: Parent): string => parent.charAt(0),
  calendarToday: (): string => "Today",
  calendarTodayMarker: (): string => "today",
  calendarExchangeMarker: (courtPlanTime: string): string => `exchange (court plan ${courtPlanTime})`,
  calendarAgreedMarker: (newTime: string): string => `agreed change to ${newTime}`,
  calendarProposedMarker: (proposedTime: string): string => `change proposed for ${proposedTime}`,
  /** What a screen reader announces for one day: "Sat 21 Nov, Jason's time". */
  calendarDayName: (date: string, parts: string[]): string => [date, ...parts].join(", "),
  /** The same facts as a line of text under the calendar: "Fri 20 Nov: Melissa's time, ...". */
  calendarDayNote: (date: string, parts: string[]): string => `${date}: ${parts.join(", ")}`,
  calendarNotesLabel: (month: string): string => `Marked days, ${month}`,
  previousMonth: (): string => "Previous month",
  nextMonth: (): string => "Next month",
  /** Text for the avatar on an upcoming-exchange button, which is otherwise only a picture. */
  timeBegins: (parent: Parent, kind: "pickup" | "dropoff" = "pickup"): string =>
    kind === "dropoff" ? `${parent}'s time begins` : `${parent}'s weekend begins`,
  requestDetailsLabel: (proposer: Parent): string => `Details of ${proposer}'s request`,
  respondedAnnouncement: (decision: "accept" | "decline", proposer: Parent): string =>
    decision === "accept"
      ? `You accepted ${proposer}'s request. Status: Agreed`
      : `You declined ${proposer}'s request. Status: Declined`,

  writtenDeviceTime: (time: string): string => `Written ${time} (device time, not verified)`,

  receivedByServer: (time: string): string => `Received by server ${time}`,

  editedBy: (author: Parent, time: string, oldProposedTime: string, newProposedTime: string): string =>
    `Edited by ${author} at ${time}: proposed time ${oldProposedTime} to ${newProposedTime}`,

  editedAfterRead: (reader: Parent): string => `Edited after ${reader} read it`,

  emergencyClaimedBy: (parent: Parent): string => `Emergency claimed by ${parent}`,

  agreedByBothParents: (dateTime: string): string => `Moved to ${dateTime}, agreed by both parents`,

  originalPlanEntry: (
    dateTime: string,
    whoseTimeBegins: Parent,
    kind: "pickup" | "dropoff" = "pickup",
  ): string =>
    kind === "dropoff"
      ? `${dateTime}, drop-off, ${whoseTimeBegins}'s time begins (court plan)`
      : `${dateTime}, ${whoseTimeBegins}'s weekend (court plan)`,

  demoControlsLabel: (): string => "Demo controls (testing aid, not part of the product)",
};
