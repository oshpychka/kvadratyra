import type { Material } from "@kvadratura/catalog";
import { cx } from "@kvadratura/ui";
import { MaterialSwatch } from "./MaterialSwatch";

export type MaterialChoice = {
  id: string;
  material: Material;
  label: string;
  color: string;
};

type MaterialGridProps = {
  label: string;
  choices: MaterialChoice[];
  value: string | null;
  onPick: (choice: MaterialChoice) => void;
};

export function MaterialGrid({
  label,
  choices,
  value,
  onPick,
}: MaterialGridProps) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid grid-cols-3 gap-x-1.5 gap-y-2"
    >
      {choices.map((choice) => {
        const selected = choice.id === value;
        return (
          <button
            key={choice.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onPick(choice)}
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
              <MaterialSwatch material={choice.material} color={choice.color} />
            </span>
            <span
              className={cx(
                "line-clamp-2 min-h-7 text-[11px] leading-tight",
                selected
                  ? "font-medium text-accent"
                  : "text-ink-muted group-hover:text-ink",
              )}
            >
              {choice.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
