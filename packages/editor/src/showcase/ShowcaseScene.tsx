import { activePlan, type Project } from "@kvadratura/model";
import { Canvas } from "@react-three/fiber";
import { useMemo, type RefObject } from "react";
import { NeutralToneMapping } from "three";
import { planBounds } from "../scene/ApartmentMeshes";
import { SceneRenderer } from "../scene/SceneRenderer";
import { AnimatedLighting } from "./AnimatedLighting";
import { PlanGrid } from "./PlanGrid";
import { ShowcaseCamera } from "./ShowcaseCamera";
import { ShowcaseMeshes } from "./ShowcaseMeshes";

type ShowcaseSceneProps = {
  project: Project;
  label: string;
  clockRef: RefObject<number>;
  playing: boolean;
  onTick: (time: number) => void;
  onReady: () => void;
};

export function ShowcaseScene({
  project,
  label,
  clockRef,
  playing,
  onTick,
  onReady,
}: ShowcaseSceneProps) {
  const plan = activePlan(project);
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
  const span = Math.max(bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ);
  const reach = span * 1.6;
  const grid = Math.ceil(span * 2.4);

  return (
    <Canvas
      aria-label={label}
      role="img"
      frameloop={playing ? "always" : "demand"}
      shadows
      dpr={[1, 1.5]}
      gl={{ alpha: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = NeutralToneMapping;
        gl.toneMappingExposure = 1.1;
        requestAnimationFrame(() => requestAnimationFrame(onReady));
      }}
      camera={{ fov: 36, near: 0.05, position: [center[0], reach, center[2]] }}
    >
      <AnimatedLighting
        clockRef={clockRef}
        northAngle={project.settings.northAngle}
        center={center}
        reach={reach}
      />
      <PlanGrid clockRef={clockRef} center={center} size={grid} />
      <ShowcaseMeshes
        plan={plan}
        settings={project.settings}
        bounds={bounds}
        clockRef={clockRef}
      />
      <ShowcaseCamera
        clockRef={clockRef}
        playing={playing}
        center={center}
        reach={reach}
        onTick={onTick}
      />
      <SceneRenderer revision={playing} occlusion />
    </Canvas>
  );
}
