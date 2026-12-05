import { describe, expect, it } from "vitest";
import { isNearlyFull } from "./storage-space";

describe("isNearlyFull", () => {
  it("warns from 90 percent of the quota", () => {
    expect(isNearlyFull({ usage: 90, quota: 100 })).toBe(true);
    expect(isNearlyFull({ usage: 89, quota: 100 })).toBe(false);
  });

  it("stays quiet when the browser does not report a quota", () => {
    expect(isNearlyFull({ usage: 500 })).toBe(false);
    expect(isNearlyFull({})).toBe(false);
  });
});
