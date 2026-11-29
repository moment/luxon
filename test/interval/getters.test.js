/* global test expect */
import { Interval } from "../../src/luxon";

const Helpers = require("../helpers");

const todayFrom = (h1, h2) => Interval.fromDateTimes(Helpers.atHour(h1), Helpers.atHour(h2)),
  invalid = Interval.invalid("because");

test("Interval.start gets the start", () => {
  expect(todayFrom(3, 5).start.hour).toBe(3);
});

test("Interval.start returns null for invalid intervals", () => {
  expect(invalid.start).toBe(null);
});

test("Interval.end gets the end", () => {
  expect(todayFrom(3, 5).end.hour).toBe(5);
});

test("Interval.end returns null for invalid intervals", () => {
  expect(invalid.end).toBe(null);
});

test("Interval.lastDateTime returns the last millisecond included in the interval", () => {
  const i = todayFrom(3, 5);
  expect(i.lastDateTime.hour).toBe(4);
  expect(i.lastDateTime.minute).toBe(59);
  expect(i.lastDateTime.second).toBe(59);
  expect(i.lastDateTime.millisecond).toBe(999);
  expect(i.contains(i.lastDateTime)).toBe(true);
});

test("Interval.lastDateTime returns null for empty intervals", () => {
  // An empty interval includes no DateTime, so there is no last one;
  // the old code returned end minus 1ms, a DateTime outside the interval.
  const empty = todayFrom(3, 3);
  expect(empty.isEmpty()).toBe(true);
  expect(empty.lastDateTime).toBe(null);
});

test("Interval.lastDateTime returns null for invalid intervals", () => {
  expect(invalid.lastDateTime).toBe(null);
});
