"use client";

import { Search, X } from "lucide-react";
import { compactBox, compactInput } from "../lib/compact-field";

type SearchFieldProps = {
  label: string;
  value: string;
  placeholder?: string;
  clearLabel: string;
  onChange: (value: string) => void;
};

export function SearchField({
  label,
  value,
  placeholder,
  clearLabel,
  onChange,
}: SearchFieldProps) {
  return (
    <div className={compactBox()}>
      <Search
        aria-hidden="true"
        className="ml-2 size-3.5 shrink-0 text-ink-subtle"
        strokeWidth={2}
      />
      <input
        type="search"
        aria-label={label}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        className={`${compactInput} [&::-webkit-search-cancel-button]:hidden`}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && value) {
            event.stopPropagation();
            onChange("");
          }
        }}
      />
      {value && (
        <button
          type="button"
          aria-label={clearLabel}
          className="mr-1 flex size-6 items-center justify-center rounded-sm text-ink-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
          onClick={() => onChange("")}
        >
          <X aria-hidden="true" className="size-3.5" strokeWidth={2} />
        </button>
      )}
    </div>
  );
}
