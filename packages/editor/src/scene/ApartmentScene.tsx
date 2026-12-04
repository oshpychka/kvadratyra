import type { Plan } from "@kvadratura/model";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useMemo } from "react";
import { PlanMeshes, planBounds } from "./PlanMeshes";
import { StatsProbe, type FrameStats } from "./StatsProbe";

type StandSceneProps = {
  plan: Plan;
  label: string;
  stats: { continuous: boolean; onSample: (stats: FrameStats) => void } | null;
};

export function StandScene({ plan, label, stats }: StandSceneProps) {
  const bounds = planBounds(plan);
  const center = useMemo(
    () =>
      [
        (bounds.minX + bounds.maxX) / 2,
        0,
        (bounds.minZ + bounds.maxZ) / 2,
      ] as const,
    [bounds.minX, bounds.maxX, bounds.minZ, bounds.maxZ],
  );

  return (
    <Canvas
      aria-label={label}
      role="img"
      frameloop="demand"
      shadows
      dpr={[1, 2]}
      camera={{ fov: 40, position: [center[0] - 3.5, 9, center[2] + 7.5] }}
    >
      <color attach="background" args={["#efece7"]} />
      <Environment resolution={128} environmentIntensity={1.4}>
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
      </Environment>
      <directionalLight
        castShadow
        intensity={2.6}
        position={[center[0] + 4, 8, center[2] - 3]}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0005}
      >
        <object3D attach="target" position={center} />
      </directionalLight>
      <PlanMeshes plan={plan} />
      <OrbitControls
        makeDefault
        target={center}
        maxPolarAngle={Math.PI / 2.1}
        enableDamping={false}
      />
      {stats && (
        <StatsProbe continuous={stats.continuous} onSample={stats.onSample} />
      )}
    </Canvas>
  );
}
