export type QualityLevel = "high" | "medium" | "low";
export type QualityChoice = "auto" | QualityLevel;

export type QualityPreset = {
  dpr: number;
  occlusion: boolean;
  shadowMap: number;
};

export const qualityPresets: Record<QualityLevel, QualityPreset> = {
  high: { dpr: 1.5, occlusion: true, shadowMap: 2048 },
  medium: { dpr: 1.25, occlusion: true, shadowMap: 1024 },
  low: { dpr: 1, occlusion: false, shadowMap: 1024 },
};

export const lowerLevel = (level: QualityLevel): QualityLevel =>
  level === "high" ? "medium" : "low";

export type SlowResponse = "lowerAuto" | "suggest" | null;

export const respondToSlowFrames = (
  quality: QualityChoice,
  autoLevel: QualityLevel,
): SlowResponse => {
  if (quality === "auto") return autoLevel === "low" ? null : "lowerAuto";
  return quality === "low" ? null : "suggest";
};

const MIN_FPS = 30;
const WINDOW_SECONDS = 3;
const IDLE_GAP = 0.25;

export const createFpsWatch = () => {
  let frames = 0;
  let elapsed = 0;
  return (delta: number): boolean => {
    if (delta > IDLE_GAP) {
      frames = 0;
      elapsed = 0;
      return false;
    }
    frames += 1;
    elapsed += delta;
    if (elapsed < WINDOW_SECONDS) return false;
    const slow = frames / elapsed < MIN_FPS;
    frames = 0;
    elapsed = 0;
    return slow;
  };
};
