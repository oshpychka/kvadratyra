import { Group } from "three";
import { box, disc, evenSplit, rod, soft, type Builder } from "./build-kit";
import { fixedMaterial } from "./part-material";

const black = () => fixedMaterial("applianceGlass", "#111214", 0.08);
const handleMetal = () => fixedMaterial("applianceHandle", "#cfcfcf", 0.2, 1);

const fridge: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  const split = height * 0.62;
  soft(
    group,
    parts.body!,
    { y: height / 2, z: -10, w: width, h: height, d: depth - 20 },
    12,
  );
  for (const [bottom, top] of [
    [20, split - 4],
    [split + 4, height - 10],
  ] as const) {
    soft(
      group,
      parts.body!,
      {
        y: (bottom + top) / 2,
        z: depth / 2 - 15,
        w: width - 6,
        h: top - bottom,
        d: 30,
      },
      10,
    );
    box(group, handleMetal(), {
      x: width / 2 - 50,
      y: bottom < split ? split - 220 : split + 220,
      z: depth / 2 + 12,
      w: 16,
      h: 320,
      d: 24,
    });
  }
  return group;
};

const stove: Builder = ({ width, depth, height }, parts, variant) => {
  const group = new Group();
  box(group, parts.body!, {
    y: (height - 20) / 2,
    w: width,
    h: height - 20,
    d: depth,
  });
  box(group, black(), { y: height - 10, w: width, h: 20, d: depth });
  box(group, black(), {
    y: (100 + height - 180) / 2,
    z: depth / 2 + 2,
    w: width - 60,
    h: height - 280,
    d: 6,
  });
  box(group, handleMetal(), {
    y: height - 150,
    z: depth / 2 + 25,
    w: width - 120,
    h: 16,
    d: 20,
  });
  const burner =
    variant === "stove.gas"
      ? fixedMaterial("burner", "#2b2b2b", 0.6, 0.6)
      : fixedMaterial("hob", "#2a2c2f", 0.15);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      rod(
        group,
        burner,
        { x: (sx * width) / 4.5, y: height + 4, z: (sz * depth) / 4.5 },
        sz > 0 ? 70 : 95,
        variant === "stove.gas" ? 24 : 2,
        32,
      );
  return group;
};

const dishwasher: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  box(group, parts.body!, { y: height / 2, w: width, h: height, d: depth });
  box(group, black(), {
    y: height - 50,
    z: depth / 2 + 2,
    w: width - 10,
    h: 80,
    d: 4,
  });
  box(group, handleMetal(), {
    y: height - 130,
    z: depth / 2 + 15,
    w: width - 160,
    h: 14,
    d: 18,
  });
  return group;
};

const washer: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  soft(
    group,
    parts.body!,
    { y: height / 2, w: width, h: height, d: depth },
    15,
  );
  disc(
    group,
    fixedMaterial("washerRing", "#d8d8d8", 0.25, 0.8),
    { y: height * 0.45, z: depth / 2 + 8 },
    Math.min(width, height) * 0.3,
    16,
  );
  disc(
    group,
    black(),
    { y: height * 0.45, z: depth / 2 + 12 },
    Math.min(width, height) * 0.23,
    12,
  );
  box(group, black(), {
    y: height - 60,
    z: depth / 2 + 2,
    w: width - 40,
    h: 70,
    d: 4,
  });
  return group;
};

const tv: Builder = ({ width, depth, height }) => {
  const group = new Group();
  const panel = Math.min(depth, 40);
  const standing = depth > 60;
  const lift = standing ? 70 : 0;
  box(group, fixedMaterial("tvFrame", "#1b1b1c", 0.4, 0.3), {
    y: lift + (height - lift) / 2,
    w: width,
    h: height - lift,
    d: panel,
  });
  box(group, black(), {
    y: lift + (height - lift) / 2,
    z: panel / 2 + 1,
    w: width - 16,
    h: height - lift - 16,
    d: 2,
  });
  if (standing)
    box(group, fixedMaterial("tvFrame", "#1b1b1c", 0.4, 0.3), {
      y: 6,
      w: width * 0.35,
      h: 12,
      d: depth,
    });
  return group;
};

const radiator: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  const sections = evenSplit(width, 80);
  const step = width / sections;
  for (let index = 0; index < sections; index += 1)
    soft(
      group,
      parts.body!,
      {
        x: -width / 2 + step * (index + 0.5),
        y: height / 2,
        w: step - 14,
        h: height,
        d: depth,
      },
      20,
    );
  return group;
};

export const applianceShapes = {
  fridge,
  stove,
  dishwasher,
  washer,
  tv,
  radiator,
};
