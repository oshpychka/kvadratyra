import type { LightKind } from "@kvadratura/model";
import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  type Material,
} from "three";
import { fixedMaterial } from "../furniture/part-material";
import { MM } from "../scene/units";

type Spot = { x?: number; y?: number; z?: number; turn?: "x" | "z" };

const metal = () => fixedMaterial("fixture-metal", "#2b2a28", 0.4, 0.8);
const brass = () => fixedMaterial("fixture-brass", "#b08d57", 0.35, 0.9);
const shade = () => fixedMaterial("fixture-shade", "#f2f0eb", 0.6);

const add = (group: Group, mesh: Mesh, at: Spot) => {
  mesh.position.set((at.x ?? 0) * MM, (at.y ?? 0) * MM, (at.z ?? 0) * MM);
  if (at.turn === "x") mesh.rotation.x = Math.PI / 2;
  if (at.turn === "z") mesh.rotation.z = Math.PI / 2;
  group.add(mesh);
};

const cylinder = (
  group: Group,
  material: Material,
  at: Spot,
  radius: number,
  length: number,
  bottom = radius,
  open = false,
) =>
  add(
    group,
    new Mesh(
      new CylinderGeometry(radius * MM, bottom * MM, length * MM, 32, 1, open),
      material,
    ),
    at,
  );

const block = (
  group: Group,
  material: Material,
  at: Spot,
  w: number,
  h: number,
  d: number,
) =>
  add(group, new Mesh(new BoxGeometry(w * MM, h * MM, d * MM), material), at);

const chandelier = (glow: Material): Group => {
  const group = new Group();
  cylinder(group, brass(), { y: -10 }, 60, 20);
  cylinder(group, brass(), { y: -200 }, 6, 380);
  cylinder(group, brass(), { y: -400 }, 30, 40);
  cylinder(group, brass(), { y: -400, turn: "z" }, 5, 520);
  cylinder(group, brass(), { y: -400, turn: "x" }, 5, 520);
  for (const [x, z] of [
    [260, 0],
    [-260, 0],
    [0, 260],
    [0, -260],
  ] as const) {
    cylinder(group, shade(), { x, y: -350, z }, 55, 120, 75, true);
    cylinder(group, glow, { x, y: -370, z }, 30, 70);
  }
  return group;
};

const spot = (glow: Material): Group => {
  const group = new Group();
  cylinder(group, shade(), { y: -4 }, 55, 8);
  cylinder(group, glow, { y: -9 }, 38, 2);
  return group;
};

const track = (glow: Material): Group => {
  const group = new Group();
  block(group, metal(), { y: -20 }, 1000, 40, 35);
  for (const x of [-350, 0, 350]) {
    cylinder(group, metal(), { x, y: -60 }, 6, 40);
    cylinder(group, metal(), { x, y: -130 }, 35, 110);
    cylinder(group, glow, { x, y: -186 }, 28, 2);
  }
  return group;
};

const sconce = (glow: Material): Group => {
  const group = new Group();
  block(group, brass(), { z: 8 }, 90, 140, 16);
  cylinder(group, brass(), { z: 75, turn: "x" }, 6, 130);
  cylinder(group, shade(), { y: 60, z: 140 }, 70, 170, 100, true);
  cylinder(group, glow, { y: 20, z: 140 }, 30, 60);
  return group;
};

const floorLamp = (glow: Material): Group => {
  const group = new Group();
  cylinder(group, metal(), { y: 10 }, 160, 20);
  cylinder(group, metal(), { y: 720 }, 12, 1400);
  cylinder(group, shade(), { y: 1470 }, 170, 320, 230, true);
  cylinder(group, glow, { y: 1440 }, 45, 120);
  return group;
};

const builders: Partial<Record<LightKind, (glow: Material) => Group>> = {
  chandelier,
  spot,
  track,
  sconce,
  floorLamp,
};

export const codeFixture = (kind: LightKind, glow: Material) =>
  builders[kind]?.(glow) ?? null;

export type Point = [number, number, number];

export const emitters: Record<LightKind, Point> = {
  pendant: [0, -620, 0],
  chandelier: [0, -380, 0],
  spot: [0, -30, 0],
  track: [0, -200, 0],
  sconce: [0, 40, 160],
  floorLamp: [0, 1430, 0],
  tableLamp: [0, 380, 0],
  ledStrip: [0, -50, 0],
};

export type AssetFixture = {
  size: { width: number; depth: number; height: number };
  offset: number;
};

export const assetFixtures: Partial<Record<LightKind, AssetFixture>> = {
  pendant: { size: { width: 360, depth: 360, height: 700 }, offset: -700 },
  tableLamp: { size: { width: 260, depth: 260, height: 480 }, offset: 0 },
};

export const disposeFixture = (object: Group) =>
  object.traverse((node) => {
    const mesh = node as Mesh;
    if (mesh.isMesh) mesh.geometry.dispose();
  });
