import {
  BufferGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Path,
  Shape,
  Vector2,
  Vector3,
} from "three";
import { MM } from "./units";
import type { EndCut, Outline, WallPart } from "./wall-bodies";

export const WALL_SLOTS = { core: 0, cap: 1, left: 2, right: 3 } as const;

const FACING = 0.5;
const SLOT_COUNT = 4;

const toVectors = (outline: Outline) =>
  outline.map((point) => new Vector2(point.x * MM, point.y * MM));

const slotOf = (normal: Vector3, top: number, height: number) => {
  if (normal.z > FACING) return WALL_SLOTS.left;
  if (normal.z < -FACING) return WALL_SLOTS.right;
  if (normal.y > FACING && top >= height - 1e-4) return WALL_SLOTS.cap;
  return WALL_SLOTS.core;
};

const slant = (point: Vector3, cuts: EndCut[]) => {
  const cut = cuts.find(({ at }) => Math.abs(point.x - at * MM) < 1e-5);
  if (cut) point.x = (point.z > 0 ? cut.left : cut.right) * MM;
};

export const wallGeometry = (
  part: WallPart,
  thickness: number,
  height: number,
  along: number,
  openEnds: number[],
  cuts: EndCut[],
) => {
  const hidden = openEnds.map((x) => x * MM);
  const shape = new Shape(toVectors(part.outline));
  shape.holes = part.holes.map((hole) => new Path(toVectors(hole)));
  const depth = thickness * MM;
  const extruded = new ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  extruded.translate(0, 0, -depth / 2);
  const source = extruded.getAttribute("position");
  const buckets: number[][][] = Array.from({ length: SLOT_COUNT }, () => []);
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  const normal = new Vector3();
  for (let index = 0; index < source.count; index += 3) {
    a.fromBufferAttribute(source, index);
    b.fromBufferAttribute(source, index + 1);
    c.fromBufferAttribute(source, index + 2);
    for (const point of [a, b, c]) slant(point, cuts);
    normal.subVectors(c, b).cross(new Vector3().subVectors(a, b)).normalize();
    if (
      Math.abs(normal.x) > FACING &&
      hidden.some((x) =>
        [a, b, c].every((point) => Math.abs(point.x - x) < 1e-5),
      )
    )
      continue;
    const slot = slotOf(normal, Math.min(a.y, b.y, c.y), height * MM);
    buckets[slot]!.push([
      ...a.toArray(),
      ...b.toArray(),
      ...c.toArray(),
      ...normal.toArray(),
    ]);
  }
  extruded.dispose();

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const geometry = new BufferGeometry();
  let start = 0;
  buckets.forEach((triangles, slot) => {
    for (const triangle of triangles) {
      const [nx, ny, nz] = triangle.slice(9, 12) as [number, number, number];
      for (let corner = 0; corner < 3; corner += 1) {
        const [x, y, z] = triangle.slice(corner * 3, corner * 3 + 3) as [
          number,
          number,
          number,
        ];
        positions.push(x, y, z);
        normals.push(nx, ny, nz);
        if (slot === WALL_SLOTS.left) uvs.push(along * MM + x, y);
        else if (slot === WALL_SLOTS.right) uvs.push(-(along * MM + x), y);
        else if (Math.abs(ny) > FACING) uvs.push(along * MM + x, z);
        else uvs.push(z + x, y);
      }
    }
    geometry.addGroup(start, triangles.length * 3, slot);
    start += triangles.length * 3;
  });
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  return geometry;
};
