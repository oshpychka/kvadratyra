"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "../lib/cx";
import { Tooltip } from "./Tooltip";

type IconButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "aria-label" | "children"
> & {
  label: string;
  icon: ReactNode;
  selected?: boolean;
  tooltipSide?: "top" | "bottom";
};

export function IconButton({
  label,
  icon,
  selected = false,
  tooltipSide = "bottom",
  className,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <Tooltip content={label} side={tooltipSide}>
      <button
        type={type}
        aria-label={label}
        aria-pressed={props["aria-pressed"] ?? (selected || undefined)}
        className={cx(
          "inline-flex size-11 items-center justify-center rounded-md text-ink transition-colors duration-(--duration-fast)",
          "hover:bg-surface active:bg-surface-strong disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent",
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
