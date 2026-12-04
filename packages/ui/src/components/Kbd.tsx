import { cx } from "../lib/cx";

type KbdProps = { keys: string; inverted?: boolean };

export function Kbd({ keys, inverted = false }: KbdProps) {
  return (
    <kbd
      className={cx(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-[4px] px-1 font-sans text-xs font-medium tabular-nums",
        inverted
          ? "bg-canvas/15 text-canvas"
          : "bg-surface-strong text-ink-muted",
      )}
    >
      {keys}
    </kbd>
  );
}
