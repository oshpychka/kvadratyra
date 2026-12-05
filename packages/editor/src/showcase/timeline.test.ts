import { describe, expect, it } from "vitest";
import {
  cameraAt,
  SHOWCASE_LENGTH,
  stageAt,
  stageProgress,
  stages,
  timeOfDayAt,
} from "./timeline";

describe("showcase timeline", () => {
  it("runs the stages back to back in the brief order", () => {
    expect(stages.map((stage) => stage.id)).toEqual([
      "plan",
      "walls",
      "openings",
      "floors",
      "furniture",
      "evening",
    ]);
    stages.slice(1).forEach((stage, index) => {
      const previous = stages[index]!;
      expect(stage.start).toBeCloseTo(previous.start + previous.duration);
    });
    const last = stages[stages.length - 1]!;
    expect(last.start + last.duration).toBeCloseTo(SHOWCASE_LENGTH);
  });

  it("names the stage that is playing", () => {
    expect(stageAt(0).id).toBe("plan");
    expect(stageAt(4).id).toBe("walls");
    expect(stageAt(12).id).toBe("furniture");
    expect(stageAt(40).id).toBe("evening");
  });

  it("raises the walls only during their stage", () => {
    expect(stageProgress(1, "walls")).toBe(0);
    expect(stageProgress(4.1, "walls")).toBeCloseTo(0.5);
    expect(stageProgress(9, "walls")).toBe(1);
  });

  it("turns day into evening at the end", () => {
    expect(timeOfDayAt(0)).toBe(13);
    expect(timeOfDayAt(SHOWCASE_LENGTH)).toBeCloseTo(21.5);
  });

  it("moves the camera smoothly and keeps orbiting after the story", () => {
    expect(cameraAt(0).elevation).toBeGreaterThan(80);
    const middle = cameraAt(8);
    expect(middle.elevation).toBeLessThan(60);
    expect(middle.elevation).toBeGreaterThan(45);
    const end = cameraAt(SHOWCASE_LENGTH);
    expect(cameraAt(SHOWCASE_LENGTH + 10).azimuth).toBeLessThan(end.azimuth);
    expect(cameraAt(SHOWCASE_LENGTH + 10).elevation).toBe(end.elevation);
  });
});
