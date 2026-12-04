"use client";

import { cloneElement, useId, type ReactElement } from "react";
import { cx } from "../lib/cx";

type TooltipProps = {
  content: string;
  side?: "top" | "bottom";
  children: ReactElement<{ "aria-describedby"?: string }>;
};

export function Tooltip({ content, side = "top", children }: TooltipProps) {
  const id = useId();
  return (
    <span className="group/tooltip relative inline-flex">
      {cloneElement(children, { "aria-describedby": id })}
      <span
        id={id}
        role="tooltip"
        className={cx(
          "pointer-events-none absolute left-1/2 z-(--z-index-popover) w-max max-w-64 -translate-x-1/2 rounded-sm bg-ink px-2 py-1 text-sm text-canvas opacity-0 shadow-pop transition-opacity duration-(--duration-fast)",
          "group-focus-within/tooltip:opacity-100 [@media(hover:hover)]:group-hover/tooltip:opacity-100",
          side === "top" ? "bottom-full mb-2" : "top-full mt-2",
        )}
      >
        {content}
      </span>
    </span>
  );
}
