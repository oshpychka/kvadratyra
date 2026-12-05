import type { Vec } from "@kvadratura/geometry";
import type { Room } from "@kvadratura/model";
import { useMemo } from "react";
import { BufferGeometry, DoubleSide, Float32BufferAttribute } from "three";
import { ceilingLayout, type CeilingSide } from "./ceiling-layout";
import { finishMaterial } from "./finish-material";
import { shapeOf } from "./shape-of";
import { MM } from "./units";

const sideGeometry = (side: CeilingSide) => {
  const positions: number[] = [];
  side.points.forEach((point, index) => {
    const next = side.points[(index + 1) % side.points.length]!;
    const [x1, z1, x2, z2] = [point.x, point.y, next.x, next.y].map(
      (value) => value * MM,
    ) as [number, number, number, number];
    const bottom = side.bottom * MM;
    const top = side.top * MM;
    positions.push(x1, bottom, z1, x2, bottom, z2, x2, top, z2);
    positions.push(x1, bottom, z1, x2, top, z2, x1, top, z1);
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
};

const coveGeometry = (points: Vec[], height: number) =>
  sideGeometry({ points, bottom: height, top: height + 12 });

type RoomCeilingProps = { room: Room; floor: Vec[]; height: number };

export function RoomCeiling({ room, floor, height }: RoomCeilingProps) {
  const layout = useMemo(
    () => ceilingLayout(floor, height, room.ceiling),
    [floor, height, room.ceiling],
  );
  const sides = useMemo(() => layout.sides.map(sideGeometry), [layout]);
  const cove = useMemo(
    () => layout.cove && coveGeometry(layout.cove.points, layout.cove.height),
    [layout],
  );
  const material = finishMaterial(room.ceilingFinish, "stretchCeilingMatte");
  const glow = room.ceiling.ledTemperature < 4000 ? "#ffd9a8" : "#eef4ff";

  return (
    <group>
      {layout.levels.map((level, index) => (
        <mesh
          key={index}
          rotation-x={Math.PI / 2}
          position-y={level.height * MM}
          material={material}
          castShadow
        >
          <shapeGeometry args={[shapeOf(level.outer, level.hole, 1)]} />
        </mesh>
      ))}
      {sides.map((geometry, index) => (
        <mesh key={index} geometry={geometry} material={material} castShadow />
      ))}
      {cove && (
        <mesh geometry={cove}>
          <meshBasicMaterial
            color={glow}
            side={DoubleSide}
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  );
}
