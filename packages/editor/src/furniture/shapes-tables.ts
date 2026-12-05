import { Group } from "three";
import { box, legsAt, rod, soft, type Builder } from "./build-kit";

const TOP = 30;

const table: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  soft(
    group,
    parts.top!,
    { y: height - TOP / 2, w: width, h: TOP, d: depth },
    4,
  );
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      box(group, parts.legs!, {
        x: sx * (width / 2 - 70),
        y: (height - TOP) / 2,
        z: sz * (depth / 2 - 70),
        w: 50,
        h: height - TOP,
        d: 50,
      });
  return group;
};

const desk: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  soft(group, parts.top!, { y: height - 12, w: width, h: 24, d: depth }, 3);
  for (const side of [-1, 1]) {
    box(group, parts.legs!, {
      x: side * (width / 2 - 50),
      y: 15,
      w: 50,
      h: 30,
      d: depth - 40,
    });
    box(group, parts.legs!, {
      x: side * (width / 2 - 50),
      y: (height - 24) / 2,
      w: 40,
      h: height - 24,
      d: 40,
    });
  }
  box(group, parts.legs!, {
    y: height - 80,
    z: -depth / 2 + 60,
    w: width - 140,
    h: 60,
    d: 20,
  });
  return group;
};

const chair: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  const seat = 460;
  legsAt(group, parts.legs!, width, depth, 30, seat - 20, 14);
  for (const side of [-1, 1])
    rod(
      group,
      parts.legs!,
      {
        x: side * (width / 2 - 30),
        y: (seat + height - 120) / 2,
        z: -depth / 2 + 30,
      },
      13,
      height - 120 - seat,
    );
  soft(group, parts.seat!, { y: seat - 5, w: width, h: 50, d: depth - 10 }, 18);
  soft(
    group,
    parts.seat!,
    { y: height - 140, z: -depth / 2 + 25, w: width, h: 280, d: 34 },
    15,
  );
  return group;
};

export const tableShapes = { table, desk, chair };
