"use client";

import { ChevronDown } from "lucide-react";
import { useId, type SelectHTMLAttributes } from "react";
import { cx } from "../lib/cx";
import { describedBy, Field } from "./Field";

type Option = { value: string; label: string };

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> & {
  label: string;
  options: Option[];
  hint?: string;
  error?: string;
};

export function Select({
  label,
  options,
  hint,
  error,
  className,
  ...props
}: SelectProps) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <div className={cx("relative", className)}>
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={cx(
            "h-11 w-full appearance-none truncate rounded-md border bg-canvas pr-10 pl-3 text-base text-ink transition-colors duration-(--duration-fast) disabled:cursor-not-allowed disabled:text-ink-subtle",
            error
              ? "border-error"
              : "border-line-strong hover:border-ink-muted",
          )}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-ink-muted"
        />
      </div>
    </Field>
  );
}
