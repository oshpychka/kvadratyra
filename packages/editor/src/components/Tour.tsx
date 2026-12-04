import { t, type MessageKey } from "@kvadratura/i18n";
import { Button, IconButton, Island } from "@kvadratura/ui";
import { X } from "lucide-react";
import { useState } from "react";

const STORAGE_KEY = "kvadratura.tour";
const steps: MessageKey[] = ["tour.1", "tour.2", "tour.3", "tour.4"];

const wasSeen = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "done";
  } catch {
    return true;
  }
};

const markSeen = () => {
  try {
    localStorage.setItem(STORAGE_KEY, "done");
  } catch {
    return;
  }
};

export function Tour() {
  const [step, setStep] = useState<number | null>(() => (wasSeen() ? null : 0));
  if (step === null) return null;
  const close = () => {
    markSeen();
    setStep(null);
  };
  const last = step === steps.length - 1;

  return (
    <Island
      role="dialog"
      aria-label={t("tour.label")}
      className="flex w-80 flex-col gap-3 p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-control text-ink">{t(steps[step]!)}</p>
        <IconButton
          size="sm"
          label={t("tour.close")}
          icon={<X aria-hidden="true" className="size-4" />}
          onClick={close}
          className="-mt-1 -mr-2"
        />
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs text-ink-subtle tabular-nums">
          {t("tour.step", { value: step + 1 })}
        </span>
        <Button
          className="h-8 px-3 text-control"
          onClick={last ? close : () => setStep(step + 1)}
        >
          {t(last ? "tour.done" : "tour.next")}
        </Button>
      </div>
    </Island>
  );
}
