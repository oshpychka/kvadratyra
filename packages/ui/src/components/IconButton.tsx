"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "../lib/cx";
import { Tooltip, type TooltipSide } from "./Tooltip";

type IconButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "aria-label" | "children"
> & {
  label: string;
  icon: ReactNode;
  shortcut?: string;
  selected?: boolean;
  size?: "md" | "sm";
  tooltipSide?: TooltipSide;
};

export function IconButton({
  label,
  icon,
  shortcut,
  selected = false,
  size = "md",
  tooltipSide = "bottom",
  className,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <Tooltip content={label} shortcut={shortcut} side={tooltipSide}>
      <button
        type={type}
        aria-label={label}
        aria-pressed={props["aria-pressed"] ?? (selected || undefined)}
        className={cx(
          "inline-flex shrink-0 items-center justify-center text-ink transition-colors duration-(--duration-fast)",
          size === "md" ? "size-11 rounded-md" : "size-8 rounded-sm",
          "hover:bg-surface active:bg-surface-strong disabled:cursor-not-allowed disabled:text-ink-subtle/50 disabled:hover:bg-transparent",
          selected && "bg-accent-soft text-accent-ink hover:bg-accent-soft",
          className,
        )}
        {...props}
      >
        {icon}
      </button>
    </Tooltip>
  );
}
