import type { Plan, Settings } from "@kvadratura/model";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useMemo } from "react";
import { useEditorUi } from "../store/editor-ui-store";
import { ApartmentMeshes, planBounds } from "./ApartmentMeshes";
import { StatsProbe, type FrameStats } from "./StatsProbe";
import { TextureRefresh } from "./TextureRefresh";

const SUN_AZIMUTH = 210;
const SUN_ELEVATION = 38;
const SUN_DISTANCE = 12;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

const sunOffset = (northAngle: number): [number, number, number] => {
  const azimuth = toRadians(northAngle + SUN_AZIMUTH);
  const elevation = toRadians(SUN_ELEVATION);
  const ground = Math.cos(elevation) * SUN_DISTANCE;
  return [
    Math.sin(azimuth) * ground,
    Math.sin(elevation) * SUN_DISTANCE,
    -Math.cos(azimuth) * ground,
  ];
};

type ApartmentSceneProps = {
  plan: Plan;
  settings: Settings;
  label: string;
  stats: { continuous: boolean; onSample: (stats: FrameStats) => void } | null;
};

export function ApartmentScene({
  plan,
  settings,
  label,
  stats,
}: ApartmentSceneProps) {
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

  const showCeiling = useEditorUi((state) => state.showCeiling);
  const reach =
    Math.max(bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ, 4) * 1.6;
  const shadowReach = Math.max(9, reach * 0.5);
  const offset = sunOffset(settings.northAngle);
  const sun: [number, number, number] = [
    center[0] + offset[0],
    offset[1],
    center[2] + offset[2],
  ];

  return (
    <Canvas
      aria-label={label}
      role="img"
      frameloop="demand"
      shadows
      dpr={[1, 2]}
      camera={{
        fov: 40,
        position: [
          center[0] - reach * 0.35,
          reach * 0.95,
          center[2] + reach * 0.8,
        ],
      }}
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
        position={sun}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-shadowReach}
        shadow-camera-right={shadowReach}
        shadow-camera-top={shadowReach}
        shadow-camera-bottom={-shadowReach}
        shadow-bias={-0.0005}
      >
        <object3D attach="target" position={center} />
      </directionalLight>
      <ApartmentMeshes
        plan={plan}
        settings={settings}
        showCeiling={showCeiling}
      />
      <TextureRefresh />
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
