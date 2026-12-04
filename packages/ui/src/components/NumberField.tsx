"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { cx } from "../lib/cx";

type ValueProps =
  | { nullable?: false; value: number; onCommit: (value: number) => void }
  | {
      nullable: true;
      value: number | null;
      onCommit: (value: number | null) => void;
    };

type NumberFieldProps = ValueProps & {
  label: string;
  min: number;
  max: number;
  rangeError: string;
  unit?: string;
  step?: number;
  precision?: number;
  placeholder?: string;
  className?: string;
};

const parse = (text: string) => {
  const normalized = text.replace(",", ".").replace(/[\s ]/g, "");
  if (normalized === "") return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
};

const display = (value: number, precision: number) =>
  precision === 0
    ? value.toFixed(0)
    : value
        .toFixed(precision)
        .replace(/\.?0+$/, "")
        .replace(".", ",");

export function NumberField(props: NumberFieldProps) {
  const {
    label,
    value,
    min,
    max,
    rangeError,
    unit,
    step = 1,
    precision = 0,
    placeholder,
    className,
  } = props;
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  const discard = useRef(false);

  const accept = () => {
    setInvalid(false);
    setDraft(null);
  };

  const commit = (next: number) => {
    const rounded = Number(next.toFixed(precision));
    if (rounded < min || rounded > max) {
      setInvalid(true);
      return;
    }
    accept();
    if (rounded !== value) props.onCommit(rounded);
  };

  const commitDraft = () => {
    if (discard.current) {
      discard.current = false;
      return;
    }
    if (draft === null) return;
    const parsed = parse(draft);
    if (parsed !== null) commit(parsed);
    else if (props.nullable && draft.trim() === "") {
      accept();
      if (props.value !== null) props.onCommit(null);
    } else setInvalid(true);
  };

  const stepBy = (direction: 1 | -1, large: boolean) => {
    const base = (draft !== null ? parse(draft) : null) ?? value ?? min;
    const next = base + direction * step * (large ? 10 : 1);
    commit(Math.min(max, Math.max(min, next)));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitDraft();
    } else if (event.key === "Escape") {
      event.stopPropagation();
      discard.current = true;
      accept();
      event.currentTarget.blur();
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      stepBy(event.key === "ArrowUp" ? 1 : -1, event.shiftKey);
    }
  };

  return (
    <div className={cx("flex min-w-0 flex-col gap-1", className)}>
      <label htmlFor={id} className="text-xs font-medium text-ink-muted">
        {label}
      </label>
      <div
        className={cx(
          "flex h-8 items-center rounded-sm border bg-surface transition-[background-color,border-color,box-shadow] duration-(--duration-fast)",
          "focus-within:bg-canvas focus-within:shadow-[0_0_0_3px_var(--color-accent-soft)]",
          invalid
            ? "border-error"
            : "border-transparent focus-within:border-accent hover:border-line hover:focus-within:border-accent",
        )}
      >
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${id}-error` : undefined}
          value={draft ?? (value === null ? "" : display(value, precision))}
          onChange={(event) => setDraft(event.target.value)}
          onFocus={(event) => event.currentTarget.select()}
          onBlur={commitDraft}
          onKeyDown={onKeyDown}
          className="h-full min-w-0 flex-1 bg-transparent pl-2 text-control text-ink tabular-nums outline-none placeholder:text-ink-subtle focus-visible:outline-none"
        />
        {unit && (
          <span className="pr-2 pl-1 text-control text-ink-subtle">{unit}</span>
        )}
      </div>
      {invalid && (
        <p id={`${id}-error`} className="text-xs text-error">
          {rangeError}
        </p>
      )}
    </div>
  );
}
