import { materialsFor, type Surface } from "@kvadratura/catalog";
import { t, type MessageKey } from "@kvadratura/i18n";
import { cx } from "@kvadratura/ui";
import { MaterialSwatch } from "./MaterialSwatch";

type MaterialGridProps = {
  surface: Surface;
  value: string | null;
  onPick: (materialId: string) => void;
};

export function MaterialGrid({ surface, value, onPick }: MaterialGridProps) {
  return (
    <div
      role="radiogroup"
      aria-label={t("finish.material")}
      className="grid grid-cols-3 gap-x-1.5 gap-y-2"
    >
      {materialsFor(surface).map((material) => {
        const selected = material.id === value;
        return (
          <button
            key={material.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onPick(material.id)}
            className={cx(
              "group flex flex-col gap-1 rounded-md p-1 text-left transition-colors duration-150",
              "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
              selected ? "bg-accent-soft" : "hover:bg-surface",
            )}
          >
            <span
              className={cx(
                "rounded-sm ring-offset-1 ring-offset-canvas",
                selected && "ring-2 ring-accent",
              )}
            >
              <MaterialSwatch material={material} color={material.baseColor} />
            </span>
            <span
              className={cx(
                "line-clamp-2 min-h-7 text-[11px] leading-tight",
                selected
                  ? "font-medium text-accent"
                  : "text-ink-muted group-hover:text-ink",
              )}
            >
              {t(`material.${material.id}` as MessageKey)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
