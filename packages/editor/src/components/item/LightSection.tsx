import { t, type MessageKey } from "@kvadratura/i18n";
import { updateLight, type Light } from "@kvadratura/model";
import {
  CompactSwitch,
  NumberField,
  PanelSection,
  SegmentedControl,
} from "@kvadratura/ui";
import { useProjectStore } from "../../store/project-store";
import { ColorField } from "../finish/ColorField";

const temperatures = { warm: 2700, neutral: 4000, cool: 6500 } as const;

type Tone = keyof typeof temperatures;

const toneOf = (kelvin: number): Tone | "custom" =>
  (Object.entries(temperatures).find(
    ([, value]) => value === kelvin,
  )?.[0] as Tone) ?? "custom";

export function LightSection({ light }: { light: Light }) {
  const run = useProjectStore((state) => state.run);
  const tone = toneOf(light.colorTemperature);

  return (
    <PanelSection title={t(`lightType.${light.catalogId}` as MessageKey)}>
      <CompactSwitch
        label={t("light.on")}
        checked={light.on}
        onChange={(on) => run(updateLight(light.id, { on }))}
      />
      <NumberField
        label={t("light.brightness")}
        value={light.lumens}
        unit={t("light.lumens")}
        min={50}
        max={20000}
        rangeError={t("light.lumensError")}
        onCommit={(lumens) => run(updateLight(light.id, { lumens }))}
      />
      {light.kind === "ledStrip" && light.color ? (
        <ColorField
          value={light.color}
          recent={[]}
          onChange={(color) => run(updateLight(light.id, { color }))}
        />
      ) : (
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-ink-muted">
            {t("light.temperature")}
          </span>
          <SegmentedControl
            label={t("light.temperature")}
            size="sm"
            stretch
            value={tone === "custom" ? "warm" : tone}
            options={(Object.keys(temperatures) as Tone[]).map((value) => ({
              value,
              label: t(`light.${value}` as MessageKey),
            }))}
            onChange={(value) =>
              run(
                updateLight(light.id, {
                  colorTemperature: temperatures[value],
                }),
              )
            }
          />
          <NumberField
            label={t("light.temperature")}
            hideLabel
            value={light.colorTemperature}
            unit="K"
            min={2700}
            max={6500}
            rangeError={t("light.temperatureError")}
            onCommit={(colorTemperature) =>
              run(updateLight(light.id, { colorTemperature }))
            }
          />
        </div>
      )}
    </PanelSection>
  );
}
