import { cmToMm, formatNumber, mmToCm, t } from "@kvadratura/i18n";
import { setCeilingHeight } from "@kvadratura/model";
import { TextField } from "@kvadratura/ui";
import { useState, type FormEvent } from "react";
import { useProjectStore } from "../store/project-store";

const MIN_CM = 180;
const MAX_CM = 600;

const parseCm = (text: string) => {
  const value = Number(text.replace(",", ".").replace(/\s/g, ""));
  return Number.isFinite(value) && value >= MIN_CM && value <= MAX_CM
    ? value
    : null;
};

export function CeilingHeightField({ heightMm }: { heightMm: number }) {
  const run = useProjectStore((state) => state.run);
  const current = formatNumber(mmToCm(heightMm), 1);
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | undefined>();

  const apply = () => {
    if (draft === null) return;
    const cm = parseCm(draft);
    if (cm === null) {
      setError(t("editor.ceilingHeightError"));
      return;
    }
    run(setCeilingHeight(cmToMm(cm)));
    setDraft(null);
    setError(undefined);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    apply();
  };

  return (
    <form onSubmit={onSubmit} noValidate>
      <TextField
        label={t("editor.ceilingHeight")}
        hint={t("editor.ceilingHeightHint")}
        error={error}
        unit={t("editor.unitCm")}
        inputMode="decimal"
        autoComplete="off"
        value={draft ?? current}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={apply}
      />
    </form>
  );
}
