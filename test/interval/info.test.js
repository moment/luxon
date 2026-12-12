/* global test expect */
import { DateTime, Interval } from "../../src/luxon";

const Helpers = require("../helpers");

const fromISOs = (s, e) => DateTime.fromISO(s).until(DateTime.fromISO(e));

//------
// #length()
//-------
test("Interval#length defaults to milliseconds", () => {
  const n = DateTime.now(),
    d = n.until(n.plus({ minutes: 1 }));
  expect(d.length()).toBe(60 * 1000);
});

test("Interval#length('days') returns 1 for yesterday", () => {
  expect(Helpers.atHour(13).minus({ days: 1 }).until(Helpers.atHour(13)).length("days")).toBe(1);
});

test("Interval#length('months') returns the right number of months", () => {
  expect(Math.floor(fromISOs("1996-02-17", "2012-08-14").length("months"))).toBe(197);
});

test("Interval#length('years') returns the right number of years", () => {
  expect(Math.floor(fromISOs("1996-02-17", "2012-08-14").length("years"))).toBe(16);
});

test("Interval#length() returns NaN for invalid intervals", () => {
  const i = Interval.invalid("because");
  expect(i.length("years")).toBeFalsy();
});

//------
// #count()
//-------
test("Interval#count('days') returns 1 inside a day", () => {
  const i = DateTime.fromISO("2016-05-25T03:00").until(DateTime.fromISO("2016-05-25T14:00"));
  expect(i.count("days")).toBe(1);
});

test("Interval#count('days') returns 2 if the interval crosses midnight", () => {
  const i = DateTime.fromISO("2016-05-25T03:00").until(DateTime.fromISO("2016-05-26T14:00"));
  expect(i.count("days")).toBe(2);
});

test.each([
  ["2024-01-02T00:05Z", "2024-01-01T19:10-05:00", 1],
  ["2024-01-01T23:55Z", "2024-01-01T19:00-05:00", 1],
  ["2024-01-01T23:55Z", "2024-01-01T19:05-05:00", 2],
])("Interval#count('days') from %s to %s uses the start zone", (start, end, expected) => {
  const interval = DateTime.fromISO(start, { setZone: true }).until(
    DateTime.fromISO(end, { setZone: true })
  );
  expect(interval.count("days")).toBe(expected);
});

test("Interval#count('years') returns 1 inside a year", () => {
  const i = DateTime.fromISO("2016-05-25").until(DateTime.fromISO("2016-05-26"));
  expect(i.count("years")).toBe(1);
});

test("Interval#count('years') returns 2 if the interval crosses the new year", () => {
  const i = DateTime.fromISO("2016-05-25").until(DateTime.fromISO("2017-05-26"));
  expect(i.count("years")).toBe(2);
});

test("Interval#count() does not count the endpoint of the interval", () => {
  const i = DateTime.fromISO("2022-10-01").until(DateTime.fromISO("2022-10-03"));
  expect(i.count("days")).toBe(2);
});

test("Interval#count() uses milliseconds by default", () => {
  const i = DateTime.fromISO("2016-05-25T03:00").until(DateTime.fromISO("2016-05-25T14:00"));
  expect(i.count()).toBe(39600000);
});

test("Interval#count() returns NaN for invalid intervals", () => {
  const i = Interval.invalid("because");
  expect(i.count("years")).toBeFalsy();
});

//------
// #toDuration()
//-------
test("Interval#toDuration creates a duration in those units", () => {
  const int = Interval.fromDateTimes(Helpers.atHour(9), Helpers.atHour(13));

  expect(int.toDuration().toObject()).toEqual({ milliseconds: 4 * 3600 * 1000 });
  expect(int.toDuration("milliseconds").toObject()).toEqual({ milliseconds: 4 * 3600 * 1000 });
  expect(int.toDuration("seconds").toObject()).toEqual({ seconds: 4 * 3600 });
  expect(int.toDuration("minutes").toObject()).toEqual({ minutes: 4 * 60 });
  expect(int.toDuration("hours").toObject()).toEqual({ hours: 4 });
  expect(int.toDuration("days").toObject()).toEqual({ days: 1 / 6 });
  expect(int.toDuration("weeks").toObject()).toEqual({ weeks: 1 / (6 * 7) });
});

test("Interval#toDuration accepts multiple units", () => {
  const int = Interval.fromDateTimes(
    Helpers.atHour(9).plus({ minutes: 3 }),
    Helpers.atHour(13).plus({ minutes: 47 })
  );

  expect(int.toDuration(["hours", "minutes"]).toObject()).toEqual({ hours: 4, minutes: 44 });
});

test("Interval#toDuration accepts duration options", () => {
  const int = Interval.fromDateTimes(Helpers.atHour(9), Helpers.atHour(13)),
    dur = int.toDuration(["hours"], { conversionAccuracy: "longterm" });
  expect(dur.conversionAccuracy).toBe("longterm");
});

test("Interval#toDuration returns an invalid duration for invalid intervals", () => {
  const int = Interval.invalid("because"),
    dur = int.toDuration(["hours"]);
  expect(dur.isValid).toBeFalsy();
});

//------
// #contains()
//-------
test("Interval#contains returns true for DateTimes in the interval", () => {
  const i = fromISOs("1982-05-25T06:00", "1982-05-25T07:00");
  expect(i.contains(DateTime.fromISO("1982-05-25T06:30"))).toBe(true);
});

test("Interval#contains returns false for DateTimes after the interval", () => {
  const i = fromISOs("1982-05-25T06:00", "1982-05-25T07:00");
  expect(i.contains(DateTime.fromISO("1982-05-25T08:30"))).toBe(false);
});

test("Interval#contains returns false for DateTimes before the interval", () => {
  const i = fromISOs("1982-05-25T06:00", "1982-05-25T07:00");
  expect(i.contains(DateTime.fromISO("1982-05-25T05:30"))).toBe(false);
});

test("Interval#contains returns true for the start endpoint", () => {
  const i = fromISOs("1982-05-25T06:00", "1982-05-25T07:00");
  expect(i.contains(DateTime.fromISO("1982-05-25T06:00"))).toBe(true);
});

test("Interval#contains returns false for the end endpoint", () => {
  const i = fromISOs("1982-05-25T06:00", "1982-05-25T07:00");
  expect(i.contains(DateTime.fromISO("1982-05-25T07:00"))).toBe(false);
});

test("Interval#contains returns false for invalid intervals", () => {
  const i = Interval.invalid("because");
  expect(i.contains(DateTime.fromISO("1982-05-25T07:00"))).toBe(false);
});

//------
// #isEmpty()
//-------
test("Interval#isEmpty returns true for empty intervals", () => {
  const i = fromISOs("1982-05-25T06:00", "1982-05-25T06:00");
  expect(i.isEmpty()).toBe(true);
});

test("Interval#isEmpty returns false for non-empty intervals", () => {
  const i = fromISOs("1982-05-25T06:00", "1982-05-25T08:00");
  expect(i.isEmpty()).toBe(false);
});

//------
// #isBefore()
//------
test("Interval#isBefore returns true for intervals fully before the input", () => {
  const n = DateTime.fromISO("1982-05-25T06:00"),
    i = Interval.fromDateTimes(n.minus({ days: 2 }), n.minus({ days: 1 }));
  expect(i.isBefore(n)).toBe(true);
});

test("Interval#isBefore returns false for intervals containing the input", () => {
  const n = DateTime.fromISO("1982-05-25T06:00"),
    i = Interval.fromDateTimes(n.minus({ days: 2 }), n.plus({ days: 2 }));
  expect(i.isBefore(n)).toBe(false);
});

test("Interval#isBefore returns false for intervals fully after the input ", () => {
  const n = DateTime.fromISO("1982-05-25T06:00"),
    i = Interval.fromDateTimes(n.plus({ days: 2 }), n.plus({ days: 3 }));
  expect(i.isBefore(n)).toBe(false);
});

test("Interval#isBefore returns true for intervals ending at the input", () => {
  const n = DateTime.fromISO("1982-05-25T06:00"),
    i = Interval.fromDateTimes(n.minus({ days: 1 }), n);
  expect(i.isBefore(n)).toBe(true);
});

test("Interval#isBefore returns false for intervals just inside the input", () => {
  const n = DateTime.fromISO("1982-05-25T06:00"),
    i = Interval.fromDateTimes(n.minus({ days: 1 }), n);
  expect(i.isBefore(n.minus(1))).toBe(false);
});

test("Interval#isBefore returns false for invalid intervals", () => {
  const n = DateTime.fromISO("1982-05-25T06:00"),
    i = Interval.invalid("because");
  expect(i.isBefore(n)).toBe(false);
});

//------
// #isAfter()
//-------
test("Interval#isAfter returns true for intervals fully after the input", () => {
  const n = DateTime.fromISO("1982-05-25T06:00"),
    i = Interval.fromDateTimes(n.plus({ days: 1 }), n.plus({ days: 2 }));
  expect(i.isAfter(n)).toBe(true);
});

test("Interval#isAfter returns false for intervals containing the input", () => {
  const n = DateTime.fromISO("1982-05-25T06:00"),
    i = Interval.fromDateTimes(n.minus({ day: 2 }), n.plus({ days: 2 }));
  expect(i.isAfter(n)).toBe(false);
});

test("Interval#isAfter returns false for fully before the input ", () => {
  const n = DateTime.fromISO("1982-05-25T06:00"),
    i = Interval.fromDateTimes(n.minus({ day: 2 }), n.minus(1, "day"));
  expect(i.isAfter(n)).toBe(false);
});

test("Interval#isAfter returns false for intervals beginning at the input", () => {
  const n = DateTime.fromISO("1982-05-25T06:00"),
    i = Interval.fromDateTimes(n, n.plus({ days: 1 }));
  expect(i.isAfter(n)).toBe(false);
});

test("Interval#isAfter returns false for invalid intervals", () => {
  const n = DateTime.fromISO("1982-05-25T06:00"),
    i = Interval.invalid("because");
  expect(i.isAfter(n)).toBe(false);
});

//------
// #hasSame()
//-------
test("Interval#hasSame('day') returns true for durations on the same day", () => {
  const n = DateTime.fromISO("1982-05-25T06:00"),
    i = Interval.fromDateTimes(n, n.plus({ hours: 5 }));
  expect(i.hasSame("day")).toBe(true);
});

test("Interval#hasSame('day') returns true for durations that last until the next day", () => {
  const n = DateTime.fromISO("1982-05-25T06:00"),
    i = Interval.fromDateTimes(n, n.plus({ hours: 20 }));
  expect(i.hasSame("day")).toBe(false);
});

test("Interval#hasSame('day') returns true for durations durations ending at midnight", () => {
  const n = DateTime.fromISO("1982-05-25T06:00"),
    i = Interval.fromDateTimes(n, n.plus({ days: 1 }).startOf("day"));
  expect(i.hasSame("day")).toBe(true);
});

test("Interval#hasSame returns false for invalid intervals", () => {
  const i = Interval.invalid("because");
  expect(i.hasSame("day")).toBe(false);
});

test.each([
  ["1982-05-25T00:00:00"],
  ["1982-05-25T00:00:02"],
  ["1982-05-25T12:00:00"],
  ["1982-05-25T23:59:58"],
  ["1982-05-25T23:59:59"],
])("Interval#hasSame returns true for empty intervals", (dt) => {
  const n = DateTime.fromISO(dt),
    i = Interval.fromDateTimes(n, n);
  expect(i.hasSame("day")).toBe(true);
});

test("Interval#hasSame respects the zones of an empty interval's endpoints", () => {
  // Same instant, but the endpoints are in different zones so their local
  // hours differ (12:15 in UTC+2 vs 11:15 in UTC+1).
  const s = DateTime.fromISO("2023-01-01T10:15:00.000+00:00", { zone: "UTC+2" }),
    e = DateTime.fromISO("2023-01-01T10:15:00.000+00:00", { zone: "UTC+1" }),
    i = Interval.fromDateTimes(s, e);
  expect(i.isEmpty()).toBe(true);
  expect(i.hasSame("hour")).toBe(false);
});
