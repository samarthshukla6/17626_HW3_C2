import { useId, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getSchedule } from "../domain/record";
import { getServerTime } from "../domain/clock";
import { strings } from "../copy/strings";
import { Avatar } from "./ui/Avatar";
import { formatDateOnly } from "../domain/format";
import { buildCalendarMonth } from "../domain/calendarDays";
import type { CalendarDay, CalendarMarker } from "../domain/calendarDays";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const CHIP_MARKERS: readonly Exclude<CalendarMarker, "today">[] = ["exchange", "pending", "agreed"];

/**
 * Month view of whose parenting time each day falls in, built only from the
 * court plan and agreed changes (REQ-01, REQ-07). It shows the schedule, not
 * anything about either parent's behaviour, so it stays within FR-012.
 *
 * A4-CR-4 (contracts/ui-accessibility-contract.md C1-C3):
 * - A4-FR-06: the month is an ARIA table (rows, full weekday column headers,
 *   day cells) named by the month label.
 * - A4-FR-01: every day cell holds its full text for assistive technology -
 *   date, whose time, and each marker. Exchange days keep their button name
 *   "Open <day>" and describe the rest with aria-describedby (A4-FR-04).
 * - A4-FR-02/03: whose time (M/J) and the exchange, proposed and agreed
 *   markers (E/P/A) are also visible as text beside the existing colours and
 *   dots; the legend explains the codes and names today.
 */
interface CustodyCalendarProps {
  selectedId?: string;
  onSelect?: (entryId: string) => void;
}

function DayCodes({ day }: { day: CalendarDay }): React.ReactElement {
  return (
    <span className="calendar__codes" aria-hidden="true">
      <span className="calendar__code calendar__code--who">{strings.parentCode(day.whose)}</span>
      {CHIP_MARKERS.filter((m) => day.markers.includes(m)).map((m) => (
        <span key={m} className={`calendar__chip calendar__chip--${m}`}>
          {strings.markerCode(m)}
        </span>
      ))}
    </span>
  );
}

export function CustodyCalendar({ selectedId, onSelect }: CustodyCalendarProps): React.ReactElement {
  const now = getServerTime();
  const [month, setMonth] = useState(() => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)));
  const monthLabelId = useId();
  const detailsIdPrefix = useId();
  const weeks = buildCalendarMonth(month, getSchedule(), now);
  const showsToday = weeks.some((week) => week.some((day) => day?.markers.includes("today")));

  function shift(by: number): void {
    setMonth(new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + by, 1)));
  }

  function dayClasses(day: CalendarDay): string {
    return [
      "calendar__day",
      `calendar__day--${day.whose.toLowerCase()}`,
      day.markers.includes("today") ? "calendar__day--today" : "",
      day.markers.includes("exchange") ? "calendar__day--exchange" : "",
      day.markers.includes("pending") ? "calendar__day--pending" : "",
      day.markers.includes("agreed") ? "calendar__day--agreed" : "",
    ]
      .filter(Boolean)
      .join(" ");
  }

  function renderDay(day: CalendarDay): React.ReactElement {
    const date = (
      <span className="calendar__date" aria-hidden="true">
        {day.dayOfMonth}
      </span>
    );
    if (day.entryId && onSelect) {
      // An exchange day is a button: choosing it opens that exchange in the
      // panel next to the calendar, on the same screen (FR-002, F-15).
      const entryId = day.entryId;
      const selected = entryId === selectedId;
      const detailsId = `${detailsIdPrefix}-${day.key}`;
      return (
        <div key={day.key} role="cell" className="calendar__cell">
          <button
            type="button"
            aria-pressed={selected}
            aria-describedby={detailsId}
            className={`${dayClasses(day)} calendar__day--button${selected ? " calendar__day--selected" : ""}`}
            onClick={() => onSelect(entryId)}
          >
            <span className="visually-hidden">{strings.openDay(day.label)}</span>
            {date}
            <DayCodes day={day} />
          </button>
          <span id={detailsId} className="visually-hidden">
            {strings.calendarDayDetails(day.whose, day.markers)}
          </span>
        </div>
      );
    }
    return (
      <div key={day.key} role="cell" className={dayClasses(day)}>
        <span className="visually-hidden">{strings.calendarDayName(day.label, day.whose, day.markers)}</span>
        {date}
        <DayCodes day={day} />
      </div>
    );
  }

  return (
    <div className="calendar">
      <div className="calendar__head">
        <button type="button" className="icon-button" aria-label="Previous month" onClick={() => shift(-1)}>
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <span id={monthLabelId} className="calendar__month" aria-live="polite">
          {MONTHS[month.getUTCMonth()]} {month.getUTCFullYear()}
        </span>
        <button type="button" className="icon-button" aria-label="Next month" onClick={() => shift(1)}>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="calendar__grid" role="table" aria-labelledby={monthLabelId}>
        <div className="calendar__row calendar__row--head" role="row">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <div key={`h${i}`} role="columnheader" className="calendar__weekday">
              <span aria-hidden="true">{strings.weekdayShort(i)}</span>
              <span className="visually-hidden">{strings.weekdayFull(i)}</span>
            </div>
          ))}
        </div>
        {weeks.map((week, w) => (
          <div key={`w${w}`} className="calendar__row" role="row">
            {week.map((day, i) => (day ? renderDay(day) : <div key={`e${w}-${i}`} role="cell" className="calendar__empty" />))}
          </div>
        ))}
      </div>
      <div className="calendar__legend">
        <span>
          <Avatar parent="Melissa" size={18} />
          <span className="calendar__code calendar__code--who calendar__code--melissa">{strings.parentCode("Melissa")}</span>{" "}
          {strings.parentsTime("Melissa")}
        </span>
        <span>
          <Avatar parent="Jason" size={18} />
          <span className="calendar__code calendar__code--who calendar__code--jason">{strings.parentCode("Jason")}</span>{" "}
          {strings.parentsTime("Jason")}
        </span>
        <span>
          <i className="legend-dot legend-dot--exchange" />
          <span className="calendar__chip calendar__chip--exchange">{strings.markerCode("exchange")}</span>{" "}
          {strings.calendarExchange()}
        </span>
        <span>
          <i className="legend-dot legend-dot--pending" />
          <span className="calendar__chip calendar__chip--pending">{strings.markerCode("pending")}</span>{" "}
          {strings.calendarPending()}
        </span>
        <span>
          <i className="legend-dot legend-dot--agreed" />
          <span className="calendar__chip calendar__chip--agreed">{strings.markerCode("agreed")}</span>{" "}
          {strings.calendarChange()}
        </span>
        {showsToday ? (
          <span>
            <i className="legend-ring" />
            {strings.todayLegend(formatDateOnly(now))}
          </span>
        ) : null}
      </div>
    </div>
  );
}
