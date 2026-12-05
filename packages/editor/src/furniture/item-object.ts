import { findFurnitureType } from "@kvadratura/catalog";
import type { Item } from "@kvadratura/model";
import type { Object3D } from "three";
import { fitAsset, loadAsset } from "./asset-models";
import { buildFurniture } from "./build-furniture";

export type ItemLook = Pick<Item, "catalogId" | "size" | "parts">;

export const itemObject = async ({
  catalogId,
  size,
  parts,
}: ItemLook): Promise<Object3D | null> => {
  const type = findFurnitureType(catalogId);
  if (!type) return null;
  if (type.model.kind === "code")
    return buildFurniture(type.model.shape, type, size, parts);
  return fitAsset(await loadAsset(type.model.file), size);
};
