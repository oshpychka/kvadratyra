import {
  furnitureTypes,
  lightTypes,
  type FurnitureCategory,
} from "@kvadratura/catalog";
import {
  formatLength,
  formatNumber,
  mmToCm,
  t,
  type MessageKey,
} from "@kvadratura/i18n";

export type CatalogKind = "item" | "light";

export type CatalogEntry = {
  kind: CatalogKind;
  catalogId: string;
  name: string;
  category: FurnitureCategory | null;
  details: string;
};

const footprint = (width: number, depth: number) =>
  `${formatNumber(mmToCm(width), 1)} × ${formatLength(depth)}`;

export const furnitureEntries: CatalogEntry[] = furnitureTypes.map((type) => ({
  kind: "item",
  catalogId: type.id,
  name: t(`furniture.${type.id}` as MessageKey),
  category: type.category,
  details:
    type.mount === "wall"
      ? footprint(type.size.width, type.size.height)
      : footprint(type.size.width, type.size.depth),
}));

export const lightEntries: CatalogEntry[] = lightTypes.map((type) => ({
  kind: "light",
  catalogId: type.id,
  name: t(`lightType.${type.id}` as MessageKey),
  category: null,
  details: `${type.lumens} ${t("light.lumens")}`,
}));

const normalize = (value: string) => value.toLocaleLowerCase("uk").trim();

export const matchesQuery = (entry: CatalogEntry, query: string) => {
  const needle = normalize(query);
  if (!needle) return true;
  const category = entry.category
    ? t(`furnitureCategory.${entry.category}` as MessageKey)
    : "";
  return normalize(`${entry.name} ${category}`).includes(needle);
};
