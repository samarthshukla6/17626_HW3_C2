import type { ScheduleRow } from "./record";
import type { Parent } from "./types";
import type { CalendarMarker } from "../copy/strings";
import { formatDateOnly } from "./format";

export type { CalendarMarker } from "../copy/strings";

/**
 * A4-CR-4 (data-model.md): one day of the custody calendar as a view model.
 * Derived on every render from the schedule rows and the server clock;
 * nothing here is stored. The rules are the ones the calendar always used
 * (REQ-01, REQ-07), moved out of the component so they can be unit-tested
 * and turned into text for screen readers and colour-free reading.
 */
export interface CalendarDay {
  /** YYYY-MM-DD (UTC). */
  key: string;
  /** UTC midnight of the day. */
  date: Date;
  dayOfMonth: number;
  /** "Sat 21 Nov". */
  label: string;
  /** Whose parenting time the day is. */
  whose: Parent;
  /** No duplicates, always in the order exchange, pending, agreed, today. */
  markers: CalendarMarker[];
  /** Set when a schedule entry starts this day ("exchange day"). */
  entryId?: string;
}

const MARKER_ORDER: readonly CalendarMarker[] = ["exchange", "pending", "agreed", "today"];

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * Whose time a day is: the parent whose time begins at the last schedule
 * entry starting at or before 12:00 UTC that day. Before the first entry,
 * Melissa (primary custody, A-6).
 */
function whoseDay(day: Date, sortedRows: readonly ScheduleRow[]): Parent {
  const noon = new Date(day.getTime() + 12 * 3600 * 1000).toISOString();
  let current: Parent = "Melissa";
  for (const row of sortedRows) {
    if (row.entry.startDateTime <= noon) {
      current = row.entry.whoseTimeBegins;
    }
  }
  return current;
}

/**
 * Builds the shown month as weeks of 7 cells, Monday first. `null` pads the
 * days before the 1st and after the last day of the month.
 */
export function buildCalendarMonth(
  monthStartUtc: Date,
  rows: readonly ScheduleRow[],
  now: Date,
): (CalendarDay | null)[][] {
  const sorted = [...rows].sort((a, b) => a.entry.startDateTime.localeCompare(b.entry.startDateTime));

  const exchangeDays = new Set(sorted.map((r) => dayKey(new Date(r.entry.startDateTime))));
  const entryByDay = new Map(sorted.map((r) => [dayKey(new Date(r.entry.startDateTime)), r.entry.id]));
  const pendingDays = new Set(
    sorted.filter((r) => r.pendingLabel).map((r) => dayKey(new Date(r.entry.startDateTime))),
  );
  const agreedDays = new Set(
    sorted.filter((r) => r.agreedChange).map((r) => dayKey(new Date(r.agreedChange!.request.proposedTime))),
  );
  const today = dayKey(now);

  const year = monthStartUtc.getUTCFullYear();
  const month = monthStartUtc.getUTCMonth();
  const offset = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

  const cells: (CalendarDay | null)[] = Array.from({ length: offset }, () => null);
  for (let i = 1; i <= daysInMonth; i += 1) {
    const date = new Date(Date.UTC(year, month, i));
    const key = dayKey(date);
    const present: Record<CalendarMarker, boolean> = {
      exchange: exchangeDays.has(key),
      pending: pendingDays.has(key),
      agreed: agreedDays.has(key),
      today: key === today,
    };
    cells.push({
      key,
      date,
      dayOfMonth: i,
      label: formatDateOnly(date),
      whose: whoseDay(date, sorted),
      markers: MARKER_ORDER.filter((m) => present[m]),
      entryId: entryByDay.get(key),
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  const weeks: (CalendarDay | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}
