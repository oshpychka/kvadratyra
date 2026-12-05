export type StageId =
  "plan" | "walls" | "openings" | "floors" | "furniture" | "evening";

export type Stage = { id: StageId; start: number; duration: number };

export const stages: readonly Stage[] = [
  { id: "plan", start: 0, duration: 2.6 },
  { id: "walls", start: 2.6, duration: 3 },
  { id: "openings", start: 5.6, duration: 2.4 },
  { id: "floors", start: 8, duration: 2.6 },
  { id: "furniture", start: 10.6, duration: 4.4 },
  { id: "evening", start: 15, duration: 4.5 },
];

export const SHOWCASE_LENGTH = 19.5;

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export const easeInOut = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

export const easeOutBack = (value: number) => {
  const t = clamp01(value) - 1;
  return 1 + 2.2 * t * t * t + 1.2 * t * t;
};

export const stageOf = (id: StageId) =>
  stages.find((stage) => stage.id === id)!;

export const stageAt = (time: number): Stage =>
  [...stages].reverse().find((stage) => time >= stage.start) ?? stages[0]!;

export const progressOf = (time: number, start: number, duration: number) =>
  clamp01((time - start) / duration);

export const stageProgress = (time: number, id: StageId) => {
  const stage = stageOf(id);
  return progressOf(time, stage.start, stage.duration);
};

const NOON = 13;
const NIGHT = 21.5;

export const timeOfDayAt = (time: number) =>
  NOON + (NIGHT - NOON) * easeInOut(stageProgress(time, "evening"));

export type CameraPose = {
  azimuth: number;
  elevation: number;
  distance: number;
};

const keyframes: readonly (CameraPose & { at: number })[] = [
  { at: 0, azimuth: 0, elevation: 88, distance: 1.05 },
  { at: 2.6, azimuth: 0, elevation: 86, distance: 1.05 },
  { at: 6, azimuth: -24, elevation: 62, distance: 1.16 },
  { at: 10.6, azimuth: -46, elevation: 54, distance: 1.16 },
  { at: 15, azimuth: -80, elevation: 50, distance: 1.16 },
  { at: SHOWCASE_LENGTH, azimuth: -112, elevation: 56, distance: 1.22 },
];

const ORBIT_SPEED = 3;

const mix = (from: number, to: number, share: number) =>
  from + (to - from) * share;

export const cameraAt = (time: number): CameraPose => {
  const last = keyframes[keyframes.length - 1]!;
  if (time >= last.at)
    return { ...last, azimuth: last.azimuth - (time - last.at) * ORBIT_SPEED };
  const next = keyframes.findIndex((frame) => frame.at > time);
  const to = keyframes[next]!;
  const from = keyframes[next - 1] ?? to;
  const share = easeInOut(progressOf(time, from.at, to.at - from.at));
  return {
    azimuth: mix(from.azimuth, to.azimuth, share),
    elevation: mix(from.elevation, to.elevation, share),
    distance: mix(from.distance, to.distance, share),
  };
};
