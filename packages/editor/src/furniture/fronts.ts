import type { Group, Material } from "three";
import { box } from "./build-kit";

const GAP = 3;
const THICK = 18;

export const carcass = (
  group: Group,
  material: Material,
  width: number,
  depth: number,
  bottom: number,
  top: number,
) =>
  box(group, material, {
    y: (bottom + top) / 2,
    z: -9,
    w: width,
    h: top - bottom,
    d: depth - 18,
  });

export const plinth = (
  group: Group,
  material: Material,
  width: number,
  depth: number,
  height: number,
) =>
  box(group, material, {
    y: height / 2,
    z: -30,
    w: width - 20,
    h: height,
    d: depth - 60,
  });

export const doorRow = (
  group: Group,
  material: Material,
  handle: Material | undefined,
  width: number,
  front: number,
  bottom: number,
  top: number,
  count: number,
) => {
  const door = width / count;
  for (let index = 0; index < count; index += 1) {
    const x = -width / 2 + door * (index + 0.5);
    box(group, material, {
      x,
      y: (bottom + top) / 2,
      z: front - THICK / 2,
      w: door - GAP,
      h: top - bottom - GAP,
      d: THICK,
    });
    if (!handle) continue;
    const side = count === 1 || index % 2 === 1 ? -1 : 1;
    const length = Math.min(300, (top - bottom) * 0.5);
    const handleY = top - bottom > 1200 ? bottom + 1050 : top - 40 - length / 2;
    box(group, handle, {
      x: x + side * (door / 2 - 40),
      y: Math.min(handleY, top - length / 2 - 40),
      z: front + 10,
      w: 12,
      h: length,
      d: 20,
    });
  }
};

export const drawerStack = (
  group: Group,
  material: Material,
  handle: Material | undefined,
  width: number,
  front: number,
  bottom: number,
  top: number,
  count: number,
) => {
  const drawer = (top - bottom) / count;
  for (let index = 0; index < count; index += 1) {
    const y = bottom + drawer * (index + 0.5);
    box(group, material, {
      y,
      z: front - THICK / 2,
      w: width - GAP,
      h: drawer - GAP,
      d: THICK,
    });
    if (handle)
      box(group, handle, {
        y: y + drawer / 2 - 45,
        z: front + 10,
        w: Math.min(320, width * 0.5),
        h: 12,
        d: 20,
      });
  }
};
