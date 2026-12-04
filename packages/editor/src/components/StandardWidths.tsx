import { mmToCm, t } from "@kvadratura/i18n";
import { cx } from "@kvadratura/ui";

type StandardWidthsProps = {
  widths: number[];
  value: number;
  onPick: (width: number) => void;
};

export function StandardWidths({ widths, value, onPick }: StandardWidthsProps) {
  return (
    <div
      role="group"
      aria-label={t("panel.standardWidths")}
      className="flex gap-1"
    >
      {widths.map((width) => (
        <button
          key={width}
          type="button"
          aria-pressed={width === value}
          onClick={() => onPick(width)}
          className={cx(
            "h-7 flex-1 rounded-sm text-xs tabular-nums transition-colors duration-150",
            "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            width === value
              ? "bg-accent-soft font-medium text-accent"
              : "bg-surface text-ink-muted hover:bg-line hover:text-ink",
          )}
        >
          {mmToCm(width)}
        </button>
      ))}
    </div>
  );
}
