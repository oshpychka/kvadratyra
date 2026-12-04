import { t } from "@kvadratura/i18n";
import {
  finishKey,
  roomOnSide,
  roomShapes,
  setWallFinish,
  type Plan,
  type Wall,
  type WallSide,
} from "@kvadratura/model";
import { PanelSection, SegmentedControl } from "@kvadratura/ui";
import { useState } from "react";
import { useRecentColors } from "../hooks/useRecentColors";
import { useProjectStore } from "../store/project-store";
import { FinishEditor } from "./finish/FinishEditor";
import { roomTitle } from "../plan2d/PlanRooms";

const SIDES: WallSide[] = ["left", "right"];

export function WallFinishSection({ plan, wall }: { plan: Plan; wall: Wall }) {
  const run = useProjectStore((state) => state.run);
  const recent = useRecentColors(plan);
  const shapes = roomShapes(plan);
  const rooms = SIDES.map((side) => roomOnSide(plan, wall, side, shapes));
  const [side, setSide] = useState<WallSide>(
    rooms[0] || !rooms[1] ? "left" : "right",
  );

  return (
    <PanelSection title={t("finish.wallFinish")}>
      <SegmentedControl<WallSide>
        label={t("finish.wallSide")}
        size="sm"
        stretch
        value={side}
        options={SIDES.map((value, index) => {
          const room = rooms[index];
          return {
            value,
            label: room ? roomTitle(room.room) : t("finish.outside"),
          };
        })}
        onChange={setSide}
      />
      <FinishEditor
        surface="wall"
        finish={wall[finishKey(side)]}
        fallbackId="paint"
        recentColors={recent}
        onChange={(finish) => run(setWallFinish(wall.id, side, finish))}
      />
    </PanelSection>
  );
}
