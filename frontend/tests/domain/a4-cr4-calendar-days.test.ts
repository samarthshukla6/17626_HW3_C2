import { describe, it, expect, beforeEach } from "vitest";
import { buildCalendarMonth } from "../../src/domain/calendarDays";
import type { CalendarDay } from "../../src/domain/calendarDays";
import { getSchedule } from "../../src/domain/record";
import { getServerTime } from "../../src/domain/clock";
import { BANNED_WORDS, strings } from "../../src/copy/strings";
import { setupAc1Data } from "../app/a4cr4Fixtures";

const NOV_2026 = new Date(Date.UTC(2026, 10, 1));

function novemberDays(): CalendarDay[] {
  return buildCalendarMonth(NOV_2026, getSchedule(), getServerTime())
    .flat()
    .filter((d): d is CalendarDay => d !== null);
}

describe("A4-CR-4: CalendarDay builder (data-model.md)", () => {
  beforeEach(() => {
    setupAc1Data();
  });

  it("lays November 2026 out as 6 Monday-first weeks with 30 days", () => {
    const weeks = buildCalendarMonth(NOV_2026, getSchedule(), getServerTime());
    expect(weeks).toHaveLength(6);
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks[0].slice(0, 6)).toEqual([null, null, null, null, null, null]);
    expect(weeks[0][6]?.label).toBe("Sun 1 Nov");
    expect(novemberDays()).toHaveLength(30);
  });

  it("gives whose time and markers per day, in the fixed marker order", () => {
    const byDay = new Map(novemberDays().map((d) => [d.dayOfMonth, d]));
    expect(byDay.get(20)).toMatchObject({ label: "Fri 20 Nov", whose: "Melissa", markers: ["exchange", "agreed"] });
    expect(byDay.get(20)?.entryId).toBe("weekend-1-pickup");
    expect(byDay.get(21)).toMatchObject({ label: "Sat 21 Nov", whose: "Jason", markers: [] });
    expect(byDay.get(21)?.entryId).toBeUndefined();
    expect(byDay.get(22)).toMatchObject({ label: "Sun 22 Nov", whose: "Jason", markers: ["exchange", "pending"] });
    expect(byDay.get(16)).toMatchObject({ label: "Mon 16 Nov", whose: "Melissa", markers: ["today"] });
    for (const day of novemberDays()) {
      if (![16, 20, 21, 22].includes(day.dayOfMonth)) {
        expect(day).toMatchObject({ whose: "Melissa", markers: [] });
      }
    }
  });

  it("turns a day into neutral text that is the same whichever parent is viewing", () => {
    expect(strings.calendarDayName("Fri 20 Nov", "Melissa", ["exchange", "agreed"])).toBe(
      "Fri 20 Nov, Melissa's time, exchange, agreed change",
    );
    expect(strings.calendarDayName("Sun 22 Nov", "Jason", ["exchange", "pending"])).toBe(
      "Sun 22 Nov, Jason's time, exchange, change proposed",
    );
    expect(strings.calendarDayDetails("Jason", ["exchange", "pending", "agreed", "today"])).toBe(
      "Jason's time, exchange, change proposed, agreed change, today",
    );
    const all = [
      ...novemberDays().map((d) => strings.calendarDayName(d.label, d.whose, d.markers)),
      ...[0, 1, 2, 3, 4, 5, 6].flatMap((i) => [strings.weekdayFull(i), strings.weekdayShort(i)]),
      strings.parentCode("Melissa"),
      strings.parentCode("Jason"),
      strings.openDay("Fri 20 Nov"),
      strings.todayLegend("Mon 16 Nov"),
      strings.requestProgressLabel(),
    ];
    for (const text of all) {
      for (const banned of BANNED_WORDS) {
        expect(text.toLowerCase()).not.toContain(banned);
      }
    }
  });
});
