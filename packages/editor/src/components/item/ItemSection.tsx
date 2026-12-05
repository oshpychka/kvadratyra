import { findFurnitureType } from "@kvadratura/catalog";
import { t, type MessageKey } from "@kvadratura/i18n";
import { createFinish, updateItem, type Item } from "@kvadratura/model";
import { NumberField, PanelSection } from "@kvadratura/ui";
import { normalizeAngle } from "../../hooks/useRotateSelection";
import { useProjectStore } from "../../store/project-store";
import { ItemSizeFields } from "./ItemSizeFields";
import { PartSwatches } from "./PartSwatches";

export function ItemSection({ item }: { item: Item }) {
  const run = useProjectStore((state) => state.run);
  const type = findFurnitureType(item.catalogId);
  if (!type) return null;
  const parts = Object.entries(type.parts);

  return (
    <>
      <PanelSection title={t(`furniture.${type.id}` as MessageKey)}>
        <ItemSizeFields item={item} type={type} />
        {type.mount !== "wall" && (
          <NumberField
            label={t("item.rotation")}
            value={item.rotation}
            unit="°"
            min={0}
            max={359}
            rangeError={t("item.rotationError")}
            onCommit={(degrees) =>
              run(updateItem(item.id, { rotation: normalizeAngle(degrees) }))
            }
          />
        )}
      </PanelSection>
      {parts.length > 0 && (
        <PanelSection title={t("item.materials")}>
          {parts.map(([name, part]) => (
            <PartSwatches
              key={name}
              name={name}
              part={part}
              value={item.parts[name]?.materialId ?? part.material}
              onPick={(materialId) =>
                run(
                  updateItem(item.id, {
                    parts: { ...item.parts, [name]: createFinish(materialId) },
                  }),
                )
              }
            />
          ))}
        </PanelSection>
      )}
    </>
  );
}
