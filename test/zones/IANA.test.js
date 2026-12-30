/* global test expect jest */
import { FixedOffsetZone, IANAZone, Settings } from "../../src/luxon";

test("IANAZone.create returns a singleton per zone name", () => {
  expect(IANAZone.create("UTC")).toBe(IANAZone.create("UTC"));
  expect(IANAZone.create("America/New_York")).toBe(IANAZone.create("America/New_York"));

  expect(IANAZone.create("UTC")).not.toBe(IANAZone.create("America/New_York"));

  // hold true even for invalid zone names
  expect(IANAZone.create("blorp")).toBe(IANAZone.create("blorp"));
});

test("IANAZone.create should return IANAZone instance", () => {
  const result = IANAZone.create("America/Cancun");
  expect(result).toBeInstanceOf(IANAZone);
});

test("direct IANAZone construction reuses resolved names until caches are reset", () => {
  IANAZone.resetCache();
  const formatter = jest.spyOn(Intl, "DateTimeFormat");
  try {
    const first = new IANAZone("europe/paris");
    const second = new IANAZone("europe/paris");
    expect(second).not.toBe(first);
    expect(second.name).toBe("Europe/Paris");
    expect(IANAZone.isValidZone("europe/paris")).toBe(true);
    expect(formatter).toHaveBeenCalledTimes(1);

    Settings.resetCaches();
    expect(IANAZone.normalizeZone("europe/paris")).toBe("Europe/Paris");
    expect(formatter).toHaveBeenCalledTimes(2);
  } finally {
    formatter.mockRestore();
    IANAZone.resetCache();
  }
});

test("a cached normalized name does not replace a zone alias", () => {
  expect(IANAZone.normalizeZone("Etc/GMT")).toBe("UTC");
  expect(new IANAZone("Etc/GMT").name).toBe("Etc/GMT");
});

test("the normalization cache evicts the oldest name when full", () => {
  IANAZone.resetCache();
  // Supply more distinct valid names than the host's time zone database.
  const formatter = jest.spyOn(Intl, "DateTimeFormat").mockImplementation((_, { timeZone }) => ({
    resolvedOptions: () => ({ timeZone }),
  }));
  try {
    for (let i = 0; i <= 512; i++) {
      IANAZone.normalizeZone(`Test/Zone${i}`);
    }
    formatter.mockClear();
    IANAZone.normalizeZone("Test/Zone512");
    expect(formatter).not.toHaveBeenCalled();
    IANAZone.normalizeZone("Test/Zone0");
    expect(formatter).toHaveBeenCalledTimes(1);
  } finally {
    formatter.mockRestore();
    IANAZone.resetCache();
  }
});

test("IANAZone.isValidSpecifier", () => {
  expect(IANAZone.isValidSpecifier("America/New_York")).toBe(true);
  // this used to return true but now returns false, because we just defer to isValidZone
  expect(IANAZone.isValidSpecifier("Fantasia/Castle")).toBe(false);
  expect(IANAZone.isValidSpecifier("Sport~~blorp")).toBe(false);
  expect(IANAZone.isValidSpecifier("Etc/GMT+8")).toBe(true);
  expect(IANAZone.isValidSpecifier("Etc/GMT-8")).toBe(true);
  expect(IANAZone.isValidSpecifier("Etc/GMT-0")).toBe(true);
  expect(IANAZone.isValidSpecifier("Etc/GMT-1")).toBe(true);
  expect(IANAZone.isValidSpecifier(null)).toBe(false);
});

test("IANAZone.isValidZone", () => {
  expect(IANAZone.isValidZone("America/New_York")).toBe(true);
  expect(IANAZone.isValidZone("Fantasia/Castle")).toBe(false);
  expect(IANAZone.isValidZone("Sport~~blorp")).toBe(false);
  expect(IANAZone.isValidZone("")).toBe(false);
  expect(IANAZone.isValidZone(undefined)).toBe(false);
  expect(IANAZone.isValidZone(null)).toBe(false);
  expect(IANAZone.isValidZone(4)).toBe(false);
});

test("IANAZone.type returns a static string", () => {
  expect(new IANAZone("America/Santiago").type).toBe("iana");
  expect(new IANAZone("America/Blorp").type).toBe("iana");
});

test("IANAZone.name returns the zone name passed to the constructor", () => {
  expect(new IANAZone("America/Santiago").name).toBe("America/Santiago");
  expect(new IANAZone("America/Blorp").name).toBe("America/Blorp");
  expect(new IANAZone("foo").name).toBe("foo");
});

test("IANAZone is not universal", () => {
  expect(new IANAZone("America/Santiago").isUniversal).toBe(false);
});

test("IANAZone.offsetName with a long format", () => {
  const zone = new IANAZone("America/Santiago");
  const offsetName = zone.offsetName(1552089600, { format: "long", locale: "en-US" });
  expect(offsetName).toBe("Chile Summer Time");
});

test("IANAZone.offsetName with a short format", () => {
  const zone = new IANAZone("America/Santiago");
  const offsetName = zone.offsetName(1552089600, { format: "short", locale: "en-US" });
  expect(offsetName).toBe("GMT-3");
});

test("IANAZone.formatOffset with a short format", () => {
  const zone = new IANAZone("America/Santiago");
  const offsetName = zone.formatOffset(1552089600, "short");
  expect(offsetName).toBe("-03:00");
});

test("IANAZone.formatOffset with a narrow format", () => {
  const zone = new IANAZone("America/Santiago");
  const offsetName = zone.formatOffset(1552089600, "narrow");
  expect(offsetName).toBe("-3");
});

test("IANAZone.formatOffset with a techie format", () => {
  const zone = new IANAZone("America/Santiago");
  const offsetName = zone.formatOffset(1552089600, "techie");
  expect(offsetName).toBe("-0300");
});

test("IANAZone.formatOffset throws for an invalid format", () => {
  const zone = new IANAZone("America/Santiago");
  expect(() => zone.formatOffset(1552089600, "blorp")).toThrow();
});

test("IANAZone.equals requires both zones to be iana", () => {
  expect(IANAZone.create("UTC").equals(FixedOffsetZone.utcInstance)).toBe(false);
});

test("IANAZone.equals returns false even if the two share offsets", () => {
  const luxembourg = IANAZone.create("Europe/Luxembourg");
  const rome = IANAZone.create("Europe/Rome");
  expect(luxembourg.equals(rome)).toBe(false);
});

test("IANAZone.isValid returns true for valid zone names", () => {
  expect(new IANAZone("UTC").isValid).toBe(true);
  expect(new IANAZone("America/Santiago").isValid).toBe(true);
  expect(new IANAZone("Europe/Paris").isValid).toBe(true);
});

test("IANAZone.isValid returns false for invalid zone names", () => {
  expect(new IANAZone("").isValid).toBe(false);
  expect(new IANAZone("foo").isValid).toBe(false);
  expect(new IANAZone("CEDT").isValid).toBe(false);
  expect(new IANAZone("GMT+2").isValid).toBe(false);
  expect(new IANAZone("America/Blorp").isValid).toBe(false);
  expect(new IANAZone(null).isValid).toBe(false);
});

test("IANAZone.normalize normalizes the zone name", () => {
  expect(IANAZone.normalizeZone("america/nEw_york")).toBe("America/New_York");
  expect(IANAZone.normalizeZone("AMERICA/NEW_YORK")).toBe("America/New_York");
  expect(IANAZone.normalizeZone("America/New_York")).toBe("America/New_York");
  expect(IANAZone.normalizeZone("europe/paris")).toBe("Europe/Paris");
  expect(IANAZone.normalizeZone("EUROPE/PARIS")).toBe("Europe/Paris");
  expect(IANAZone.normalizeZone("Asia/Tokyo")).toBe("Asia/Tokyo");
  expect(IANAZone.normalizeZone("Etc/GMT")).toBe("UTC");
});

test("IANAZone returns canonical zone name regardless of input casing", () => {
  expect(new IANAZone("america/nEw_york").name).toBe("America/New_York");
  expect(new IANAZone("AMERICA/NEW_YORK").name).toBe("America/New_York");
  expect(new IANAZone("America/New_York").name).toBe("America/New_York");
  expect(new IANAZone("europe/paris").name).toBe("Europe/Paris");
  expect(new IANAZone("EUROPE/PARIS").name).toBe("Europe/Paris");
  expect(new IANAZone("Asia/Tokyo").name).toBe("Asia/Tokyo");
});
