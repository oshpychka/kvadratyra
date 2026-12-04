import { cmToMm, formatArea, mmToCm, t } from "@kvadratura/i18n";
import {
  roomShapes,
  setCeilingHeight,
  updateSettings,
  type Plan,
  type Settings,
} from "@kvadratura/model";
import { NumberField, PanelSection } from "@kvadratura/ui";
import { useProjectStore } from "../store/project-store";

type ApartmentSectionProps = { settings: Settings; plan: Plan };

export function ApartmentSection({ settings, plan }: ApartmentSectionProps) {
  const run = useProjectStore((state) => state.run);
  const update = (patch: Partial<Settings>) => run(updateSettings(patch));
  const shapes = roomShapes(plan);
  const total = shapes.reduce((sum, shape) => sum + shape.area, 0);

  return (
    <PanelSection title={t("panel.apartment")}>
      <dl className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-0.5 rounded-sm bg-surface px-2.5 py-2">
          <dt className="text-xs text-ink-muted">{t("panel.totalArea")}</dt>
          <dd className="text-base font-semibold tabular-nums">
            {formatArea(total)}
          </dd>
        </div>
        <div className="flex flex-col gap-0.5 rounded-sm bg-surface px-2.5 py-2">
          <dt className="text-xs text-ink-muted">{t("panel.roomsCount")}</dt>
          <dd className="text-base font-semibold tabular-nums">
            {shapes.length}
          </dd>
        </div>
      </dl>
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
