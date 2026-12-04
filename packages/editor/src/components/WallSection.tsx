import { wallTypes } from "@kvadratura/catalog";
import { cmToMm, mmToCm, t } from "@kvadratura/i18n";
import {
  setWallLength,
  updateWall,
  type Plan,
  type Wall,
} from "@kvadratura/model";
import { cx, NumberField, PanelSection, buttonStyles } from "@kvadratura/ui";
import { TriangleAlert, Trash2 } from "lucide-react";
import { useDeleteSelection } from "../hooks/useDeleteSelection";
import { useProjectStore } from "../store/project-store";
import { WallKindControl } from "./WallKindControl";

const lengthOf = (plan: Plan, wall: Wall) => {
  const start = plan.nodes[wall.startNodeId];
  const end = plan.nodes[wall.endNodeId];
  return start && end ? Math.hypot(end.x - start.x, end.y - start.y) : 0;
};

export function WallSection({ plan, wall }: { plan: Plan; wall: Wall }) {
  const run = useProjectStore((state) => state.run);
  const { request } = useDeleteSelection();
  const unit = t("editor.unitCm");
  const length = Math.round(lengthOf(plan, wall));

  return (
    <PanelSection title={t("panel.wall")}>
      <NumberField
        label={t("panel.wallLength")}
        unit={unit}
        value={mmToCm(length)}
        min={5}
        max={5000}
        precision={1}
        rangeError={t("panel.lengthError")}
        onCommit={(cm) => run(setWallLength(wall.id, cmToMm(cm)))}
      />
      <div className="grid grid-cols-2 gap-2">
        <NumberField
          label={t("panel.wallThickness")}
          unit={unit}
          value={mmToCm(wall.thickness)}
          min={5}
          max={100}
          precision={1}
          rangeError={t("panel.thicknessError")}
          onCommit={(cm) => run(updateWall(wall.id, { thickness: cmToMm(cm) }))}
        />
        <NumberField
          label={t("panel.wallHeight")}
          unit={unit}
          value={mmToCm(wall.height)}
          min={50}
          max={600}
          precision={1}
          rangeError={t("panel.heightError")}
          onCommit={(cm) => run(updateWall(wall.id, { height: cmToMm(cm) }))}
        />
      </div>
      <WallKindControl
        value={wall.kind}
        onChange={(kind) => {
          const type = wallTypes[kind];
          run(
            updateWall(wall.id, {
              kind,
              loadBearing: type.loadBearing,
              structureMaterial: type.structureMaterial,
              thickness: type.thickness,
            }),
          );
        }}
      />
      {wall.loadBearing && (
        <p className="flex gap-2 rounded-sm bg-warning-soft px-2.5 py-2 text-xs text-warning">
          <TriangleAlert
            aria-hidden="true"
            className="mt-px size-3.5 shrink-0"
          />
          {t("panel.loadBearingNote")}
        </p>
      )}
      <button
        type="button"
        onClick={() => request({ kind: "wall", id: wall.id })}
        className={cx(
          buttonStyles("ghost"),
          "h-8 justify-start gap-2 px-2 text-control text-error hover:bg-error-soft active:bg-error-soft",
        )}
      >
        <Trash2 aria-hidden="true" className="size-4" />
        {t("panel.deleteWall")}
      </button>
    </PanelSection>
  );
}
