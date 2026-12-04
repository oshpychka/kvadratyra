"use client";

import { cloneElement, useId, type ReactElement } from "react";
import { cx } from "../lib/cx";
import { Kbd } from "./Kbd";

export type TooltipSide = "top" | "bottom" | "left" | "right";

type TooltipProps = {
  content: string;
  shortcut?: string;
  side?: TooltipSide;
  children: ReactElement<{ "aria-describedby"?: string }>;
};

const placement: Record<TooltipSide, string> = {
  top: "bottom-full left-1/2 mb-2 -translate-x-1/2",
  bottom: "top-full left-1/2 mt-2 -translate-x-1/2",
  left: "right-full top-1/2 mr-2 -translate-y-1/2",
  right: "left-full top-1/2 ml-2 -translate-y-1/2",
};

export function Tooltip({
  content,
  shortcut,
  side = "top",
  children,
}: TooltipProps) {
  const id = useId();
  return (
    <span className="group/tooltip relative inline-flex">
      {cloneElement(children, { "aria-describedby": id })}
      <span
        id={id}
        role="tooltip"
        className={cx(
          "pointer-events-none absolute z-(--z-index-popover) flex w-max max-w-64 items-center gap-2 rounded-sm bg-ink px-2 py-1 text-control text-canvas opacity-0 shadow-pop transition-opacity duration-(--duration-fast)",
          "group-has-focus-visible/tooltip:opacity-100 [@media(hover:hover)]:group-hover/tooltip:opacity-100 [@media(hover:hover)]:group-hover/tooltip:delay-300",
          placement[side],
        )}
      >
        {content}
        {shortcut && <Kbd keys={shortcut} inverted />}
      </span>
    </span>
  );
}
