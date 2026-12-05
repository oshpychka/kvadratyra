import { useEffect, useMemo } from "react";
import { finishMaterial } from "./finish-material";
import { wallCapMaterial } from "./scene-materials";
import { MM } from "./units";
import type { WallBody } from "./wall-bodies";
import { wallGeometry } from "./wall-geometry";

export function WallMesh({ body }: { body: WallBody }) {
  const { wall, origin, direction, along, parts, openEnds, cuts } = body;
  const geometries = useMemo(
    () =>
      parts.map((part) =>
        wallGeometry(part, wall.thickness, wall.height, along, openEnds, cuts),
      ),
    [parts, wall.thickness, wall.height, along, openEnds, cuts],
  );
  useEffect(
    () => () => geometries.forEach((geometry) => geometry.dispose()),
    [geometries],
  );
  const materials = [
    finishMaterial(null, "paint"),
    wallCapMaterial,
    finishMaterial(wall.finishLeft, "paint"),
    finishMaterial(wall.finishRight, "paint"),
  ];
  return (
    <group
      position={[origin.x * MM, 0, origin.y * MM]}
      rotation-y={-Math.atan2(direction.y, direction.x)}
    >
      {geometries.map((geometry, index) => (
        <mesh
          key={index}
          geometry={geometry}
          material={materials}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
}
