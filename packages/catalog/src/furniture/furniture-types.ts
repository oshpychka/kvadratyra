import type { RoomType } from "@kvadratura/model";
import type { PartKind } from "./part-materials";

export type FurnitureCategory =
  | "sofas"
  | "beds"
  | "storage"
  | "tables"
  | "chairs"
  | "kitchen"
  | "appliances"
  | "bathroom"
  | "decor";

export type Mount = "floor" | "surface" | "wall";

export type CodeShape =
  | "sofa"
  | "cornerSofa"
  | "bed"
  | "nightstand"
  | "wardrobe"
  | "drawers"
  | "shelving"
  | "wallShelf"
  | "tvStand"
  | "tv"
  | "table"
  | "desk"
  | "chair"
  | "kitchenBase"
  | "kitchenDrawers"
  | "kitchenSink"
  | "kitchenWall"
  | "fridge"
  | "stove"
  | "dishwasher"
  | "washer"
  | "toilet"
  | "vanity"
  | "bathtub"
  | "shower"
  | "mirror"
  | "radiator"
  | "rug";

export type Size = { width: number; depth: number; height: number };

export type Range = readonly [number, number];

export type FurnitureModel =
  { kind: "code"; shape: CodeShape } | { kind: "asset"; file: string };

export type FurniturePart = { material: string; kinds: readonly PartKind[] };

export type FurnitureRole =
  "bed" | "fridge" | "gasStove" | "electricStove" | "radiator" | "rug";

export type FurnitureType = {
  id: string;
  category: FurnitureCategory;
  rooms: readonly RoomType[];
  mount: Mount;
  size: Size;
  elevation: number;
  ranges: { width: Range; depth: Range; height: Range };
  model: FurnitureModel;
  parts: Readonly<Record<string, FurniturePart>>;
  front: { kind: "doors" | "drawers"; reach: number } | null;
  holds: boolean;
  heavyOnWall: boolean;
  role: FurnitureRole | null;
};
