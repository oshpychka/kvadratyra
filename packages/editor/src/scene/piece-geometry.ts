import { BoxGeometry } from "three";
import type { Piece } from "./wall-pieces";

const FACE_VERTICES = 4;
const LEFT_FACE = 4;
const RIGHT_FACE = 5;

export const pieceGeometry = (piece: Piece) => {
  const geometry = new BoxGeometry(...piece.size);
  const position = geometry.getAttribute("position");
  const uv = geometry.getAttribute("uv");
  const bottom = piece.center[1];
  for (const face of [LEFT_FACE, RIGHT_FACE]) {
    const mirror = face === LEFT_FACE ? 1 : -1;
    for (let corner = 0; corner < FACE_VERTICES; corner += 1) {
      const index = face * FACE_VERTICES + corner;
      uv.setXY(
        index,
        mirror * (piece.along + position.getX(index)),
        bottom + position.getY(index),
      );
    }
  }
  uv.needsUpdate = true;
  return geometry;
};
