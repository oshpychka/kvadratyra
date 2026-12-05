import type { Light } from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { litLightIds, MAX_LIGHT_SOURCES } from "./light-sources";

const lamp = (id: string, lumens: number, on = true) =>
  ({ id, lumens, on }) as Light;

describe("litLightIds", () => {
  it("skips lamps that are off", () => {
    expect([...litLightIds([lamp("a", 800), lamp("b", 800, false)])]).toEqual([
      "a",
    ]);
  });

  it("keeps the brightest lamps when there are too many", () => {
    const lights = Array.from({ length: 12 }, (_, index) =>
      lamp(`l${String(index).padStart(2, "0")}`, 100 + index * 100),
    );
    const lit = litLightIds(lights);
    expect(lit.size).toBe(MAX_LIGHT_SOURCES);
    expect(lit.has("l11")).toBe(true);
    expect(lit.has("l00")).toBe(false);
  });
});
