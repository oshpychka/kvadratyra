import type { Vec } from "@kvadratura/geometry";
import {
  Plane,
  Vector2,
  Vector3,
  type Camera,
  type Object3D,
  type Raycaster,
  type Scene,
} from "three";
import { MM } from "./units";

export type Selectable = { kind: "item" | "light"; id: string };

const floor = new Plane(new Vector3(0, 1, 0), 0);

const findUp = <T>(object: Object3D | null, read: (node: Object3D) => T) => {
  for (let node = object; node; node = node.parent) {
    const value = read(node);
    if (value) return value;
  }
  return null;
};

const isIgnored = (object: Object3D) =>
  Boolean(findUp(object, (node) => node.userData.noPick === true));

export const selectableOf = (object: Object3D) =>
  findUp(object, (node) => node.userData.selectable as Selectable | undefined);

export const castFrom = (
  raycaster: Raycaster,
  camera: Camera,
  element: HTMLElement,
  clientX: number,
  clientY: number,
) => {
  const rect = element.getBoundingClientRect();
  raycaster.setFromCamera(
    new Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    ),
    camera,
  );
};

export const firstHit = (raycaster: Raycaster, scene: Scene) =>
  raycaster
    .intersectObjects(scene.children, true)
    .find((hit) => !isIgnored(hit.object)) ?? null;

export const planPointOf = (
  raycaster: Raycaster,
  hit: ReturnType<typeof firstHit>,
): Vec | null => {
  const point =
    hit?.point ?? raycaster.ray.intersectPlane(floor, new Vector3());
  return point ? { x: point.x / MM, y: point.z / MM } : null;
};

export const aimedAt = (
  raycaster: Raycaster,
  camera: Camera,
  scene: Scene,
  reach: number,
) => {
  raycaster.setFromCamera(new Vector2(0, 0), camera);
  raycaster.far = reach;
  const hit = firstHit(raycaster, scene);
  raycaster.far = Infinity;
  return hit ? selectableOf(hit.object) : null;
};
