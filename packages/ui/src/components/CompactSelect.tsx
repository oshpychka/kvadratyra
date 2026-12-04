"use client";

import { ChevronDown } from "lucide-react";
import { useId } from "react";
import { compactBox, compactInput, compactLabel } from "../lib/compact-field";
import { cx } from "../lib/cx";

type CompactSelectProps<T extends string> = {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
};

export function CompactSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: CompactSelectProps<T>) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className={compactLabel}>
        {label}
      </label>
      <div className={cx(compactBox(), "relative")}>
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value as T)}
          className={cx(compactInput, "cursor-pointer appearance-none pr-7")}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-2 size-4 text-ink-subtle"
        />
      </div>
    </div>
  );
}
