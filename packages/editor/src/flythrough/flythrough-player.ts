import type { CameraPoint } from "@kvadratura/model";
import { CatmullRomCurve3, Vector3 } from "three";
import { MM } from "../scene/units";
import { EYE_HEIGHT } from "../walk/walk-space";
import type { Shot } from "./auto-shots";

export type FlythroughPose = {
  position: Vector3;
  target: Vector3;
  fade: number;
};

export type FlythroughPlayer = {
  duration: number;
  paths: Vector3[][];
  poseAt: (seconds: number) => FlythroughPose;
};

const RAMP = 1.2;

const toScene = (x: number, y: number, z: number) =>
  new Vector3(x * MM, z * MM, y * MM);

export const travelled = (seconds: number, length: number, speed: number) => {
  const cruise = Math.min(speed, length / RAMP);
  const duration = length / cruise + RAMP;
  const time = Math.min(Math.max(seconds, 0), duration);
  if (time < RAMP) return (cruise * time * time) / (2 * RAMP);
  if (time > duration - RAMP)
    return length - (cruise * (duration - time) ** 2) / (2 * RAMP);
  return (cruise * RAMP) / 2 + cruise * (time - RAMP);
};

const durationOf = (length: number, speed: number) =>
  length / Math.min(speed, length / RAMP) + RAMP;

const curveThrough = (points: Vector3[]) =>
  new CatmullRomCurve3(points, false, "centripetal");

const smooth = (share: number) => share * share * (3 - 2 * share);

const LOOK_HEIGHT = 1300;
const FADE = 0.45;
const PATH_SAMPLES_PER_METRE = 8;

export const shotsPlayer = (
  shots: readonly Shot[],
): FlythroughPlayer | null => {
  if (shots.length === 0) return null;
  const starts = shots.reduce<number[]>(
    (times, shot, index) => [...times, (times[index] ?? 0) + shot.duration],
    [0],
  );
  return {
    duration: starts[shots.length]!,
    paths: shots.map(({ from, to }) => [
      toScene(from.x, from.y, EYE_HEIGHT),
      toScene(to.x, to.y, EYE_HEIGHT),
    ]),
    poseAt: (seconds) => {
      const index = Math.max(
        0,
        Math.min(
          shots.length - 1,
          starts.findIndex((start) => start > seconds) - 1,
        ),
      );
      const shot = shots[index]!;
      const local = Math.min(
        shot.duration,
        Math.max(0, seconds - starts[index]!),
      );
      const share = smooth(local / shot.duration);
      return {
        position: toScene(
          shot.from.x + (shot.to.x - shot.from.x) * share,
          shot.from.y + (shot.to.y - shot.from.y) * share,
          EYE_HEIGHT,
        ),
        target: toScene(shot.look.x, shot.look.y, LOOK_HEIGHT),
        fade: Math.min(
          1,
          Math.max(0, 1 - local / FADE, 1 - (shot.duration - local) / FADE),
        ),
      };
    },
  };
};

const directionOf = (yaw: number, pitch: number) =>
  new Vector3(
    -Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    -Math.cos(yaw) * Math.cos(pitch),
  );

const turn = (from: number, to: number, share: number) => {
  const delta = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + delta * share;
};

export const manualPlayer = (
  points: readonly CameraPoint[],
  speed: number,
): FlythroughPlayer | null => {
  if (points.length < 2) return null;
  const curve = curveThrough(
    points.map(({ position }) => toScene(position.x, position.y, position.z)),
  );
  const length = curve.getLength();
  const metres = speed * MM;
  const segments = points.length - 1;
  return {
    duration: durationOf(length, metres),
    paths: [
      curve.getSpacedPoints(
        Math.max(8, Math.ceil(length * PATH_SAMPLES_PER_METRE)),
      ),
    ],
    poseAt: (seconds) => {
      const share = travelled(seconds, length, metres) / length;
      const position = curve.getPointAt(share);
      const along = curve.getUtoTmapping(share, 0) * segments;
      const index = Math.min(segments - 1, Math.floor(along));
      const local = smooth(along - index);
      const from = points[index]!;
      const to = points[index + 1]!;
      const direction = directionOf(
        turn(from.yaw, to.yaw, local),
        from.pitch + (to.pitch - from.pitch) * local,
      );
      return { position, target: position.clone().add(direction), fade: 0 };
    },
  };
};

export const cameraPointOf = (
  position: Vector3,
  direction: Vector3,
): CameraPoint => ({
  position: { x: position.x / MM, y: position.z / MM, z: position.y / MM },
  yaw: Math.atan2(-direction.x, -direction.z),
  pitch: Math.asin(Math.max(-1, Math.min(1, direction.y))),
});
