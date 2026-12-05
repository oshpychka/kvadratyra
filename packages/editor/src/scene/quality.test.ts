import { describe, expect, it } from "vitest";
import { createFpsWatch, lowerLevel, respondToSlowFrames } from "./quality";

const run = (watch: (delta: number) => boolean, fps: number, seconds: number) =>
  Array.from({ length: Math.round(fps * seconds) }, () => watch(1 / fps)).some(
    Boolean,
  );

describe("quality", () => {
  it("asks to lower quality after three slow seconds", () => {
    expect(run(createFpsWatch(), 24, 3.2)).toBe(true);
  });

  it("keeps quality at 30 frames per second and above", () => {
    expect(run(createFpsWatch(), 31, 6)).toBe(false);
  });

  it("ignores pauses between frames when the scene is idle", () => {
    const watch = createFpsWatch();
    const pauses = Array.from({ length: 10 }, () => watch(1));
    expect(pauses.some(Boolean)).toBe(false);
  });

  it("steps down one level at a time and stops at low", () => {
    expect(lowerLevel("high")).toBe("medium");
    expect(lowerLevel("medium")).toBe("low");
    expect(lowerLevel("low")).toBe("low");
  });

  it("lowers auto quality quietly and suggests it for a fixed choice", () => {
    expect(respondToSlowFrames("auto", "high")).toBe("lowerAuto");
    expect(respondToSlowFrames("auto", "low")).toBeNull();
    expect(respondToSlowFrames("high", "high")).toBe("suggest");
    expect(respondToSlowFrames("low", "high")).toBeNull();
  });
});
