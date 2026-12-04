"use client";

import { Check } from "lucide-react";
import { useId, type InputHTMLAttributes } from "react";
import { cx } from "../lib/cx";

type CheckboxProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "type"
> & {
  label: string;
};

export function Checkbox({ label, className, ...props }: CheckboxProps) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={cx(
        "group flex min-h-11 cursor-pointer items-start gap-3 py-2 has-disabled:cursor-not-allowed has-disabled:opacity-50",
        className,
      )}
    >
      <span className="relative mt-0.5 flex size-5 shrink-0 items-center justify-center">
        <input
          id={id}
          type="checkbox"
          className="peer size-5 cursor-pointer appearance-none rounded-sm border border-line-strong bg-canvas transition-colors duration-(--duration-fast) group-hover:border-ink-muted checked:border-accent checked:bg-accent checked:group-hover:bg-accent-hover disabled:cursor-not-allowed"
          {...props}
        />
        <Check
          aria-hidden="true"
          strokeWidth={3}
          className="pointer-events-none absolute size-3.5 text-canvas opacity-0 peer-checked:opacity-100"
        />
      </span>
      <span className="text-base leading-6 text-ink">{label}</span>
    </label>
  );
}
