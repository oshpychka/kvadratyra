import { findFurnitureType, findLightType } from "@kvadratura/catalog";
import type { LightKind } from "@kvadratura/model";
import {
  Cable,
  Lamp,
  LampCeiling,
  LampDesk,
  LampFloor,
  LampWallUp,
  Lightbulb,
  Spotlight,
  type LucideIcon,
} from "lucide-react";
import { useMemo } from "react";
import { usePreview } from "../../hooks/usePreview";
import type { CatalogEntry } from "./catalog-entries";

const lightIcons: Record<LightKind, LucideIcon> = {
  pendant: LampCeiling,
  chandelier: Lamp,
  spot: Lightbulb,
  track: Spotlight,
  sconce: LampWallUp,
  floorLamp: LampFloor,
  tableLamp: LampDesk,
  ledStrip: Cable,
};

function FurniturePreview({ catalogId }: { catalogId: string }) {
  const look = useMemo(() => {
    const type = findFurnitureType(catalogId);
    return type ? { catalogId, size: type.size, parts: {} } : null;
  }, [catalogId]);
  const url = usePreview(look, "card");
  return url ? (
    <span
      aria-hidden="true"
      className="size-full bg-contain bg-center bg-no-repeat"
      style={{ backgroundImage: `url(${url})` }}
    />
  ) : (
    <span className="size-full animate-pulse bg-surface" />
  );
}

export function CatalogPreview({ entry }: { entry: CatalogEntry }) {
  if (entry.kind === "item")
    return <FurniturePreview catalogId={entry.catalogId} />;
  const kind = findLightType(entry.catalogId)?.kind ?? "pendant";
  const Icon = lightIcons[kind];
  return (
    <Icon
      aria-hidden="true"
      className="size-8 text-ink-muted"
      strokeWidth={1.25}
    />
  );
}
