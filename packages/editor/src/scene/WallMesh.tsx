import type { Wall } from "@kvadratura/model";
import { useEffect, useMemo } from "react";
import { finishMaterial } from "./finish-material";
import { pieceGeometry } from "./piece-geometry";
import type { Piece } from "./wall-pieces";

export function WallMesh({ wall, pieces }: { wall: Wall; pieces: Piece[] }) {
  const geometries = useMemo(() => pieces.map(pieceGeometry), [pieces]);
  useEffect(
    () => () => geometries.forEach((geometry) => geometry.dispose()),
    [geometries],
  );
  const core = finishMaterial(null, "paint");
  const materials = [
    core,
    core,
    core,
    core,
    finishMaterial(wall.finishLeft, "paint"),
    finishMaterial(wall.finishRight, "paint"),
  ];
  return (
    <group>
      {pieces.map((piece, index) => (
        <mesh
          key={index}
          geometry={geometries[index]}
          material={materials}
          position={piece.center}
          rotation-y={piece.angle}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
}
