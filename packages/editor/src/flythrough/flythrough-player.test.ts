import { describe, expect, it } from "vitest";
import { Vector3 } from "three";
import {
  cameraPointOf,
  manualPlayer,
  shotsPlayer,
  travelled,
} from "./flythrough-player";

const point = (x: number, yaw: number) => ({
  position: { x, y: 0, z: 1600 },
  yaw,
  pitch: 0,
});

describe("flythrough player", () => {
  it("speeds up and slows down smoothly", () => {
    expect(travelled(0, 10, 1)).toBe(0);
    expect(travelled(0.6, 10, 1)).toBeLessThan(0.6);
    expect(travelled(5, 10, 1)).toBeCloseTo(4.4);
    expect(travelled(99, 10, 1)).toBe(10);
  });

  it("needs something to show", () => {
    expect(shotsPlayer([])).toBeNull();
    expect(manualPlayer([point(0, 0)], 700)).toBeNull();
  });

  const shot = (x: number) => ({
    from: { x, y: 0 },
    to: { x: x + 1000, y: 0 },
    look: { x: x + 5000, y: 0 },
    duration: 4,
  });

  it("plays the shots one after another at eye height", () => {
    const player = shotsPlayer([shot(0), shot(10000)])!;
    expect(player.duration).toBe(8);
    expect(player.paths).toHaveLength(2);
    const middle = player.poseAt(2);
    expect(middle.position.x).toBeCloseTo(0.5);
    expect(middle.position.y).toBeCloseTo(1.6);
    expect(middle.target.x).toBeCloseTo(5);
    expect(player.poseAt(6).position.x).toBeCloseTo(10.5);
  });

  it("fades between shots", () => {
    const player = shotsPlayer([shot(0), shot(10000)])!;
    expect(player.poseAt(0).fade).toBe(1);
    expect(player.poseAt(2).fade).toBe(0);
    expect(player.poseAt(3.99).fade).toBeGreaterThan(0.9);
    expect(player.poseAt(4.01).fade).toBeGreaterThan(0.9);
  });

  it("turns between manual points the short way", () => {
    const player = manualPlayer([point(0, 3), point(4000, -3)], 1000)!;
    const middle = player.poseAt(player.duration / 2);
    const direction = middle.target.clone().sub(middle.position);
    expect(Math.abs(Math.atan2(-direction.x, -direction.z))).toBeGreaterThan(3);
  });

  it("stores the camera as a camera point", () => {
    const stored = cameraPointOf(new Vector3(1, 1.6, 2), new Vector3(0, 0, -1));
    expect(stored.position).toEqual({ x: 1000, y: 2000, z: 1600 });
    expect(stored.yaw).toBeCloseTo(0);
    const player = manualPlayer([stored, point(4000, 0)], 1000)!;
    const pose = player.poseAt(0);
    expect(pose.target.z).toBeLessThan(pose.position.z);
  });
});
