import { cmToMm, formatArea, formatLength, mmToCm, t } from "@kvadratura/i18n";
import { polygonEdgeLengths } from "@kvadratura/geometry";
import {
  roomTypeSchema,
  updateRoom,
  type RoomShape,
  type RoomType,
  type Settings,
} from "@kvadratura/model";
import { CompactSelect, CompactTextField, NumberField } from "@kvadratura/ui";
import { useProjectStore } from "../store/project-store";

const roomTypes = roomTypeSchema.options.map((type) => ({
  value: type,
  label: t(`roomType.${type}`),
}));

type RoomBasicsProps = { shape: RoomShape; settings: Settings };

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between text-control">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="font-medium text-ink tabular-nums">{value}</dd>
    </div>
  );
}

export function RoomBasics({ shape, settings }: RoomBasicsProps) {
  const run = useProjectStore((state) => state.run);
  const { room } = shape;
  const perimeter = polygonEdgeLengths(shape.floor).reduce(
    (sum, length) => sum + length,
    0,
  );

  return (
    <>
      <dl className="flex flex-col gap-1.5 rounded-sm bg-surface px-2.5 py-2">
        <Readout label={t("panel.roomArea")} value={formatArea(shape.area)} />
        <Readout
          label={t("panel.roomPerimeter")}
          value={formatLength(Math.round(perimeter))}
        />
      </dl>
      <CompactSelect<RoomType>
        label={t("panel.roomType")}
        value={room.type}
        options={roomTypes}
        onChange={(type) => run(updateRoom(room.id, { type }))}
      />
      <CompactTextField
        label={t("panel.roomName")}
        value={room.name ?? ""}
        placeholder={t("panel.roomNamePlaceholder")}
        onCommit={(name) => run(updateRoom(room.id, { name: name || null }))}
      />
      <NumberField
        label={t("panel.roomCeiling")}
        unit={t("editor.unitCm")}
        value={room.ceilingHeight === null ? null : mmToCm(room.ceilingHeight)}
        nullable
        placeholder={`${mmToCm(settings.ceilingHeight)}`}
        min={180}
        max={600}
        precision={1}
        rangeError={t("editor.ceilingHeightError")}
        onCommit={(cm) =>
          run(
            updateRoom(room.id, {
              ceilingHeight: cm === null ? null : cmToMm(cm),
            }),
          )
        }
      />
      <p className="-mt-2 text-xs text-ink-subtle">
        {t("panel.roomCeilingHint")}
      </p>
    </>
  );
}
