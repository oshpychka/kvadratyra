import { cmToMm, formatNumber, mmToCm, t } from "@kvadratura/i18n";
import type { Vec } from "@kvadratura/geometry";
import { useState, type KeyboardEvent } from "react";

const WIDTH = 72;
const HEIGHT = 26;

type GapInputProps = {
  at: Vec;
  gap: number;
  onCommit: (gap: number) => void;
  onCancel: () => void;
};

const parseCm = (text: string) => {
  const value = Number(text.replace(",", ".").replace(/\s/g, ""));
  return Number.isFinite(value) && value >= 0 ? cmToMm(value) : null;
};

export function GapInput({ at, gap, onCommit, onCancel }: GapInputProps) {
  const [draft, setDraft] = useState(formatNumber(mmToCm(gap), 1));

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    event.stopPropagation();
    if (event.key === "Escape") onCancel();
    if (event.key !== "Enter") return;
    const next = parseCm(draft);
    if (next === null) onCancel();
    else onCommit(next);
  };

  return (
    <foreignObject
      x={at.x - WIDTH / 2}
      y={at.y - HEIGHT / 2}
      width={WIDTH}
      height={HEIGHT}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <input
        autoFocus
        inputMode="decimal"
        aria-label={t("item.gap")}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        onBlur={onCancel}
        onFocus={(event) => event.target.select()}
        className="size-full rounded-md border border-accent bg-canvas px-2 text-center text-xs font-medium text-ink tabular-nums outline-none"
      />
    </foreignObject>
  );
}
