import { describe, expect, it } from "vitest";
import { kelvinToRgb } from "./kelvin";

describe("kelvinToRgb", () => {
  it("gives warm light at 2700 K", () => {
    const [red, green, blue] = kelvinToRgb(2700);
    expect(red).toBe(1);
    expect(green).toBeGreaterThan(blue);
    expect(blue).toBeLessThan(0.5);
  });

  it("is close to white at 6500 K", () => {
    const [red, green, blue] = kelvinToRgb(6500);
    expect(Math.min(red, green, blue)).toBeGreaterThan(0.95);
  });

  it("gets cooler as the temperature rises", () => {
    expect(kelvinToRgb(4000)[2]).toBeGreaterThan(kelvinToRgb(3000)[2]);
  });
});
