import type { Vec } from "@kvadratura/geometry";
import { Path, Shape, Vector2 } from "three";
import { MM } from "./units";

const toVectors = (points: Vec[], flip: number) =>
  points.map((point) => new Vector2(point.x * MM, flip * point.y * MM));

export const shapeOf = (outer: Vec[], hole: Vec[] | null, flip: number) => {
  const shape = new Shape(toVectors(outer, flip));
  if (hole) shape.holes.push(new Path(toVectors(hole, flip)));
  return shape;
};
