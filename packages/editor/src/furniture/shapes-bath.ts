import { Group } from "three";
import { box, rod, soft, type Builder } from "./build-kit";
import { drawerStack } from "./fronts";
import { fixedMaterial } from "./part-material";

const chrome = () => fixedMaterial("faucet", "#dcdcdc", 0.12, 1);

const toilet: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  const body = parts.body!;
  const tank = 170;
  soft(
    group,
    body,
    {
      y: (360 + height) / 2,
      z: -depth / 2 + tank / 2,
      w: width,
      h: height - 360,
      d: tank,
    },
    25,
  );
  soft(
    group,
    body,
    { y: 120, z: -depth / 2 + tank + 60, w: width * 0.55, h: 240, d: 260 },
    60,
  );
  soft(
    group,
    body,
    { y: 300, z: tank / 2 - 20, w: width, h: 140, d: depth - tank + 20 },
    120,
  );
  soft(
    group,
    body,
    { y: 385, z: tank / 2 - 20, w: width - 10, h: 26, d: depth - tank + 10 },
    120,
  );
  return group;
};

const vanity: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  const basin = 130;
  box(group, parts.body!, {
    y: (250 + height - basin) / 2,
    z: -10,
    w: width,
    h: height - basin - 250,
    d: depth - 20,
  });
  drawerStack(
    group,
    parts.body!,
    undefined,
    width,
    depth / 2,
    250,
    height - basin,
    2,
  );
  soft(
    group,
    parts.basin!,
    { y: height - basin / 2, w: width, h: basin, d: depth },
    30,
  );
  soft(
    group,
    fixedMaterial("basinInside", "#e9e9e6", 0.15),
    { y: height + 1, z: 30, w: width - 120, h: 4, d: depth - 150 },
    60,
  );
  rod(group, chrome(), { y: height + 90, z: -depth / 2 + 50 }, 14, 180);
  box(group, chrome(), {
    y: height + 170,
    z: -depth / 2 + 110,
    w: 22,
    h: 22,
    d: 130,
  });
  return group;
};

const bathtub: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  const body = parts.body!;
  const wall = 70;
  box(group, body, { y: 90, w: width, h: 180, d: depth });
  for (const side of [-1, 1]) {
    soft(
      group,
      body,
      {
        x: side * (width / 2 - wall / 2),
        y: height / 2,
        w: wall,
        h: height,
        d: depth,
      },
      20,
    );
    soft(
      group,
      body,
      {
        z: side * (depth / 2 - wall / 2),
        y: height / 2,
        w: width,
        h: height,
        d: wall,
      },
      20,
    );
  }
  rod(group, chrome(), { x: -width / 2 + 35, y: height + 80, z: 0 }, 14, 160);
  return group;
};

const shower: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  const tray = 120;
  box(group, fixedMaterial("showerTray", "#f4f4f1", 0.15), {
    y: tray / 2,
    w: width,
    h: tray,
    d: depth,
  });
  const glass = fixedMaterial("showerGlass", "#dbe6e4", 0.05);
  glass.transparent = true;
  glass.opacity = 0.2;
  glass.depthWrite = false;
  const panel = height - tray;
  box(group, glass, {
    y: tray + panel / 2,
    z: depth / 2 - 5,
    w: width,
    h: panel,
    d: 8,
  });
  box(group, glass, {
    x: width / 2 - 5,
    y: tray + panel / 2,
    w: 8,
    h: panel,
    d: depth,
  });
  box(group, parts.frame!, {
    y: height - 10,
    z: depth / 2 - 5,
    w: width,
    h: 20,
    d: 20,
  });
  box(group, parts.frame!, {
    x: width / 2 - 5,
    y: height - 10,
    w: 20,
    h: 20,
    d: depth,
  });
  rod(
    group,
    parts.frame!,
    { x: -width / 2 + 60, y: tray + panel / 2, z: -depth / 2 + 40 },
    12,
    panel - 100,
  );
  rod(
    group,
    chrome(),
    { x: -width / 2 + 60, y: height - 60, z: -depth / 2 + 140 },
    100,
    10,
    32,
  );
  return group;
};

const mirror: Builder = ({ width, depth, height }, parts) => {
  const group = new Group();
  box(group, parts.frame!, { y: height / 2, w: width, h: height, d: depth });
  box(group, fixedMaterial("mirror", "#e8ecec", 0.02, 1), {
    y: height / 2,
    z: depth / 2,
    w: width - 40,
    h: height - 40,
    d: 2,
  });
  return group;
};

export const bathShapes = { toilet, vanity, bathtub, shower, mirror };
