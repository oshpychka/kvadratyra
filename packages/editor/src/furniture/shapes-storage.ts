import { Group } from "three";
import { box, evenSplit, legsAt, type Builder } from "./build-kit";
import { carcass, doorRow, drawerStack, plinth } from "./fronts";

const SIDE = 18;

const nightstand: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  legsAt(group, parts.body!, width, depth, 40, 120, 14);
  carcass(group, parts.body!, width, depth, 120, height);
  drawerStack(group, parts.body!, undefined, width, depth / 2, 120, height, 2);
  return group;
};

const drawers: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  plinth(group, parts.body!, width, depth, 60);
  carcass(group, parts.body!, width, depth, 60, height);
  drawerStack(
    group,
    parts.body!,
    parts.handles,
    width,
    depth / 2,
    60,
    height,
    evenSplit(height - 60, 240),
  );
  return group;
};

const wardrobe: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  plinth(group, parts.body!, width, depth, 80);
  carcass(group, parts.body!, width, depth, 80, height);
  doorRow(
    group,
    parts.body!,
    parts.handles,
    width,
    depth / 2,
    80,
    height,
    evenSplit(width, 500),
  );
  return group;
};

const shelving: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  const body = parts.body!;
  for (const side of [-1, 1])
    box(group, body, {
      x: side * (width / 2 - SIDE / 2),
      y: height / 2,
      w: SIDE,
      h: height,
      d: depth,
    });
  box(group, body, {
    y: height / 2,
    z: -depth / 2 + 4,
    w: width,
    h: height,
    d: 8,
  });
  const shelves = evenSplit(height, 360);
  for (let index = 0; index <= shelves; index += 1)
    box(group, body, {
      y: Math.min(height - SIDE / 2, 40 + ((height - 40) / shelves) * index),
      w: width - SIDE * 2,
      h: SIDE,
      d: depth - 10,
    });
  return group;
};

const wallShelf: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  box(group, parts.body!, { y: height / 2, w: width, h: height, d: depth });
  return group;
};

const tvStand: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  legsAt(group, parts.legs!, width, depth, 50, 140, 12);
  carcass(group, parts.body!, width, depth, 140, height);
  doorRow(
    group,
    parts.body!,
    undefined,
    width,
    depth / 2,
    140,
    height,
    evenSplit(width, 600),
  );
  return group;
};

export const storageShapes = {
  nightstand,
  drawers,
  wardrobe,
  shelving,
  wallShelf,
  tvStand,
};
