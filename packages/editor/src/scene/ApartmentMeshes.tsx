import { openingFrame, type Plan, type Settings } from "@kvadratura/model";
import { useMemo } from "react";
import { litLightIds } from "../lighting/light-sources";
import { ItemMesh } from "./ItemMesh";
import { LightMesh } from "./LightMesh";
import { OpeningMesh } from "./OpeningMesh";
import { RoomSurfaces } from "./RoomSurfaces";
import { WallMesh } from "./WallMesh";
import { wallBodies } from "./wall-bodies";
import { MM } from "./units";

export const planBounds = (plan: Plan) => {
  const nodes = Object.values(plan.nodes);
  if (nodes.length === 0) return { minX: 0, maxX: 0, minZ: 0, maxZ: 0 };
  const xs = nodes.map((node) => node.x * MM);
  const zs = nodes.map((node) => node.y * MM);
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minZ: Math.min(...zs),
    maxZ: Math.max(...zs),
  };
};

type ApartmentMeshesProps = {
  plan: Plan;
  settings: Settings;
  showCeiling: boolean;
};

export function ApartmentMeshes({
  plan,
  settings,
  showCeiling,
}: ApartmentMeshesProps) {
  const walls = useMemo(() => wallBodies(plan), [plan]);
  const frames = useMemo(
    () =>
      Object.values(plan.openings).flatMap((opening) => {
        const frame = openingFrame(plan, opening);
        return frame ? [frame] : [];
      }),
    [plan],
  );

  const doors = useMemo(
    () => frames.filter((frame) => frame.opening.sillHeight === 0),
    [frames],
  );

  const lights = useMemo(() => Object.values(plan.lights), [plan.lights]);
  const lit = useMemo(() => litLightIds(lights), [lights]);

  return (
    <group>
      <RoomSurfaces
        plan={plan}
        settings={settings}
        doors={doors}
        showCeiling={showCeiling}
      />
      {walls.map((body) => (
        <WallMesh key={body.wall.id} body={body} />
      ))}
      {frames.map((frame) => (
        <OpeningMesh key={frame.opening.id} frame={frame} />
      ))}
      {Object.values(plan.items).map((item) => (
        <ItemMesh key={item.id} item={item} />
      ))}
      {lights.map((light) => (
        <LightMesh key={light.id} light={light} lit={lit.has(light.id)} />
      ))}
    </group>
  );
}
