import type { Point2 } from "@kvadratura/model";
import type {
  TemplateOpening,
  TemplatePlan,
  TemplateRoom,
  TemplateWall,
} from "./build-template";

type Shell = {
  width: number;
  depth: number;
  exteriorThickness: number;
  ceilingHeight: number;
};

type Service = { rowY: number; hallX: number; bathY: number };

const p = (x: number, y: number): Point2 => ({ x, y });

const box = (width: number, depth: number) => [
  p(0, 0),
  p(width, 0),
  p(width, depth),
  p(0, depth),
];

const mid = (a: number, b: number) => Math.round((a + b) / 2);

const door = (
  at: Point2,
  into: Point2,
  catalogId = "door.swing",
  width?: number,
): TemplateOpening => ({ at, into, catalogId, width });

const windowAt = (
  at: Point2,
  into: Point2,
  catalogId = "window.double",
): TemplateOpening => ({ at, into, catalogId });

const plan = (
  shell: Shell,
  walls: TemplateWall[],
  rooms: TemplateRoom[],
  openings: TemplateOpening[],
): TemplatePlan => ({
  outline: box(shell.width, shell.depth),
  exteriorThickness: shell.exteriorThickness,
  ceilingHeight: shell.ceilingHeight,
  walls,
  rooms,
  openings,
});

const serviceBlock = (
  shell: Shell,
  { rowY, hallX, bathY }: Service,
  kitchenX: number,
) => {
  const { depth } = shell;
  const corridor = mid(rowY, bathY);
  return {
    walls: [
      { from: p(hallX, bathY), to: p(hallX, depth) },
      { from: p(hallX, bathY), to: p(kitchenX, bathY) },
    ],
    rooms: [
      { at: p(mid(0, hallX), mid(rowY, depth)), type: "hallway" as const },
      {
        at: p(mid(hallX, kitchenX), mid(bathY, depth)),
        type: "bathroom" as const,
      },
    ],
    openings: [
      door(p(0, mid(rowY, depth)), p(400, mid(rowY, depth)), "door.entrance"),
      door(
        p(mid(hallX, kitchenX), bathY),
        p(mid(hallX, kitchenX), depth),
        "door.swing",
        600,
      ),
    ],
    corridor,
  };
};

export const oneRoom = (
  shell: Shell,
  service: Service,
  kitchenX: number,
): TemplatePlan => {
  const { width, depth } = shell;
  const { rowY } = service;
  const block = serviceBlock(shell, service, kitchenX);
  return plan(
    shell,
    [
      { from: p(0, rowY), to: p(width, rowY) },
      { from: p(kitchenX, rowY), to: p(kitchenX, depth) },
      ...block.walls,
    ],
    [
      { at: p(mid(0, width), mid(0, rowY)), type: "living" },
      { at: p(mid(kitchenX, width), mid(rowY, depth)), type: "kitchen" },
      ...block.rooms,
    ],
    [
      ...block.openings,
      door(p(mid(0, service.hallX), rowY), p(mid(0, service.hallX), 0)),
      door(
        p(kitchenX, block.corridor),
        p(width, block.corridor),
        "door.swing",
        700,
      ),
      windowAt(p(mid(0, width), 0), p(mid(0, width), rowY), "window.triple"),
      windowAt(p(mid(kitchenX, width), depth), p(mid(kitchenX, width), rowY)),
    ],
  );
};

export const twoRooms = (
  shell: Shell,
  service: Service,
  splitX: number,
): TemplatePlan => {
  const { width, depth } = shell;
  const { rowY } = service;
  const block = serviceBlock(shell, service, splitX);
  return plan(
    shell,
    [
      { from: p(0, rowY), to: p(width, rowY) },
      { from: p(splitX, 0), to: p(splitX, depth), kind: "loadBearing" },
      ...block.walls,
    ],
    [
      { at: p(mid(0, splitX), mid(0, rowY)), type: "living" },
      { at: p(mid(splitX, width), mid(0, rowY)), type: "bedroom" },
      { at: p(mid(splitX, width), mid(rowY, depth)), type: "kitchen" },
      ...block.rooms,
    ],
    [
      ...block.openings,
      door(p(mid(0, service.hallX), rowY), p(mid(0, service.hallX), 0)),
      door(p(splitX, Math.round(rowY * 0.7)), p(width, Math.round(rowY * 0.7))),
      door(
        p(splitX, block.corridor),
        p(width, block.corridor),
        "door.swing",
        700,
      ),
      windowAt(p(mid(0, splitX), 0), p(mid(0, splitX), rowY), "window.triple"),
      windowAt(p(mid(splitX, width), 0), p(mid(splitX, width), rowY)),
      windowAt(p(mid(splitX, width), depth), p(mid(splitX, width), rowY)),
    ],
  );
};

export const threeRooms = (
  shell: Shell,
  service: Service,
  firstX: number,
  secondX: number,
): TemplatePlan => {
  const { width, depth } = shell;
  const { rowY, bathY } = service;
  const block = serviceBlock(shell, service, firstX);
  return plan(
    shell,
    [
      { from: p(0, rowY), to: p(secondX, rowY) },
      { from: p(firstX, 0), to: p(firstX, rowY) },
      { from: p(secondX, 0), to: p(secondX, depth), kind: "loadBearing" },
      { from: p(firstX, bathY), to: p(secondX, bathY) },
      { from: p(firstX, bathY), to: p(firstX, depth) },
      ...block.walls,
    ],
    [
      { at: p(mid(0, firstX), mid(0, rowY)), type: "living" },
      { at: p(mid(firstX, secondX), mid(0, rowY)), type: "bedroom" },
      { at: p(mid(secondX, width), mid(0, depth)), type: "bedroom" },
      { at: p(mid(firstX, secondX), mid(bathY, depth)), type: "kitchen" },
      ...block.rooms,
    ],
    [
      ...block.openings,
      door(p(mid(0, service.hallX), rowY), p(mid(0, service.hallX), 0)),
      door(p(mid(firstX, secondX), rowY), p(mid(firstX, secondX), 0)),
      door(
        p(secondX, block.corridor),
        p(width, block.corridor),
        "door.swing",
        700,
      ),
      door(p(mid(firstX, secondX), bathY), p(mid(firstX, secondX), depth)),
      windowAt(p(mid(0, firstX), 0), p(mid(0, firstX), rowY), "window.triple"),
      windowAt(p(mid(firstX, secondX), 0), p(mid(firstX, secondX), rowY)),
      windowAt(p(mid(secondX, width), 0), p(mid(secondX, width), rowY)),
      windowAt(p(mid(firstX, secondX), depth), p(mid(firstX, secondX), bathY)),
    ],
  );
};
