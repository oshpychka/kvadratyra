import { Environment, Lightformer } from "@react-three/drei";
import { useState } from "react";
import { Color } from "three";
import { dayOfYear, daylight, sunPosition } from "../lighting/sun-position";
import { NightCity } from "./NightCity";

const SUN_DISTANCE = 12;
const MIN_ELEVATION = 4;
const NOON_SUN = new Color("#fff4e6");
const LOW_SUN = new Color("#ffb27a");

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

const sunOffset = (
  northAngle: number,
  azimuth: number,
  elevationDegrees: number,
): [number, number, number] => {
  const turn = toRadians(northAngle + azimuth);
  const elevation = toRadians(Math.max(MIN_ELEVATION, elevationDegrees));
  const ground = Math.cos(elevation) * SUN_DISTANCE;
  return [
    Math.sin(turn) * ground,
    Math.sin(elevation) * SUN_DISTANCE,
    -Math.cos(turn) * ground,
  ];
};

type SceneLightingProps = {
  timeOfDay: number;
  northAngle: number;
  center: readonly [number, number, number];
  reach: number;
  shadowMap: number;
};

export function SceneLighting({
  timeOfDay,
  northAngle,
  center,
  reach,
  shadowMap,
}: SceneLightingProps) {
  const [day] = useState(() => dayOfYear(new Date()));
  const solar = sunPosition(timeOfDay, day);
  const sky = daylight(solar.elevation);
  const sunColor = `#${NOON_SUN.clone().lerp(LOW_SUN, sky.warmth).getHexString()}`;
  const shadowReach = Math.max(9, reach * 0.5);
  const offset = sunOffset(northAngle, solar.azimuth, solar.elevation);
  const sun: [number, number, number] = [
    center[0] + offset[0],
    offset[1],
    center[2] + offset[2],
  ];

  return (
    <>
      <Environment resolution={128} environmentIntensity={sky.environment}>
        <Lightformer
          form="rect"
          intensity={2}
          position={[0, 6, 0]}
          rotation-x={Math.PI / 2}
          scale={[10, 10, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.8}
          position={[-6, 2, 4]}
          rotation-y={Math.PI / 2}
          scale={[8, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.7}
          color="#f4ece2"
          position={[0, -6, 0]}
          rotation-x={-Math.PI / 2}
          scale={[10, 10, 1]}
        />
      </Environment>
      <directionalLight
        key={shadowMap}
        castShadow={sky.sun > 0}
        intensity={sky.sun}
        color={sunColor}
        position={sun}
        shadow-mapSize={[shadowMap, shadowMap]}
        shadow-camera-left={-shadowReach}
        shadow-camera-right={shadowReach}
        shadow-camera-top={shadowReach}
        shadow-camera-bottom={-shadowReach}
        shadow-bias={-0.0003}
        shadow-normalBias={0.025}
      >
        <object3D attach="target" position={center} />
      </directionalLight>
      <NightCity center={center} darkness={sky.darkness} />
    </>
  );
}
