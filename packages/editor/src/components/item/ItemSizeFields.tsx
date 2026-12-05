import type { FurnitureType } from "@kvadratura/catalog";
import { add, scale } from "@kvadratura/geometry";
import { cmToMm, mmToCm, t } from "@kvadratura/i18n";
import { itemAxes, updateItem, type Item } from "@kvadratura/model";
import { CompactSwitch, NumberField } from "@kvadratura/ui";
import { useState } from "react";
import { useProjectStore } from "../../store/project-store";

type Axis = "width" | "depth" | "height";

const MAX_MM = 6000;

export function ItemSizeFields({
  item,
  type,
}: {
  item: Item;
  type: FurnitureType;
}) {
  const run = useProjectStore((state) => state.run);
  const [proportional, setProportional] = useState(false);
  const unit = t("editor.unitCm");

  const resize = (axis: Axis, mm: number) => {
    const ratio = mm / item.size[axis];
    const size = proportional
      ? {
          width: Math.max(1, Math.round(item.size.width * ratio)),
          depth: Math.max(1, Math.round(item.size.depth * ratio)),
          height: Math.max(1, Math.round(item.size.height * ratio)),
        }
      : { ...item.size, [axis]: mm };
    const { front } = itemAxes(item.rotation);
    const center = add(
      item.position,
      scale(front, (size.depth - item.size.depth) / 2),
    );
    run(
      updateItem(item.id, {
        size,
        position: {
          x: Math.round(center.x),
          y: Math.round(center.y),
          z: item.position.z,
        },
      }),
    );
  };

  const field = (axis: Axis) => (
    <NumberField
      key={axis}
      label={t(`item.${axis}`)}
      value={mmToCm(item.size[axis])}
      unit={unit}
      min={0.1}
      max={mmToCm(MAX_MM)}
      precision={1}
      rangeError={t("item.sizeError")}
      onCommit={(cm) => resize(axis, cmToMm(cm))}
    />
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-3 gap-2">
        {field("width")}
        {field("depth")}
        {field("height")}
      </div>
      <CompactSwitch
        label={t("item.keepProportions")}
        checked={proportional}
        onChange={setProportional}
      />
      {type.mount === "wall" && (
        <NumberField
          label={t("item.elevation")}
          value={mmToCm(item.position.z)}
          unit={unit}
          min={0}
          max={300}
          precision={1}
          rangeError={t("item.elevationError")}
          onCommit={(cm) =>
            run(
              updateItem(item.id, {
                position: { ...item.position, z: cmToMm(cm) },
              }),
            )
          }
        />
      )}
    </div>
  );
}
