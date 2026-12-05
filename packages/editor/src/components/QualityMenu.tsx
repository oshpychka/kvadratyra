import { t, type MessageKey } from "@kvadratura/i18n";
import { ChevronDown, Gauge } from "lucide-react";
import { useId } from "react";
import type { QualityChoice } from "../scene/quality";
import { useEditorUi } from "../store/editor-ui-store";

const choices: QualityChoice[] = ["auto", "high", "medium", "low"];

export function QualityMenu() {
  const id = useId();
  const quality = useEditorUi((state) => state.quality);
  const autoLevel = useEditorUi((state) => state.autoLevel);
  const setQuality = useEditorUi((state) => state.setQuality);
  const level = t(`quality.${autoLevel}` as MessageKey).toLowerCase();

  return (
    <div className="relative flex h-8 items-center rounded-sm text-ink-muted transition-colors duration-(--duration-fast) focus-within:outline-2 focus-within:outline-accent hover:bg-surface hover:text-ink">
      <label htmlFor={id} className="sr-only">
        {t("quality.label")}
      </label>
      <Gauge
        aria-hidden="true"
        className="pointer-events-none absolute left-2 size-4"
      />
      <select
        id={id}
        value={quality}
        title={
          quality === "auto"
            ? t("quality.autoNow", { level })
            : t("quality.label")
        }
        onChange={(event) => setQuality(event.target.value as QualityChoice)}
        className="h-8 cursor-pointer appearance-none bg-transparent pr-6 pl-8 text-control outline-none"
      >
        {choices.map((choice) => (
          <option key={choice} value={choice}>
            {t(`quality.${choice}` as MessageKey)}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-1.5 size-3.5"
      />
    </div>
  );
}
