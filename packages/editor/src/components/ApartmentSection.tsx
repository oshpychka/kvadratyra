import { cmToMm, mmToCm, t } from "@kvadratura/i18n";
import {
  setCeilingHeight,
  updateSettings,
  type Settings,
} from "@kvadratura/model";
import { NumberField, PanelSection } from "@kvadratura/ui";
import { useProjectStore } from "../store/project-store";

export function ApartmentSection({ settings }: { settings: Settings }) {
  const run = useProjectStore((state) => state.run);
  const update = (patch: Partial<Settings>) => run(updateSettings(patch));

  return (
    <PanelSection title={t("panel.apartment")}>
      <NumberField
        label={t("editor.ceilingHeight")}
        unit={t("editor.unitCm")}
        value={mmToCm(settings.ceilingHeight)}
        min={180}
        max={600}
        precision={1}
        rangeError={t("editor.ceilingHeightError")}
        onCommit={(cm) => run(setCeilingHeight(cmToMm(cm)))}
      />
      <div className="grid grid-cols-2 gap-2">
        <NumberField
          label={t("panel.floor")}
          value={settings.floor}
          nullable
          placeholder={t("panel.notSet")}
          min={-5}
          max={200}
          rangeError={t("panel.floorError")}
          onCommit={(floor) => update({ floor })}
        />
        <NumberField
          label={t("panel.floorsTotal")}
          value={settings.floorsTotal}
          nullable
          placeholder={t("panel.notSet")}
          min={1}
          max={200}
          rangeError={t("panel.floorsTotalError")}
          onCommit={(floorsTotal) => update({ floorsTotal })}
        />
      </div>
      <NumberField
        label={t("panel.northAngle")}
        unit="°"
        value={settings.northAngle}
        min={0}
        max={359}
        step={15}
        rangeError={t("panel.northAngleError")}
        onCommit={(northAngle) => update({ northAngle })}
      />
    </PanelSection>
  );
}
