import { openingFrame, type Plan, type Settings } from "@kvadratura/model";
import { useMemo } from "react";
import { OpeningMesh } from "./OpeningMesh";
import { RoomSurfaces } from "./RoomSurfaces";
import { WallMesh } from "./WallMesh";
import { wallPieces } from "./wall-pieces";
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
  const walls = useMemo(() => wallPieces(plan), [plan]);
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

  return (
    <group>
      <RoomSurfaces
        plan={plan}
        settings={settings}
        doors={doors}
        showCeiling={showCeiling}
      />
      {walls.map(({ wall, pieces }) => (
        <WallMesh key={wall.id} wall={wall} pieces={pieces} />
      ))}
      {frames.map((frame) => (
        <OpeningMesh key={frame.opening.id} frame={frame} />
      ))}
    </group>
  );
}
