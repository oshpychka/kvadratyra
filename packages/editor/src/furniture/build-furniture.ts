import type { CodeShape, FurnitureType } from "@kvadratura/catalog";
import type { Item } from "@kvadratura/model";
import type { Mesh } from "three";
import type { Builder, Parts } from "./build-kit";
import { partMaterial } from "./part-material";
import { applianceShapes } from "./shapes-appliances";
import { bathShapes } from "./shapes-bath";
import { bedShapes } from "./shapes-beds";
import { kitchenShapes } from "./shapes-kitchen";
import { sofaShapes } from "./shapes-sofas";
import { storageShapes } from "./shapes-storage";
import { tableShapes } from "./shapes-tables";

const shapes: Record<CodeShape, Builder> = {
  ...sofaShapes,
  ...bedShapes,
  ...tableShapes,
  ...storageShapes,
  ...kitchenShapes,
  ...applianceShapes,
  ...bathShapes,
};

export const partsOf = (type: FurnitureType, chosen: Item["parts"]): Parts =>
  Object.fromEntries(
    Object.entries(type.parts).map(([name, part]) => [
      name,
      partMaterial(chosen[name]?.materialId ?? part.material),
    ]),
  );

export const buildFurniture = (
  shape: CodeShape,
  type: FurnitureType,
  size: Item["size"],
  chosen: Item["parts"],
) => shapes[shape](size, partsOf(type, chosen), type.id);

export const disposeGeometries = (root: { traverse: Mesh["traverse"] }) =>
  root.traverse((node) => {
    const mesh = node as Mesh;
    if (mesh.isMesh) mesh.geometry.dispose();
  });
