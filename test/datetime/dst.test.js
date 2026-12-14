/* global test expect */

import { DateTime, Settings } from "../../src/luxon";

const dateTimeConstructors = {
  fromObject: (year, month, day, hour) =>
    DateTime.fromObject({ year, month, day, hour }, { zone: "America/New_York" }),
  local: (year, month, day, hour) =>
    DateTime.local(year, month, day, hour, { zone: "America/New_York" }),
};

for (const [name, local] of Object.entries(dateTimeConstructors)) {
  describe(`DateTime.${name}`, () => {
    test("Hole dates are bumped forward", () => {
      const d = local(2017, 3, 12, 2);
      expect(d.hour).toBe(3);
      expect(d.offset).toBe(-4 * 60);
      expect(d.wasHole).toBe(true);
    });

    if (name == "fromObject") {
      // this is questionable behavior, but I wanted to document it
      test("Ambiguous dates pick the one with the current offset", () => {
        const oldSettings = Settings.now;
        try {
          Settings.now = () => 1495653314595; // May 24, 2017
          let d = local(2017, 11, 5, 1);
          expect(d.hour).toBe(1);
          expect(d.offset).toBe(-4 * 60);

          Settings.now = () => 1484456400000; // Jan 15, 2017
          d = local(2017, 11, 5, 1);
          expect(d.hour).toBe(1);
          expect(d.offset).toBe(-5 * 60);
        } finally {
          Settings.now = oldSettings;
        }
      });
    } else {
      test("Ambiguous dates pick the one with the cached offset", () => {
        const oldSettings = Settings.now;
        try {
          Settings.resetCaches();
          Settings.now = () => 1495653314595; // May 24, 2017
          let d = local(2017, 11, 5, 1);
          expect(d.hour).toBe(1);
          expect(d.offset).toBe(-4 * 60);

          Settings.now = () => 1484456400000; // Jan 15, 2017
          d = local(2017, 11, 5, 1);
          expect(d.hour).toBe(1);
          expect(d.offset).toBe(-4 * 60);

          Settings.resetCaches();

          Settings.now = () => 1484456400000; // Jan 15, 2017
          d = local(2017, 11, 5, 1);
          expect(d.hour).toBe(1);
          expect(d.offset).toBe(-5 * 60);

          Settings.now = () => 1495653314595; // May 24, 2017
          d = local(2017, 11, 5, 1);
          expect(d.hour).toBe(1);
          expect(d.offset).toBe(-5 * 60);
        } finally {
          Settings.now = oldSettings;
        }
      });
    }

    test("Adding an hour to land on the Spring Forward springs forward", () => {
      const d = local(2017, 3, 12, 1).plus({ hour: 1 });
      expect(d.hour).toBe(3);
      expect(d.offset).toBe(-4 * 60);
    });

    test("Subtracting an hour to land on the Spring Forward springs forward", () => {
      const d = local(2017, 3, 12, 3).minus({ hour: 1 });
      expect(d.hour).toBe(1);
      expect(d.offset).toBe(-5 * 60);
    });

    test("Adding an hour to land on the Fall Back falls back", () => {
      const d = local(2017, 11, 5, 0).plus({ hour: 2 });
      expect(d.hour).toBe(1);
      expect(d.offset).toBe(-5 * 60);
    });

    test("Subtracting an hour to land on the Fall Back falls back", () => {
      let d = local(2017, 11, 5, 3).minus({ hour: 2 });
      expect(d.hour).toBe(1);
      expect(d.offset).toBe(-5 * 60);

      d = d.minus({ hour: 1 });
      expect(d.hour).toBe(1);
      expect(d.offset).toBe(-4 * 60);
    });

    test("Changing a calendar date to land on a hole bumps forward", () => {
      let d = local(2017, 3, 11, 2).plus({ day: 1 });
      expect(d.hour).toBe(3);
      expect(d.offset).toBe(-4 * 60);

      d = local(2017, 3, 13, 2).minus({ day: 1 });
      expect(d.hour).toBe(3);
      expect(d.offset).toBe(-4 * 60);
    });

    test("Changing a calendar date to land on an ambiguous time chooses the closest one", () => {
      let d = local(2017, 11, 4, 1).plus({ day: 1 });
      expect(d.hour).toBe(1);
      expect(d.offset).toBe(-4 * 60);

      d = local(2017, 11, 6, 1).minus({ day: 1 });
      expect(d.hour).toBe(1);
      expect(d.offset).toBe(-5 * 60);
    });

    test("Start of a 0:00->1:00 DST day is 1:00", () => {
      const d = DateTime.fromObject(
        {
          year: 2017,
          month: 10,
          day: 15,
        },
        {
          zone: "America/Sao_Paulo",
        }
      ).startOf("day");
      expect(d.day).toBe(15);
      expect(d.hour).toBe(1);
      expect(d.minute).toBe(0);
      expect(d.second).toBe(0);
    });

    test("End of a 0:00->1:00 DST day is 23:59", () => {
      const d = DateTime.fromObject(
        {
          year: 2017,
          month: 10,
          day: 15,
        },
        {
          zone: "America/Sao_Paulo",
        }
      ).endOf("day");
      expect(d.day).toBe(15);
      expect(d.hour).toBe(23);
      expect(d.minute).toBe(59);
      expect(d.second).toBe(59);
    });
  });
}

describe("DateTime.local() with offset caching", () => {
  const edtTs = 1495653314000; // May 24, 2017 15:15:14 -0400
  const estTs = 1484456400000; // Jan 15, 2017 00:00 -0500

  const edtDate = [2017, 5, 24, 15, 15, 14, 0];
  const estDate = [2017, 1, 15, 0, 0, 0, 0];

  const timestamps = { EDT: edtTs, EST: estTs };
  const dates = { EDT: edtDate, EST: estDate };
  const zoneObj = { zone: "America/New_York" };

  for (const [cacheName, cacheTs] of Object.entries(timestamps)) {
    for (const [nowName, nowTs] of Object.entries(timestamps)) {
      for (const [dateName, date] of Object.entries(dates)) {
        test(`cache = ${cacheName}, now = ${nowName}, date = ${dateName}`, () => {
          const oldSettings = Settings.now;
          try {
            Settings.now = () => cacheTs;
            Settings.resetCaches();
            // load cache
            DateTime.local(2020, 1, 1, 0, zoneObj);

            Settings.now = () => nowTs;
            const dt = DateTime.local(...date, zoneObj);
            expect(dt.toMillis()).toBe(timestamps[dateName]);
            expect(dt.year).toBe(date[0]);
            expect(dt.month).toBe(date[1]);
            expect(dt.day).toBe(date[2]);
            expect(dt.hour).toBe(date[3]);
            expect(dt.minute).toBe(date[4]);
            expect(dt.second).toBe(date[5]);
          } finally {
            Settings.now = oldSettings;
          }
        });
      }
    }
  }
});

describe("DateTime maintains the wasHole setting properly", () => {
  test("is false by default", () => {
    expect(DateTime.fromObject({ year: 2017, month: 3, day: 12, hour: 4 }).wasHole).toBe(false);
  });

  test("is set on hole times", () => {
    expect(DateTime.fromObject({ year: 2017, month: 3, day: 12, hour: 2 }).wasHole).toBe(true);
  });

  test("is set on hole times with DateTime.local", () => {
    expect(DateTime.local(2017, 3, 12, 2).wasHole).toBe(true);
  });

  test("is set on hole times with DateTime.fromISO", () => {
    expect(DateTime.fromISO("2017-03-12T02:00:00").wasHole).toBe(true);
  });

  test("is false when setting to non-hole", () => {
    const fromHole = DateTime.fromObject({ year: 2017, month: 3, day: 12, hour: 2 });
    expect(fromHole.set({ hour: 4 }).wasHole).toBe(false);
  });

  test("is true when setting hole-time on time from hole", () => {
    const dt = DateTime.fromObject({ year: 2017, month: 3, day: 12, hour: 2 });
    expect(dt.wasHole).toBe(true);
    expect(dt.set({ hour: 2 }).wasHole).toBe(true);
  });

  test("is true when setting hole-time on time from non-hole", () => {
    const dt = DateTime.fromObject({ year: 2017, month: 3, day: 12, hour: 4 });
    expect(dt.wasHole).toBe(false);
    expect(dt.set({ hour: 2 }).wasHole).toBe(true);
  });

  test("is dropped on math", () => {
    expect(
      DateTime.fromObject({ year: 2017, month: 3, day: 12, hour: 2 }).plus({ hours: 2 }).wasHole
    ).toBe(false);
  });

  test("is kept on reconfigure", () => {
    expect(
      DateTime.fromObject({ year: 2017, month: 3, day: 12, hour: 2 }).reconfigure({
        locale: "es-ES",
      }).wasHole
    ).toBe(true);
  });

  test("is dropped on rezoning", () => {
    expect(
      DateTime.fromObject({ year: 2017, month: 3, day: 12, hour: 2 }).setZone("Europe/London")
        .wasHole
    ).toBe(false);
  });
});

test("endOf hour reaches the last millisecond of a partially repeated hour", () => {
  const dt = DateTime.utc(2024, 4, 6, 14, 15).setZone("Australia/Lord_Howe");
  expect(dt.endOf("hour").toISO()).toBe("2024-04-07T01:59:59.999+10:30");
  expect(dt.hasSame(dt, "hour")).toBe(true);
});

test("endOf hour preserves the occurrence of a fully repeated hour", () => {
  const first = DateTime.utc(2024, 11, 3, 5, 15).setZone("America/New_York");
  const second = first.plus({ hours: 1 });
  expect(first.endOf("hour").toISO()).toBe("2024-11-03T01:59:59.999-04:00");
  expect(second.endOf("hour").toISO()).toBe("2024-11-03T01:59:59.999-05:00");
});

test("endOf hour stops before a partial spring-forward gap", () => {
  const before = DateTime.utc(2024, 10, 5, 15, 15).setZone("Australia/Lord_Howe");
  const after = before.plus({ minutes: 30 });
  expect(before.endOf("hour").toISO()).toBe("2024-10-06T01:59:59.999+10:30");
  expect(after.endOf("hour").toISO()).toBe("2024-10-06T02:59:59.999+11:00");
  expect(before.hasSame(after, "hour")).toBe(false);
  expect(after.hasSame(before, "hour")).toBe(false);
});
