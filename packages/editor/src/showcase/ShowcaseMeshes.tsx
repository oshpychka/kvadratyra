import { openingFrame, type Plan, type Settings } from "@kvadratura/model";
import { useMemo, type RefObject } from "react";
import { litLightIds } from "../lighting/light-sources";
import type { planBounds } from "../scene/ApartmentMeshes";
import { ItemMesh } from "../scene/ItemMesh";
import { LightMesh } from "../scene/LightMesh";
import { OpeningMesh } from "../scene/OpeningMesh";
import { RoomSurfaces } from "../scene/RoomSurfaces";
import { MM } from "../scene/units";
import { WallMesh } from "../scene/WallMesh";
import { wallBodies } from "../scene/wall-bodies";
import { Reveal } from "./Reveal";
import { stageOf } from "./timeline";

type ShowcaseMeshesProps = {
  plan: Plan;
  settings: Settings;
  bounds: ReturnType<typeof planBounds>;
  clockRef: RefObject<number>;
};

const ITEM_TIME = 0.9;

const stagger = (index: number, count: number, start: number, span: number) =>
  start + (count > 1 ? (index / (count - 1)) * span : 0);

export function ShowcaseMeshes({
  plan,
  settings,
  bounds,
  clockRef,
}: ShowcaseMeshesProps) {
  const walls = useMemo(() => wallBodies(plan), [plan]);
  const frames = useMemo(
    () =>
      Object.values(plan.openings).flatMap((opening) => {
        const frame = openingFrame(plan, opening);
        return frame ? [frame] : [];
      }),
    [plan],
  );
  const doors = frames.filter((frame) => frame.opening.sillHeight === 0);
  const items = Object.values(plan.items);
  const lights = Object.values(plan.lights);
  const lit = useMemo(() => litLightIds(lights), [lights]);

  const wallsStage = stageOf("walls");
  const openingsStage = stageOf("openings");
  const floorsStage = stageOf("floors");
  const furnitureStage = stageOf("furniture");
  const furnitureSpan = furnitureStage.duration - ITEM_TIME * 1.6;
  const centerZ = (bounds.minZ + bounds.maxZ) / 2;

  return (
    <group>
      <Reveal
        clockRef={clockRef}
        start={floorsStage.start}
        duration={floorsStage.duration}
        kind="unroll"
        pivot={[bounds.minX, 0, centerZ]}
      >
        <RoomSurfaces
          plan={plan}
          settings={settings}
          doors={doors}
          showCeiling={false}
        />
      </Reveal>
      <Reveal
        clockRef={clockRef}
        start={wallsStage.start}
        duration={wallsStage.duration}
        kind="rise"
      >
        {walls.map((body) => (
          <WallMesh key={body.wall.id} body={body} />
        ))}
      </Reveal>
      {frames.map((frame, index) => (
        <Reveal
          key={frame.opening.id}
          clockRef={clockRef}
          start={stagger(index, frames.length, openingsStage.start, 1.4)}
          duration={0.8}
          kind="grow"
          pivot={[
            ((frame.start.x + frame.end.x) / 2) * MM,
            (frame.opening.sillHeight + frame.opening.height / 2) * MM,
            ((frame.start.y + frame.end.y) / 2) * MM,
          ]}
        >
          <OpeningMesh frame={frame} />
        </Reveal>
      ))}
      {items.map((item, index) => (
        <Reveal
          key={item.id}
          clockRef={clockRef}
          start={stagger(
            index,
            items.length,
            furnitureStage.start,
            furnitureSpan,
          )}
          duration={ITEM_TIME}
          kind="drop"
          pivot={[
            item.position.x * MM,
            item.position.z * MM,
            item.position.y * MM,
          ]}
        >
          <ItemMesh item={item} />
        </Reveal>
      ))}
      {lights.map((light, index) => (
        <Reveal
          key={light.id}
          clockRef={clockRef}
          start={stagger(
            index,
            lights.length,
            furnitureStage.start + furnitureSpan * 0.5,
            furnitureSpan * 0.5,
          )}
          duration={ITEM_TIME}
          kind="grow"
          pivot={[
            light.position.x * MM,
            light.position.z * MM,
            light.position.y * MM,
          ]}
        >
          <LightMesh light={light} lit={lit.has(light.id)} />
        </Reveal>
      ))}
    </group>
  );
}
