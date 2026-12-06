import { activePlan, type Project } from "@kvadratura/model";
import { Canvas } from "@react-three/fiber";
import { useMemo } from "react";
import { NeutralToneMapping } from "three";
import { useEditorUi } from "../store/editor-ui-store";
import { FlythroughDirector } from "../flythrough/FlythroughDirector";
import { FlythroughPath } from "../flythrough/FlythroughPath";
import { useFlythrough } from "../flythrough/flythrough-store";
import { ApartmentMeshes, planBounds } from "./ApartmentMeshes";
import { WalkControls } from "../walk/WalkControls";
import { OrbitView } from "./OrbitView";
import { qualityPresets } from "./quality";
import { QualityWatch } from "./QualityWatch";
import { SceneLighting } from "./SceneLighting";
import { SceneRenderer } from "./SceneRenderer";
import { ScenePicking } from "./ScenePicking";
import { SceneSelection } from "./SceneSelection";
import { StatsProbe, type FrameStats } from "./StatsProbe";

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
  const touring = useFlythrough((state) => state.status !== "idle");
  const showCeiling =
    useEditorUi((state) => state.showCeiling) ||
    firstPerson !== null ||
    touring;
  const timeOfDay = useEditorUi((state) => state.timeOfDay);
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
      <SceneLighting
        timeOfDay={timeOfDay}
        northAngle={settings.northAngle}
        center={center}
        reach={reach}
        shadowMap={preset.shadowMap}
      />
      <ApartmentMeshes
        plan={plan}
        settings={settings}
        showCeiling={showCeiling}
      />
      <SceneRenderer revision={revision} occlusion={preset.occlusion} />
      {!touring && <QualityWatch />}
      {!readOnly && <FlythroughDirector project={project} />}
      {!readOnly && <FlythroughPath project={project} />}
      {touring ? null : firstPerson ? (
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
