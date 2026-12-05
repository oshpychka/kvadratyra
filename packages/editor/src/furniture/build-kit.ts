import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  type BufferGeometry,
  type Material,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { MM } from "../scene/units";

export type Parts = Record<string, Material>;

export type Box = {
  x?: number;
  y?: number;
  z?: number;
  w: number;
  h: number;
  d: number;
};

const place = (geometry: BufferGeometry, material: Material, at: Box) => {
  const mesh = new Mesh(geometry, material);
  mesh.position.set((at.x ?? 0) * MM, (at.y ?? 0) * MM, (at.z ?? 0) * MM);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
};

export const box = (group: Group, material: Material, at: Box) =>
  group.add(
    place(new BoxGeometry(at.w * MM, at.h * MM, at.d * MM), material, at),
  );

export const soft = (
  group: Group,
  material: Material,
  at: Box,
  radius: number,
) => {
  const limit = Math.min(at.w, at.h, at.d) / 2 - 1;
  return group.add(
    place(
      new RoundedBoxGeometry(
        at.w * MM,
        at.h * MM,
        at.d * MM,
        3,
        Math.max(1, Math.min(radius, limit)) * MM,
      ),
      material,
      at,
    ),
  );
};

export const rod = (
  group: Group,
  material: Material,
  at: { x?: number; y?: number; z?: number },
  radius: number,
  length: number,
  segments = 16,
) =>
  group.add(
    place(
      new CylinderGeometry(radius * MM, radius * MM, length * MM, segments),
      material,
      { ...at, w: 0, h: 0, d: 0 },
    ),
  );

export const disc = (
  group: Group,
  material: Material,
  at: { x?: number; y?: number; z?: number },
  radius: number,
  depth: number,
) => {
  const mesh = place(
    new CylinderGeometry(radius * MM, radius * MM, depth * MM, 32),
    material,
    { ...at, w: 0, h: 0, d: 0 },
  );
  mesh.rotation.x = Math.PI / 2;
  return group.add(mesh);
};

export const legsAt = (
  group: Group,
  material: Material,
  width: number,
  depth: number,
  inset: number,
  height: number,
  radius = 18,
) => {
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      rod(
        group,
        material,
        {
          x: sx * (width / 2 - inset),
          y: height / 2,
          z: sz * (depth / 2 - inset),
        },
        radius,
        height,
      );
};

export type Builder = (
  size: { width: number; depth: number; height: number },
  parts: Parts,
  variant: string,
) => Group;

export const evenSplit = (total: number, preferred: number) =>
  Math.max(1, Math.round(total / preferred));
