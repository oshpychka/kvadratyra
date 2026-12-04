import { CircleAlert, Info, TriangleAlert } from "lucide-react";
import { cx } from "../lib/cx";

export type Level = "error" | "warning" | "hint";

const styles: Record<Level, string> = {
  error: "bg-error-soft text-error",
  warning: "bg-warning-soft text-warning",
  hint: "bg-hint-soft text-hint",
};

const icons = { error: CircleAlert, warning: TriangleAlert, hint: Info };

export function LevelBadge({ level, text }: { level: Level; text: string }) {
  const Icon = icons[level];
  return (
    <span
      className={cx(
        "inline-flex h-7 items-center gap-1.5 rounded-sm px-2 text-sm font-medium tabular-nums",
        styles[level],
      )}
    >
      <Icon aria-hidden="true" className="size-4" />
      {text}
    </span>
  );
}
