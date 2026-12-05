import { useEffect, useMemo } from "react";
import { BackSide } from "three";
import { nightCityTexture } from "../lighting/night-city";

const RADIUS = 60;
const HEIGHT = 40;

type NightCityProps = {
  center: readonly [number, number, number];
  darkness: number;
};

export function NightCity({ center, darkness }: NightCityProps) {
  const texture = useMemo(() => nightCityTexture(), []);
  useEffect(() => () => texture.dispose(), [texture]);
  if (darkness <= 0) return null;
  return (
    <group renderOrder={-1} userData={{ noPick: true }}>
      <mesh position={[center[0], 0, center[2]]}>
        <sphereGeometry args={[RADIUS * 1.2, 32, 16]} />
        <meshBasicMaterial
          color="#0a0e19"
          side={BackSide}
          transparent
          opacity={darkness}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[center[0], HEIGHT / 2 - 8, center[2]]}>
        <cylinderGeometry args={[RADIUS, RADIUS, HEIGHT, 48, 1, true]} />
        <meshBasicMaterial
          map={texture}
          side={BackSide}
          transparent
          opacity={darkness}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
