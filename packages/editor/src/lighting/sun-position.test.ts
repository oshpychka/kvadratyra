import { describe, expect, it } from "vitest";
import { dayOfYear, daylight, sunPosition } from "./sun-position";

const EQUINOX = 81;
const SOLSTICE = 172;

describe("sunPosition", () => {
  it("stands in the south at noon", () => {
    const noon = sunPosition(12, EQUINOX);
    expect(noon.azimuth).toBeCloseTo(180, 0);
    expect(noon.elevation).toBeCloseTo(39.55, 0);
  });

  it("rises in the east and sets in the west at the equinox", () => {
    expect(sunPosition(6, EQUINOX).azimuth).toBeCloseTo(90, 0);
    expect(sunPosition(18, EQUINOX).azimuth).toBeCloseTo(270, 0);
  });

  it("is below the horizon at midnight and higher in summer", () => {
    expect(sunPosition(0, SOLSTICE).elevation).toBeLessThan(0);
    expect(sunPosition(12, SOLSTICE).elevation).toBeCloseTo(63, 0);
  });

  it("counts the day of the year", () => {
    expect(dayOfYear(new Date(2026, 0, 1))).toBe(1);
    expect(dayOfYear(new Date(2026, 11, 31))).toBe(365);
  });
});

describe("daylight", () => {
  it("turns the sun off at night and dims the sky", () => {
    const night = daylight(-20);
    expect(night.sun).toBe(0);
    expect(night.environment).toBeCloseTo(0.06);
    expect(night.darkness).toBe(1);
  });

  it("keeps a low winter noon sun neutral", () => {
    expect(daylight(17).warmth).toBe(0);
    expect(daylight(17).environment).toBe(2);
  });

  it("is full by day", () => {
    const day = daylight(40);
    expect(day.sun).toBe(2.6);
    expect(day.environment).toBe(2);
    expect(day.warmth).toBe(0);
    expect(day.darkness).toBe(0);
  });
});
