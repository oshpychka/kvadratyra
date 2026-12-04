import { cx } from "./cx";

export const compactLabel = "text-xs font-medium text-ink-muted";

export const compactBox = (invalid = false) =>
  cx(
    "flex h-8 items-center rounded-sm border bg-surface transition-[background-color,border-color,box-shadow] duration-(--duration-fast)",
    "focus-within:bg-canvas focus-within:shadow-[0_0_0_3px_var(--color-accent-soft)]",
    invalid
      ? "border-error"
      : "border-transparent hover:border-line focus-within:border-accent hover:focus-within:border-accent",
  );

export const compactInput =
  "h-full min-w-0 flex-1 bg-transparent pl-2 text-control text-ink outline-none placeholder:text-ink-subtle focus-visible:outline-none";
