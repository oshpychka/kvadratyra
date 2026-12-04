import { defaultFloorFor } from "@kvadratura/catalog";
import {
  roomShapes,
  type OpeningFrame,
  type Plan,
  type Settings,
} from "@kvadratura/model";
import { Baseboards } from "./Baseboards";
import { finishMaterial } from "./finish-material";
import { RoomCeiling } from "./RoomCeiling";
import { shapeOf } from "./shape-of";

type RoomSurfacesProps = {
  plan: Plan;
  settings: Settings;
  doors: OpeningFrame[];
  showCeiling: boolean;
};

export function RoomSurfaces({
  plan,
  settings,
  doors,
  showCeiling,
}: RoomSurfacesProps) {
  return (
    <group>
      {roomShapes(plan).map(({ room, floor }) => (
        <group key={room.id}>
          <mesh
            rotation-x={-Math.PI / 2}
            material={finishMaterial(
              room.floorFinish,
              defaultFloorFor(room.type),
            )}
            receiveShadow
          >
            <shapeGeometry args={[shapeOf(floor, null, -1)]} />
          </mesh>
          {showCeiling && (
            <RoomCeiling
              room={room}
              floor={floor}
              height={room.ceilingHeight ?? settings.ceilingHeight}
            />
          )}
          {room.baseboard && (
            <Baseboards
              floor={floor}
              doors={doors}
              baseboard={room.baseboard}
            />
          )}
        </group>
      ))}
    </group>
  );
}
