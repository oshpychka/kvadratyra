import { Group } from "three";
import { box, rod, soft, type Builder, type Parts } from "./build-kit";
import { carcass, doorRow, drawerStack, plinth } from "./fronts";
import { fixedMaterial } from "./part-material";

const PLINTH = 100;
const WORKTOP = 38;

const plinthMaterial = () => fixedMaterial("plinth", "#3a3836", 0.7);

const base = (
  group: Group,
  parts: Parts,
  width: number,
  depth: number,
  height: number,
) => {
  plinth(group, plinthMaterial(), width, depth, PLINTH);
  carcass(group, parts.fronts!, width, depth - 20, PLINTH, height - WORKTOP);
  box(group, parts.worktop!, {
    y: height - WORKTOP / 2,
    z: 10,
    w: width,
    h: WORKTOP,
    d: depth + 20,
  });
};

const kitchenBase: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  base(group, parts, width, depth, height);
  doorRow(
    group,
    parts.fronts!,
    parts.handles,
    width,
    depth / 2 - 10,
    PLINTH,
    height - WORKTOP,
    width > 600 ? 2 : 1,
  );
  return group;
};

const kitchenDrawers: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  base(group, parts, width, depth, height);
  drawerStack(
    group,
    parts.fronts!,
    parts.handles,
    width,
    depth / 2 - 10,
    PLINTH,
    height - WORKTOP,
    3,
  );
  return group;
};

const kitchenSink: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  base(group, parts, width, depth, height);
  doorRow(
    group,
    parts.fronts!,
    undefined,
    width,
    depth / 2 - 10,
    PLINTH,
    height - WORKTOP,
    width > 600 ? 2 : 1,
  );
  const bowl = { w: Math.min(width - 160, 600), d: depth - 200 };
  soft(
    group,
    parts.sink!,
    { y: height + 1, z: 20, w: bowl.w, h: 6, d: bowl.d },
    20,
  );
  soft(
    group,
    fixedMaterial("sinkInside", "#7d7f80", 0.4, 0.8),
    { y: height + 3, z: 20, w: bowl.w - 40, h: 4, d: bowl.d - 40 },
    30,
  );
  const chrome = fixedMaterial("faucet", "#dcdcdc", 0.12, 1);
  rod(group, chrome, { y: height + 150, z: -depth / 2 + 70 }, 15, 300);
  box(group, chrome, {
    y: height + 290,
    z: -depth / 2 + 150,
    w: 24,
    h: 24,
    d: 160,
  });
  return group;
};

const kitchenWall: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  carcass(group, parts.fronts!, width, depth, 0, height);
  doorRow(
    group,
    parts.fronts!,
    parts.handles,
    width,
    depth / 2,
    0,
    height,
    width > 600 ? 2 : 1,
  );
  return group;
};

export const kitchenShapes = {
  kitchenBase,
  kitchenDrawers,
  kitchenSink,
  kitchenWall,
};
