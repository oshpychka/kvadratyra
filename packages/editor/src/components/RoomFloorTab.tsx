import { defaultFloorFor } from "@kvadratura/catalog";
import { cmToMm, mmToCm, t } from "@kvadratura/i18n";
import {
  baseboardKindSchema,
  defaultBaseboard,
  updateRoom,
  type Baseboard,
  type BaseboardKind,
  type Plan,
  type Room,
} from "@kvadratura/model";
import {
  CompactSelect,
  CompactSwitch,
  CompactTextField,
  NumberField,
} from "@kvadratura/ui";
import { useRecentColors } from "../hooks/useRecentColors";
import { useProjectStore } from "../store/project-store";
import { FinishEditor } from "./finish/FinishEditor";

const HEX = /^#[0-9a-f]{6}$/i;

export function RoomFloorTab({ plan, room }: { plan: Plan; room: Room }) {
  const run = useProjectStore((state) => state.run);
  const recent = useRecentColors(plan);
  const baseboard = room.baseboard;
  const setBaseboard = (patch: Partial<Baseboard>) =>
    run(
      updateRoom(room.id, {
        baseboard: { ...(baseboard ?? defaultBaseboard), ...patch },
      }),
    );

  return (
    <div className="flex flex-col gap-3">
      <FinishEditor
        surface="floor"
        finish={room.floorFinish}
        fallbackId={defaultFloorFor(room.type)}
        recentColors={recent}
        onChange={(floorFinish) => run(updateRoom(room.id, { floorFinish }))}
      />
      <div className="flex flex-col gap-3 border-t border-line pt-3">
        <CompactSwitch
          label={t("baseboard.enabled")}
          checked={baseboard !== null}
          onChange={(on) =>
            run(
              updateRoom(room.id, { baseboard: on ? defaultBaseboard : null }),
            )
          }
        />
        {baseboard && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <CompactSelect<BaseboardKind>
                label={t("baseboard.kind")}
                value={baseboard.kind}
                options={baseboardKindSchema.options.map((kind) => ({
                  value: kind,
                  label: t(`baseboardKind.${kind}`),
                }))}
                onChange={(kind) => setBaseboard({ kind })}
              />
              <NumberField
                label={t("baseboard.height")}
                unit={t("editor.unitCm")}
                value={mmToCm(baseboard.height)}
                min={3}
                max={30}
                precision={1}
                rangeError={t("baseboard.heightError")}
                onCommit={(cm) => setBaseboard({ height: cmToMm(cm) })}
              />
            </div>
            <CompactTextField
              label={t("baseboard.color")}
              value={baseboard.color}
              validate={(text) => HEX.test(text)}
              error={t("finish.colorError")}
              onCommit={(color) => setBaseboard({ color: color.toLowerCase() })}
            />
            <p className="text-xs text-ink-subtle">{t("baseboard.note")}</p>
          </>
        )}
      </div>
    </div>
  );
}
