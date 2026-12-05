import { useFrame } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import type { GridHelper } from "three";
import { stageProgress } from "./timeline";

type PlanGridProps = {
  clockRef: RefObject<number>;
  center: readonly [number, number, number];
  size: number;
};

const GRID_COLOR = "#d9d3ca";

export function PlanGrid({ clockRef, center, size }: PlanGridProps) {
  const grid = useRef<GridHelper>(null);

  useFrame(() => {
    if (!grid.current) return;
    const opacity = 1 - stageProgress(clockRef.current, "floors");
    grid.current.visible = opacity > 0;
    const material = grid.current.material;
    if (!Array.isArray(material)) {
      material.transparent = true;
      material.opacity = opacity;
    }
  });

  return (
    <gridHelper
      ref={grid}
      args={[size, size, GRID_COLOR, GRID_COLOR]}
      position={[center[0], -0.005, center[2]]}
    />
  );
}
