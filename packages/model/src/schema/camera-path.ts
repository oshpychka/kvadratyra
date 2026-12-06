import { z } from "zod";
import { point3Schema } from "./primitives";

export const CAMERA_MIN_SPEED = 300;
export const CAMERA_MAX_SPEED = 1500;
export const CAMERA_MAX_POINTS = 40;

export const cameraPointSchema = z
  .object({
    position: point3Schema,
    yaw: z.number().finite(),
    pitch: z.number().min(-1.5).max(1.5),
  })
  .strict();

export const cameraPathSchema = z
  .object({
    points: z.array(cameraPointSchema).max(CAMERA_MAX_POINTS),
    speed: z.number().int().min(CAMERA_MIN_SPEED).max(CAMERA_MAX_SPEED),
  })
  .strict();

export type CameraPoint = z.infer<typeof cameraPointSchema>;
export type CameraPath = z.infer<typeof cameraPathSchema>;

export const emptyCameraPath = (): CameraPath => ({ points: [], speed: 700 });
