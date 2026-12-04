"use client";

import { useId, type InputHTMLAttributes } from "react";
import { cx } from "../lib/cx";
import { describedBy, Field } from "./Field";

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: string;
  hint?: string;
  error?: string;
  unit?: string;
};

export function TextField({
  label,
  hint,
  error,
  unit,
  className,
  ...props
}: TextFieldProps) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <div
        className={cx(
          "flex h-11 items-center rounded-md border bg-canvas transition-colors duration-(--duration-fast) focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent has-disabled:bg-surface",
          error ? "border-error" : "border-line-strong hover:border-ink-muted",
          className,
        )}
      >
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-base tabular-nums outline-none placeholder:text-ink-subtle disabled:cursor-not-allowed disabled:text-ink-subtle"
          {...props}
        />
        {unit && <span className="pr-3 text-base text-ink-muted">{unit}</span>}
      </div>
    </Field>
  );
}
