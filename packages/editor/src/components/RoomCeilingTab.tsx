import { cmToMm, mmToCm, t } from "@kvadratura/i18n";
import {
  ceilingKindSchema,
  updateRoom,
  type Ceiling,
  type CeilingKind,
  type Plan,
  type Room,
} from "@kvadratura/model";
import {
  CompactSelect,
  CompactSwitch,
  NumberField,
  SegmentedControl,
} from "@kvadratura/ui";
import { useRecentColors } from "../hooks/useRecentColors";
import { useProjectStore } from "../store/project-store";
import { FinishEditor } from "./finish/FinishEditor";

const tones = [
  { value: "3000", label: t("ceiling.warm") },
  { value: "4000", label: t("ceiling.neutral") },
  { value: "6000", label: t("ceiling.cold") },
];

export function RoomCeilingTab({ plan, room }: { plan: Plan; room: Room }) {
  const run = useProjectStore((state) => state.run);
  const recent = useRecentColors(plan);
  const { ceiling } = room;
  const setCeiling = (patch: Partial<Ceiling>) =>
    run(updateRoom(room.id, { ceiling: { ...ceiling, ...patch } }));
  const hasBox = ceiling.kind !== "flat";
  const hasCove = ceiling.kind === "perimeterBox" || ceiling.kind === "stepped";

  return (
    <div className="flex flex-col gap-3">
      <CompactSelect<CeilingKind>
        label={t("ceiling.kind")}
        value={ceiling.kind}
        options={ceilingKindSchema.options.map((kind) => ({
          value: kind,
          label: t(`ceilingKind.${kind}`),
        }))}
        onChange={(kind) => setCeiling({ kind })}
      />
      {hasBox && (
        <div className="grid grid-cols-2 gap-2">
          <NumberField
            label={t("ceiling.boxWidth")}
            unit={t("editor.unitCm")}
            value={mmToCm(ceiling.boxWidth)}
            min={10}
            max={300}
            precision={1}
            rangeError={t("ceiling.boxWidthError")}
            onCommit={(cm) => setCeiling({ boxWidth: cmToMm(cm) })}
          />
          <NumberField
            label={t("ceiling.boxDrop")}
            unit={t("editor.unitCm")}
            value={mmToCm(ceiling.boxDrop)}
            min={3}
            max={100}
            precision={1}
            rangeError={t("ceiling.boxDropError")}
            onCommit={(cm) => setCeiling({ boxDrop: cmToMm(cm) })}
          />
        </div>
      )}
      {hasCove && (
        <>
          <CompactSwitch
            label={t("ceiling.led")}
            checked={ceiling.ledOn}
            onChange={(ledOn) => setCeiling({ ledOn })}
          />
          {ceiling.ledOn && (
            <SegmentedControl
              label={t("ceiling.ledTone")}
              size="sm"
              stretch
              value={
                tones.find(
                  (tone) => Number(tone.value) >= ceiling.ledTemperature,
                )?.value ?? "6000"
              }
              options={tones}
              onChange={(value) =>
                setCeiling({ ledTemperature: Number(value) })
              }
            />
          )}
        </>
      )}
      <div className="border-t border-line pt-3">
        <FinishEditor
          surface="ceiling"
          finish={room.ceilingFinish}
          fallbackId="stretchCeilingMatte"
          recentColors={recent}
          onChange={(ceilingFinish) =>
            run(updateRoom(room.id, { ceilingFinish }))
          }
        />
      </div>
    </div>
  );
}
