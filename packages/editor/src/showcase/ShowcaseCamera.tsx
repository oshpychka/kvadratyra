import { useFrame, useThree } from "@react-three/fiber";
import type { RefObject } from "react";
import { cameraAt, SHOWCASE_LENGTH } from "./timeline";

type Triple = readonly [number, number, number];

type ShowcaseCameraProps = {
  clockRef: RefObject<number>;
  playing: boolean;
  center: Triple;
  reach: number;
  onTick: (time: number) => void;
};

const MAX_STEP = 0.1;
const LOOK_HEIGHT = 0.4;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

export function ShowcaseCamera({
  clockRef,
  playing,
  center,
  reach,
  onTick,
}: ShowcaseCameraProps) {
  const camera = useThree((state) => state.camera);

  useFrame((_, delta) => {
    if (playing) clockRef.current += Math.min(delta, MAX_STEP);
    const pose = cameraAt(clockRef.current);
    const elevation = toRadians(pose.elevation);
    const azimuth = toRadians(pose.azimuth);
    const distance = reach * pose.distance;
    const ground = Math.cos(elevation) * distance;
    camera.position.set(
      center[0] + Math.sin(azimuth) * ground,
      Math.sin(elevation) * distance,
      center[2] + Math.cos(azimuth) * ground,
    );
    camera.lookAt(center[0], LOOK_HEIGHT, center[2]);
    onTick(Math.min(clockRef.current, SHOWCASE_LENGTH));
  }, -2);

  return null;
}
