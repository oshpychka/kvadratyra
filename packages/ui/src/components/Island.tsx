import type { HTMLAttributes } from "react";
import { cx } from "../lib/cx";

export function Island({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cx(
        "rounded-md bg-canvas text-control text-ink shadow-island",
        className,
      )}
      {...props}
    />
  );
}
