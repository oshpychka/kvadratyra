import { describe, expect, it } from "vitest";
import { createProject } from "../create-project";
import { activePlan } from "../plan";
import { CAMERA_MAX_POINTS, CAMERA_MAX_SPEED } from "../schema/camera-path";
import {
  addCameraPoint,
  clearCameraPath,
  removeCameraPoint,
  setCameraSpeed,
} from "./camera-path";

const base = () =>
  createProject({ name: "Квартира", variantName: "Варіант 1" });

const point = (x: number) => ({
  position: { x: x + 0.4, y: 1000, z: 1600.6 },
  yaw: 0.5,
  pitch: -2,
});

describe("camera path commands", () => {
  it("starts with an empty route", () => {
    expect(activePlan(base()).cameraPath).toEqual({ points: [], speed: 700 });
  });

  it("adds points in millimetres and keeps the pitch in range", () => {
    const project = addCameraPoint(point(500)).run(base());
    const [added] = activePlan(project).cameraPath.points;
    expect(added?.position).toEqual({ x: 500, y: 1000, z: 1601 });
    expect(added?.pitch).toBe(-1.5);
  });

  it("removes one point and clears the route", () => {
    let project = base();
    for (const x of [0, 1000, 2000])
      project = addCameraPoint(point(x)).run(project);
    project = removeCameraPoint(1).run(project);
    expect(
      activePlan(project).cameraPath.points.map((p) => p.position.x),
    ).toEqual([0, 2000]);
    expect(removeCameraPoint(5).run(project)).toBe(project);
    expect(
      activePlan(clearCameraPath().run(project)).cameraPath.points,
    ).toEqual([]);
  });

  it("limits the number of points and the speed", () => {
    let project = base();
    for (let index = 0; index < CAMERA_MAX_POINTS + 3; index += 1)
      project = addCameraPoint(point(index * 100)).run(project);
    expect(activePlan(project).cameraPath.points).toHaveLength(
      CAMERA_MAX_POINTS,
    );
    project = setCameraSpeed(9000).run(project);
    expect(activePlan(project).cameraPath.speed).toBe(CAMERA_MAX_SPEED);
    expect(setCameraSpeed(CAMERA_MAX_SPEED).run(project)).toBe(project);
  });
});
