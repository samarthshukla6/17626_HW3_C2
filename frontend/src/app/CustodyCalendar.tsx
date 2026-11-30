import { useId, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getSchedule } from "../domain/record";
import type { ScheduleRow } from "../domain/record";
import { getServerTime } from "../domain/clock";
import { strings } from "../copy/strings";
import type { Parent } from "../domain/types";
import { Avatar } from "./ui/Avatar";
import { formatDateOnly, formatDateTime, formatTime } from "../domain/format";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// Two letters on screen, so a weekday "M" is never confused with the
// parent initial "M"; the full name is what a screen reader announces.
const WEEKDAYS: [short: string, full: string][] = [
  ["Mo", "Monday"],
  ["Tu", "Tuesday"],
  ["We", "Wednesday"],
  ["Th", "Thursday"],
  ["Fr", "Friday"],
  ["Sa", "Saturday"],
  ["Su", "Sunday"],
];

/** "2026-11-21", or "" for a missing or invalid time (a request may have no proposed time). */
function dayKey(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

/** "17:00" when the change keeps the exchange on the same day, else "Sat 21 Nov 10:00". */
function changeTime(entryStart: string, newTime: string): string | undefined {
  if (!dayKey(newTime)) {
    return undefined;
  }
  return dayKey(entryStart) === dayKey(newTime) ? formatTime(newTime) : formatDateTime(newTime);
}

/**
 * Month view of whose parenting time each day falls in, built only from the
 * court plan and agreed changes (REQ-01, REQ-07). It shows the schedule, not
 * anything about either parent's behaviour, so it stays within FR-012.
 *
 * A4-CR-4: colour, the avatars and the dots are never the only way the
 * calendar says something. Each day shows the initial of the parent whose
 * time it is, each day's cell carries its full description in words for
 * screen readers ("Sun 22 Nov, Jason's time, exchange (court plan 18:00),
 * change proposed for 19:00"), and the marked days are listed as text under
 * the legend. The month is a table, so a screen reader can move by row and
 * column and hears the weekday with each day.
 */
interface CustodyCalendarProps {
  selectedId?: string;
  onSelect?: (entryId: string) => void;
}

export function CustodyCalendar({ selectedId, onSelect }: CustodyCalendarProps): React.ReactElement {
  const now = getServerTime();
  const baseId = useId();
  const [month, setMonth] = useState(() => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)));
  const rows = getSchedule();
  const entries = [...rows].sort((a, b) => a.entry.startDateTime.localeCompare(b.entry.startDateTime));

  const rowByDay = new Map<string, ScheduleRow>(entries.map((r) => [dayKey(r.entry.startDateTime), r]));
  const pendingByDay = new Map<string, ScheduleRow>(
    entries.filter((r) => r.pendingLabel).map((r) => [dayKey(r.entry.startDateTime), r]),
  );
  const agreedByDay = new Map<string, ScheduleRow>(
    entries.filter((r) => r.agreedChange).map((r) => [dayKey(r.agreedChange!.request.proposedTime), r]),
  );

  function whoseDay(day: Date): Parent {
    const noon = new Date(day.getTime() + 12 * 3600 * 1000).toISOString();
    let current: Parent = "Melissa";
    for (const row of entries) {
      if (row.entry.startDateTime <= noon) {
        current = row.entry.whoseTimeBegins;
      }
    }
    return current;
  }

  const first = month;
  const offset = (first.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), i + 1))),
  ];
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
  const today = dayKey(now);
  const monthLabel = `${MONTHS[month.getUTCMonth()]} ${month.getUTCFullYear()}`;
  const monthLabelId = `${baseId}-month`;

  /** Every fact the cell shows by colour or a dot, as words, in a fixed order. */
  function describeDay(key: string, who: Parent): string[] {
    const parts: string[] = [];
    if (key === today) {
      parts.push(strings.calendarTodayMarker());
    }
    parts.push(strings.parentsTime(who));
    const exchange = rowByDay.get(key);
    if (exchange) {
      parts.push(strings.calendarExchangeMarker(formatTime(exchange.entry.startDateTime)));
    }
    const agreed = agreedByDay.get(key);
    if (agreed) {
      // Keyed by the agreed time, so that time is always valid here.
      parts.push(
        strings.calendarAgreedMarker(changeTime(agreed.entry.startDateTime, agreed.agreedChange!.request.proposedTime)!),
      );
    }
    const pending = pendingByDay.get(key);
    if (pending) {
      const proposed = pending.pendingRequest
        ? changeTime(pending.entry.startDateTime, pending.pendingRequest.proposedTime)
        : undefined;
      parts.push(proposed ? strings.calendarProposedMarker(proposed) : strings.calendarPending().toLowerCase());
    }
    return parts;
  }

  function shift(by: number): void {
    setMonth(new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + by, 1)));
  }

  // Days marked with more than whose time it is (today, an exchange, a
  // change) are also listed as plain text under the legend. Whose time it is
  // is left out here, as every day already shows it as an initial.
  const notes = cells
    .filter((day): day is Date => !!day)
    .map((day) => {
      const who = strings.parentsTime(whoseDay(day));
      return { key: dayKey(day), date: formatDateOnly(day), parts: describeDay(dayKey(day), whoseDay(day)).filter((p) => p !== who) };
    })
    .filter((d) => d.parts.length > 0)
    .map((d) => ({ key: d.key, text: strings.calendarDayNote(d.date, d.parts) }));

  return (
    <div className="calendar">
      <div className="calendar__head">
        <button type="button" className="icon-button" aria-label={strings.previousMonth()} onClick={() => shift(-1)}>
          <ChevronLeft size={16} />
        </button>
        <span id={monthLabelId} className="calendar__month" aria-live="polite">
          {monthLabel}
        </span>
        <button type="button" className="icon-button" aria-label={strings.nextMonth()} onClick={() => shift(1)}>
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="calendar__grid" role="table" aria-labelledby={monthLabelId}>
        <div className="calendar__week" role="row">
          {WEEKDAYS.map(([short, full]) => (
            <span key={full} className="calendar__weekday" role="columnheader">
              <span aria-hidden="true">{short}</span>
              <span className="visually-hidden">{full}</span>
            </span>
          ))}
        </div>
        {weeks.map((week, w) => (
          <div key={`w${w}`} className="calendar__week" role="row">
            {week.map((day, i) => {
              if (!day) {
                return <span key={`e${w}-${i}`} className="calendar__cell" role="cell" />;
              }
              const key = dayKey(day);
              const whoParent = whoseDay(day);
              const who = whoParent.toLowerCase();
              const date = formatDateOnly(day);
              const parts = describeDay(key, whoParent);
              const descriptionId = `${baseId}-${key}`;
              const classes = [
                "calendar__day",
                `calendar__day--${who}`,
                key === today ? "calendar__day--today" : "",
                rowByDay.has(key) ? "calendar__day--exchange" : "",
                pendingByDay.has(key) ? "calendar__day--pending" : "",
                agreedByDay.has(key) ? "calendar__day--agreed" : "",
              ].join(" ");
              const entryId = rowByDay.get(key)?.entry.id;
              const isButton = !!entryId && !!onSelect;
              return (
                <span key={key} className={`calendar__cell${isButton ? " calendar__cell--button" : ""}`} role="cell">
                  <span id={descriptionId} className="visually-hidden">
                    {strings.calendarDayName(date, parts)}
                  </span>
                  {isButton ? (
                    // An exchange day is a button: choosing it opens that exchange in the
                    // panel next to the calendar, on the same screen (FR-002, F-15).
                    <button
                      type="button"
                      aria-label={`Open ${date}`}
                      aria-describedby={descriptionId}
                      aria-pressed={entryId === selectedId}
                      className={`${classes} calendar__day--button${entryId === selectedId ? " calendar__day--selected" : ""}`}
                      onClick={() => onSelect!(entryId!)}
                    />
                  ) : (
                    <span className={classes} />
                  )}
                  <span className={`calendar__face calendar__face--${who}${isButton ? " calendar__face--button" : ""}`} aria-hidden="true">
                    <span className="calendar__num">{day.getUTCDate()}</span>
                    <span className="calendar__who">{strings.parentInitial(whoParent)}</span>
                  </span>
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <div className="calendar__legend">
        {(["Melissa", "Jason"] as const).map((parent) => (
          <span key={parent}>
            <Avatar parent={parent} size={18} />
            <b className={`calendar__key calendar__day--${parent.toLowerCase()}`}>{strings.parentInitial(parent)}</b>
            {strings.parentsTime(parent)}
          </span>
        ))}
        <span><i className="legend-dot legend-dot--exchange" /> {strings.calendarExchange()}</span>
        <span><i className="legend-dot legend-dot--pending" /> {strings.calendarPending()}</span>
        <span><i className="legend-dot legend-dot--agreed" /> {strings.calendarChange()}</span>
        <span><i className="legend-ring" /> {strings.calendarToday()}</span>
      </div>
      {notes.length > 0 ? (
        <ul className="calendar__notes" aria-label={strings.calendarNotesLabel(monthLabel)}>
          {notes.map((note) => (
            <li key={note.key}>{note.text}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
