import { partMaterialsOf, type FurniturePart } from "@kvadratura/catalog";
import { t, type MessageKey } from "@kvadratura/i18n";
import { cx, Tooltip } from "@kvadratura/ui";

type PartSwatchesProps = {
  name: string;
  part: FurniturePart;
  value: string;
  onPick: (materialId: string) => void;
};

export function PartSwatches({ name, part, value, onPick }: PartSwatchesProps) {
  const label = t(`part.${name}` as MessageKey);
  const current = t(`partMaterial.${value}` as MessageKey);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-medium text-ink-muted">{label}</span>
        <span className="truncate text-xs text-ink">{current}</span>
      </div>
      <div
        role="radiogroup"
        aria-label={label}
        className="flex flex-wrap gap-1.5"
      >
        {partMaterialsOf(part.kinds).map((material) => {
          const title = t(`partMaterial.${material.id}` as MessageKey);
          const selected = material.id === value;
          return (
            <Tooltip key={material.id} content={title}>
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={title}
                onClick={() => onPick(material.id)}
                className={cx(
                  "size-6 rounded-full border border-black/10 transition-shadow duration-(--duration-fast)",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  selected
                    ? "shadow-[0_0_0_2px_var(--color-canvas),0_0_0_3.5px_var(--color-accent)]"
                    : "hover:shadow-[0_0_0_2px_var(--color-canvas),0_0_0_3.5px_var(--color-line)]",
                )}
                style={{
                  background:
                    material.kind === "metal"
                      ? `linear-gradient(135deg, ${material.color}, #ffffff 55%, ${material.color})`
                      : material.texture
                        ? `url(/textures/${material.texture.id}/color.webp) center / 300% ${material.color}`
                        : material.color,
                  backgroundBlendMode: material.texture
                    ? "multiply"
                    : undefined,
                }}
              />
            </Tooltip>
          );
        })}
      </div>
    </div>
  );
}
