import { updateActivePlan } from "../plan";
import {
  CAMERA_MAX_POINTS,
  CAMERA_MAX_SPEED,
  CAMERA_MIN_SPEED,
  type CameraPath,
  type CameraPoint,
} from "../schema/camera-path";
import type { Command } from "./command";

const updateCameraPath = (
  name: string,
  update: (path: CameraPath) => CameraPath,
): Command => ({
  name,
  run: (project) =>
    updateActivePlan(project, (plan) => {
      const path = update(plan.cameraPath);
      return path === plan.cameraPath ? plan : { ...plan, cameraPath: path };
    }),
});

const roundPoint = (point: CameraPoint): CameraPoint => ({
  position: {
    x: Math.round(point.position.x),
    y: Math.round(point.position.y),
    z: Math.round(point.position.z),
  },
  yaw: point.yaw,
  pitch: Math.min(1.5, Math.max(-1.5, point.pitch)),
});

export const addCameraPoint = (point: CameraPoint): Command =>
  updateCameraPath("addCameraPoint", (path) =>
    path.points.length >= CAMERA_MAX_POINTS
      ? path
      : { ...path, points: [...path.points, roundPoint(point)] },
  );

export const removeCameraPoint = (index: number): Command =>
  updateCameraPath("removeCameraPoint", (path) =>
    index < 0 || index >= path.points.length
      ? path
      : { ...path, points: path.points.filter((_, at) => at !== index) },
  );

export const clearCameraPath = (): Command =>
  updateCameraPath("clearCameraPath", (path) =>
    path.points.length === 0 ? path : { ...path, points: [] },
  );

export const setCameraSpeed = (speed: number): Command =>
  updateCameraPath("setCameraSpeed", (path) => {
    const next = Math.round(
      Math.min(CAMERA_MAX_SPEED, Math.max(CAMERA_MIN_SPEED, speed)),
    );
    return next === path.speed ? path : { ...path, speed: next };
  });
