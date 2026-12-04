"use client";

import { useId, useRef, useState } from "react";
import { compactBox, compactInput, compactLabel } from "../lib/compact-field";

type CompactTextFieldProps = {
  label: string;
  value: string;
  placeholder?: string;
  maxLength?: number;
  validate?: (value: string) => boolean;
  error?: string;
  onCommit: (value: string) => void;
};

export function CompactTextField({
  label,
  value,
  placeholder,
  maxLength = 80,
  validate,
  error,
  onCommit,
}: CompactTextFieldProps) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  const discard = useRef(false);

  const commit = () => {
    if (discard.current) {
      discard.current = false;
      return;
    }
    if (draft === null) return;
    const next = draft.trim();
    if (validate && !validate(next)) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    setDraft(null);
    if (next !== value) onCommit(next);
  };

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className={compactLabel}>
        {label}
      </label>
      <div className={compactBox(invalid)}>
        <input
          id={id}
          value={draft ?? value}
          placeholder={placeholder}
          maxLength={maxLength}
          autoComplete="off"
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${id}-error` : undefined}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter") commit();
            if (event.key === "Escape") {
              event.stopPropagation();
              discard.current = true;
              setInvalid(false);
              setDraft(null);
              event.currentTarget.blur();
            }
          }}
          className={compactInput}
        />
      </div>
      {invalid && error && (
        <p id={`${id}-error`} className="text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}
