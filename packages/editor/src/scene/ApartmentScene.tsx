import { activePlan, type Project } from "@kvadratura/model";
import { Environment, Lightformer } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useMemo, useState } from "react";
import { Color, NeutralToneMapping } from "three";
import { dayOfYear, daylight, sunPosition } from "../lighting/sun-position";
import { useEditorUi } from "../store/editor-ui-store";
import { ApartmentMeshes, planBounds } from "./ApartmentMeshes";
import { WalkControls } from "../walk/WalkControls";
import { NightCity } from "./NightCity";
import { OrbitView } from "./OrbitView";
import { qualityPresets } from "./quality";
import { QualityWatch } from "./QualityWatch";
import { SceneRenderer } from "./SceneRenderer";
import { ScenePicking } from "./ScenePicking";
import { SceneSelection } from "./SceneSelection";
import { StatsProbe, type FrameStats } from "./StatsProbe";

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

export type CameraAngle = "angled" | "top";

type ApartmentSceneProps = {
  project: Project;
  label: string;
  stats: { continuous: boolean; onSample: (stats: FrameStats) => void } | null;
  readOnly?: boolean;
  angle?: CameraAngle;
  distance?: number;
};

const TOP_OFFSET = 0.001;

export function ApartmentScene({
  project,
  label,
  stats,
  readOnly = false,
  angle = "angled",
  distance = 1,
}: ApartmentSceneProps) {
  const plan = activePlan(project);
  const settings = project.settings;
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

  const view = useEditorUi((state) => state.view);
  const preset = useEditorUi(
    (state) =>
      qualityPresets[
        state.quality === "auto" ? state.autoLevel : state.quality
      ],
  );
  const firstPerson = view === "walk" || view === "fly" ? view : null;
  const showCeiling =
    useEditorUi((state) => state.showCeiling) || firstPerson !== null;
  const timeOfDay = useEditorUi((state) => state.timeOfDay);
  const [day] = useState(() => dayOfYear(new Date()));
  const solar = sunPosition(timeOfDay, day);
  const sky = daylight(solar.elevation);
  const sunColor = `#${NOON_SUN.clone().lerp(LOW_SUN, sky.warmth).getHexString()}`;
  const revision = useMemo(
    () => ({ plan, settings, showCeiling, timeOfDay }),
    [plan, settings, showCeiling, timeOfDay],
  );
  const reach =
    Math.max(bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ, 4) *
    1.6 *
    distance;
  const home = useMemo(
    () =>
      angle === "top"
        ? ([center[0], reach * 1.15, center[2] + TOP_OFFSET] as const)
        : ([
            center[0] - reach * 0.35,
            reach * 0.95,
            center[2] + reach * 0.8,
          ] as const),
    [angle, center, reach],
  );
  const shadowReach = Math.max(9, reach * 0.5);
  const offset = sunOffset(settings.northAngle, solar.azimuth, solar.elevation);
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
      dpr={[1, preset.dpr]}
      gl={{ alpha: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = NeutralToneMapping;
        gl.toneMappingExposure = 1.1;
      }}
      camera={{ fov: 40, near: 0.05, position: [...home] }}
    >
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
        key={preset.shadowMap}
        castShadow={sky.sun > 0}
        intensity={sky.sun}
        color={sunColor}
        position={sun}
        shadow-mapSize={[preset.shadowMap, preset.shadowMap]}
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
      <ApartmentMeshes
        plan={plan}
        settings={settings}
        showCeiling={showCeiling}
      />
      <SceneRenderer revision={revision} occlusion={preset.occlusion} />
      <QualityWatch />
      {firstPerson ? (
        <WalkControls project={project} mode={firstPerson} />
      ) : (
        <>
          {!readOnly && <ScenePicking project={project} />}
          {!readOnly && <SceneSelection project={project} />}
          <OrbitView home={home} target={center} />
        </>
      )}
      {stats && (
        <StatsProbe continuous={stats.continuous} onSample={stats.onSample} />
      )}
    </Canvas>
  );
}
