"use client";

import { useId, type ReactNode } from "react";
import { cx } from "../lib/cx";

type Segment<T extends string> = { value: T; label: string; icon?: ReactNode };

type SegmentedControlProps<T extends string> = {
  label: string;
  value: T;
  options: Segment<T>[];
  onChange: (value: T) => void;
  size?: "md" | "sm";
  stretch?: boolean;
};

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  size = "md",
  stretch = false,
}: SegmentedControlProps<T>) {
  const name = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cx(
        "rounded-md bg-surface p-0.5",
        stretch ? "flex w-full" : "inline-flex w-fit",
      )}
    >
      {options.map((option) => (
        <label
          key={option.value}
          className={cx(
            "relative flex cursor-pointer items-center justify-center gap-1.5 rounded-sm font-medium transition-colors duration-(--duration-fast) has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-accent",
            size === "md"
              ? "h-9 min-w-11 px-3 text-sm"
              : "h-7 min-w-8 px-2.5 text-control",
            stretch && "flex-1",
            option.value === value
              ? "bg-canvas text-ink shadow-[0_0_0_1px_rgb(28_27_26/0.06),0_1px_2px_rgb(28_27_26/0.08)]"
              : "text-ink-muted hover:text-ink",
          )}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          {option.icon}
          {option.label}
        </label>
      ))}
    </div>
  );
}
