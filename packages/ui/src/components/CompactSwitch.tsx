"use client";

import { useId } from "react";
import { cx } from "../lib/cx";

type CompactSwitchProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export function CompactSwitch({
  label,
  checked,
  onChange,
}: CompactSwitchProps) {
  const id = useId();
  return (
    <div className="flex min-h-8 items-center justify-between gap-3">
      <label htmlFor={id} className="cursor-pointer text-control text-ink">
        {label}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cx(
          "relative h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors duration-150",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          checked ? "bg-accent" : "bg-line-strong",
        )}
      >
        <span
          aria-hidden="true"
          className={cx(
            "absolute top-0.5 left-0.5 size-4 rounded-full bg-canvas shadow-sm transition-transform duration-150 ease-out",
            checked && "translate-x-4",
          )}
        />
      </button>
    </div>
  );
}
