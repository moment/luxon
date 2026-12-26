/* global test expect */

import { DateTime, Interval } from "../../src/luxon";

//------
// .count() with useLocaleWeeks
//------
test("count(weeks) with useLocaleWeeks adheres to the locale", () => {
  const start = DateTime.fromISO("2023-06-04T13:00:00Z", { setZone: true, locale: "en-US" });
  const end = DateTime.fromISO("2023-06-23T13:00:00Z", { setZone: true, locale: "en-US" });
  const interval = Interval.fromDateTimes(start, end);

  expect(interval.count("weeks", { useLocaleWeeks: true })).toBe(3);
});

test("count(weeks) with useLocaleWeeks uses the start locale", () => {
  const start = DateTime.fromISO("2023-06-04T13:00:00Z", { setZone: true, locale: "de-DE" });
  const end = DateTime.fromISO("2023-06-23T13:00:00Z", { setZone: true, locale: "en-US" });
  const interval = Interval.fromDateTimes(start, end);

  expect(interval.count("weeks", { useLocaleWeeks: true })).toBe(4);
});

test("count(weeks) uses the start's custom week settings at an exclusive boundary", () => {
  const start = DateTime.fromISO("2024-01-07T12:00Z", {
    zone: "utc",
    locale: "de-DE",
    weekSettings: { firstDay: 7, minimalDays: 4, weekend: [6, 7] },
  });
  const end = DateTime.fromISO("2024-01-08T00:00Z", { zone: "utc", locale: "de-DE" });

  expect(Interval.fromDateTimes(start, end).count("weeks", { useLocaleWeeks: true })).toBe(1);
});

test("count(weeks) ignores the end's custom week settings", () => {
  const start = DateTime.fromISO("2024-01-06T12:00Z", { zone: "utc", locale: "en-US" });
  const end = DateTime.fromISO("2024-01-07T12:00Z", {
    zone: "utc",
    locale: "en-US",
    weekSettings: { firstDay: 1, minimalDays: 4, weekend: [6, 7] },
  });

  expect(Interval.fromDateTimes(start, end).count("weeks", { useLocaleWeeks: true })).toBe(2);
});
