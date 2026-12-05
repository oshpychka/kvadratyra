import { Group } from "three";
import { box, legsAt, soft, type Builder } from "./build-kit";

const bed: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  const head = 80;
  legsAt(group, parts.frame!, width, depth, 60, 60, 20);
  soft(
    group,
    parts.frame!,
    { y: 210, z: head / 2, w: width, h: 300, d: depth - head },
    25,
  );
  soft(
    group,
    parts.frame!,
    {
      y: (60 + height) / 2,
      z: -depth / 2 + head / 2,
      w: width,
      h: height - 60,
      d: head,
    },
    35,
  );
  const mattressDepth = depth - head - 60;
  soft(
    group,
    parts.bedding!,
    { y: 470, z: head / 2, w: width - 60, h: 220, d: mattressDepth },
    50,
  );
  soft(
    group,
    parts.bedding!,
    {
      y: 600,
      z: head / 2 + mattressDepth * 0.15,
      w: width - 20,
      h: 60,
      d: mattressDepth * 0.72,
    },
    28,
  );
  const pillows = width < 1300 ? 1 : 2;
  const pillow = (width - 160) / pillows;
  for (let index = 0; index < pillows; index += 1) {
    soft(
      group,
      parts.bedding!,
      {
        x: -width / 2 + 80 + pillow * (index + 0.5),
        y: 640,
        z: -depth / 2 + head + 260,
        w: pillow - 50,
        h: 130,
        d: 420,
      },
      60,
    );
  }
  return group;
};

const rug: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  box(group, parts.fabric!, { y: height / 2, w: width, h: height, d: depth });
  return group;
};

export const bedShapes = { bed, rug };
