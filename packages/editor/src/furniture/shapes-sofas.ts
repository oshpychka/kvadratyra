import { Group } from "three";
import { evenSplit, legsAt, soft, type Builder, type Parts } from "./build-kit";

const LEG = 80;
const BASE_TOP = 280;
const SEAT_TOP = 440;
const BACK = 170;

const sofaBody = (
  group: Group,
  parts: Parts,
  width: number,
  depth: number,
  height: number,
  arms: { left: boolean; right: boolean },
  x = 0,
  z = 0,
) => {
  const arm = width > 1200 ? 170 : 110;
  const left = arms.left ? arm : 0;
  const right = arms.right ? arm : 0;
  const inner = width - left - right;
  const innerX = x + (left - right) / 2;
  soft(
    group,
    parts.upholstery!,
    {
      x: innerX,
      y: (LEG + BASE_TOP) / 2,
      z,
      w: inner,
      h: BASE_TOP - LEG,
      d: depth,
    },
    30,
  );
  soft(
    group,
    parts.upholstery!,
    {
      x: innerX,
      y: (BASE_TOP + height) / 2,
      z: z - depth / 2 + BACK / 2,
      w: inner,
      h: height - BASE_TOP,
      d: BACK,
    },
    50,
  );
  for (const [side, on] of [
    [-1, arms.left],
    [1, arms.right],
  ] as const) {
    if (!on) continue;
    soft(
      group,
      parts.upholstery!,
      {
        x: x + side * (width / 2 - arm / 2),
        y: (LEG + 620) / 2,
        z,
        w: arm,
        h: 620 - LEG,
        d: depth,
      },
      60,
    );
  }
  const count = evenSplit(inner, 800);
  const cushion = inner / count;
  for (let index = 0; index < count; index += 1) {
    const cx = innerX - inner / 2 + cushion * (index + 0.5);
    soft(
      group,
      parts.upholstery!,
      {
        x: cx,
        y: (BASE_TOP + SEAT_TOP) / 2,
        z: z + BACK / 2,
        w: cushion - 12,
        h: SEAT_TOP - BASE_TOP,
        d: depth - BACK - 10,
      },
      45,
    );
    soft(
      group,
      parts.upholstery!,
      {
        x: cx,
        y: (SEAT_TOP + height - 30) / 2,
        z: z - depth / 2 + BACK + 80,
        w: cushion - 30,
        h: height - SEAT_TOP - 30,
        d: 170,
      },
      70,
    );
  }
};

const sofa: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  legsAt(group, parts.legs!, width, depth, 90, LEG, 16);
  sofaBody(group, parts, width, depth, height, { left: true, right: true });
  return group;
};

const cornerSofa: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  const seat = 950;
  const chaise = 1000;
  legsAt(group, parts.legs!, width, depth, 90, LEG, 16);
  sofaBody(
    group,
    parts,
    width - chaise,
    seat,
    height,
    { left: true, right: false },
    -chaise / 2,
    -depth / 2 + seat / 2,
  );
  const chaiseX = width / 2 - chaise / 2;
  soft(
    group,
    parts.upholstery!,
    {
      x: chaiseX,
      y: (LEG + BASE_TOP) / 2,
      z: 0,
      w: chaise,
      h: BASE_TOP - LEG,
      d: depth,
    },
    30,
  );
  soft(
    group,
    parts.upholstery!,
    {
      x: chaiseX,
      y: (BASE_TOP + height) / 2,
      z: -depth / 2 + BACK / 2,
      w: chaise,
      h: height - BASE_TOP,
      d: BACK,
    },
    50,
  );
  soft(
    group,
    parts.upholstery!,
    {
      x: chaiseX - 20,
      y: (BASE_TOP + SEAT_TOP) / 2,
      z: BACK / 2,
      w: chaise - 50,
      h: SEAT_TOP - BASE_TOP,
      d: depth - BACK - 10,
    },
    45,
  );
  soft(
    group,
    parts.upholstery!,
    {
      x: chaiseX,
      y: (SEAT_TOP + height - 30) / 2,
      z: -depth / 2 + BACK + 80,
      w: chaise - 60,
      h: height - SEAT_TOP - 30,
      d: 170,
    },
    70,
  );
  soft(
    group,
    parts.upholstery!,
    {
      x: width / 2 - 50,
      y: (LEG + 560) / 2,
      z: 120,
      w: 100,
      h: 560 - LEG,
      d: depth - 240,
    },
    40,
  );
  return group;
};

export const sofaShapes = { sofa, cornerSofa };
