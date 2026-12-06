import { describe, expect, it } from "vitest";
import {
  cmToMm,
  formatArea,
  formatDate,
  formatDuration,
  formatHour,
  formatLength,
  formatPrice,
  formatTime,
  NBSP,
} from "./format";
import { ruleMessage, t, tCount } from "./translate";
import { uk } from "./uk";

describe("i18n", () => {
  it("formats numbers the Ukrainian way with non-breaking spaces", () => {
    expect(formatPrice(119000)).toBe(`1${NBSP}190${NBSP}грн`);
    expect(formatLength(2705)).toBe(`270,5${NBSP}см`);
    expect(formatArea(12_400_000)).toBe(`12,4${NBSP}м²`);
    expect(formatDate(new Date(2026, 10, 10))).toBe("10.11.2026");
    expect(formatTime(new Date(2026, 0, 1, 14, 5))).toBe("14:05");
    expect(cmToMm(270.5)).toBe(2705);
    expect(formatHour(13)).toBe("13:00");
    expect(formatHour(6.25)).toBe("6:15");
    expect(formatDuration(48.4)).toBe("48\u00a0с");
    expect(formatDuration(65)).toBe("1\u00a0хв 05\u00a0с");
  });

  it("picks Ukrainian plural forms", () => {
    expect(tCount("plural.errors", 1)).toBe(`1${NBSP}помилка`);
    expect(tCount("plural.errors", 3)).toBe(`3${NBSP}помилки`);
    expect(tCount("plural.errors", 5)).toBe(`5${NBSP}помилок`);
    expect(tCount("plural.hints", 21)).toBe(`21${NBSP}порада`);
  });

  it("fills placeholders", () => {
    expect(t("save.saved", { time: "14:05" })).toBe("Збережено о 14:05");
  });

  it("builds rule messages with real units", () => {
    expect(ruleMessage("wall.too-short", { minLength: 50 })).toContain(
      `5${NBSP}см`,
    );
    expect(() => ruleMessage("missing.rule", {})).toThrow();
  });

  it("uses the typographic apostrophe and no long dashes", () => {
    for (const value of Object.values(uk)) {
      if (typeof value !== "string") continue;
      expect(value).not.toMatch(/['`—]/);
    }
  });
});
