import { cx } from "./cx";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-canvas hover:bg-accent-hover active:bg-accent-active",
  secondary:
    "border border-line-strong bg-canvas text-ink hover:bg-surface active:bg-surface-strong",
  ghost: "text-ink hover:bg-surface active:bg-surface-strong",
  danger: "bg-error text-canvas hover:brightness-95 active:brightness-90",
};

export const buttonStyles = (variant: ButtonVariant = "primary") =>
  cx(
    "inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-md px-4 text-base font-medium whitespace-nowrap transition-[background-color,filter,transform] duration-(--duration-fast) ease-(--ease-out) active:scale-[0.98]",
    variants[variant],
  );
