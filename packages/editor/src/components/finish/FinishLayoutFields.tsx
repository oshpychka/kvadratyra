import type { Material } from "@kvadratura/catalog";
import { cmToMm, mmToCm, t } from "@kvadratura/i18n";
import type { Finish, LayoutPattern } from "@kvadratura/model";
import { CompactSelect, CompactTextField, NumberField } from "@kvadratura/ui";

const HEX = /^#[0-9a-f]{6}$/i;

const patternsOf = (material: Material): LayoutPattern[] => {
  if (material.look === "tile") return ["straight", "offset", "diagonal"];
  if (material.id === "parquet") return ["straight", "diagonal", "herringbone"];
  return [];
};

type FinishLayoutFieldsProps = {
  material: Material;
  finish: Finish;
  onChange: (patch: Partial<Finish>) => void;
};

export function FinishLayoutFields({
  material,
  finish,
  onChange,
}: FinishLayoutFieldsProps) {
  const patterns = patternsOf(material);
  const tile = finish.tile ?? material.tile;
  const setTile = (patch: Partial<NonNullable<Finish["tile"]>>) =>
    tile && onChange({ tile: { ...tile, ...patch } });

  return (
    <div className="flex flex-col gap-3">
      {patterns.length > 0 && (
        <CompactSelect<LayoutPattern>
          label={t("finish.pattern")}
          value={
            patterns.includes(finish.pattern) ? finish.pattern : "straight"
          }
          options={patterns.map((pattern) => ({
            value: pattern,
            label: t(`pattern.${pattern}`),
          }))}
          onChange={(pattern) => onChange({ pattern })}
        />
      )}
      {material.look !== "plain" && (
        <div className="grid grid-cols-2 gap-2">
          <NumberField
            label={t("finish.scale")}
            unit={t("finish.unitPercent")}
            value={finish.scale}
            min={10}
            max={1000}
            step={10}
            precision={0}
            rangeError={t("finish.scaleError")}
            onCommit={(scale) => onChange({ scale })}
          />
          <NumberField
            label={t("finish.rotation")}
            unit={t("finish.unitDegree")}
            value={finish.rotation}
            min={0}
            max={359}
            step={15}
            precision={0}
            rangeError={t("finish.rotationError")}
            onCommit={(rotation) => onChange({ rotation })}
          />
        </div>
      )}
      {tile && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              label={t("finish.tileWidth")}
              unit={t("editor.unitCm")}
              value={mmToCm(tile.width)}
              min={1}
              max={300}
              precision={1}
              rangeError={t("finish.tileError")}
              onCommit={(cm) => setTile({ width: cmToMm(cm) })}
            />
            <NumberField
              label={t("finish.tileHeight")}
              unit={t("editor.unitCm")}
              value={mmToCm(tile.height)}
              min={1}
              max={300}
              precision={1}
              rangeError={t("finish.tileError")}
              onCommit={(cm) => setTile({ height: cmToMm(cm) })}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              label={t("finish.groutWidth")}
              unit={t("finish.unitMm")}
              value={tile.groutWidth}
              min={0}
              max={20}
              precision={0}
              rangeError={t("finish.groutError")}
              onCommit={(groutWidth) => setTile({ groutWidth })}
            />
            <CompactTextField
              label={t("finish.groutColor")}
              value={tile.groutColor}
              validate={(text) => HEX.test(text)}
              error={t("finish.colorError")}
              onCommit={(groutColor) =>
                setTile({ groutColor: groutColor.toLowerCase() })
              }
            />
          </div>
        </>
      )}
    </div>
  );
}
