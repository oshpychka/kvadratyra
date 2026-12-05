import { useFrame } from "@react-three/fiber";
import { useState, type RefObject } from "react";
import { SceneLighting } from "../scene/SceneLighting";
import { timeOfDayAt } from "./timeline";

type AnimatedLightingProps = {
  clockRef: RefObject<number>;
  northAngle: number;
  center: readonly [number, number, number];
  reach: number;
};

const STEP_HOURS = 0.1;
const SHADOW_MAP = 1024;

const rounded = (hours: number) => Math.round(hours / STEP_HOURS) * STEP_HOURS;

export function AnimatedLighting({
  clockRef,
  northAngle,
  center,
  reach,
}: AnimatedLightingProps) {
  const [timeOfDay, setTimeOfDay] = useState(() =>
    rounded(timeOfDayAt(clockRef.current)),
  );

  useFrame(() => {
    const next = rounded(timeOfDayAt(clockRef.current));
    if (next !== timeOfDay) setTimeOfDay(next);
  });

  return (
    <SceneLighting
      timeOfDay={timeOfDay}
      northAngle={northAngle}
      center={center}
      reach={reach}
      shadowMap={SHADOW_MAP}
    />
  );
}
