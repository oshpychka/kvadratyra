import { t } from "@kvadratura/i18n";
import {
  finishKey,
  setRoomWallsFinish,
  sideFacing,
  type Finish,
  type Plan,
  type RoomShape,
} from "@kvadratura/model";
import { useRecentColors } from "../hooks/useRecentColors";
import { useProjectStore } from "../store/project-store";
import { FinishEditor } from "./finish/FinishEditor";

const wallFinishes = (plan: Plan, shape: RoomShape) =>
  shape.room.wallIds.flatMap((wallId) => {
    const wall = plan.walls[wallId];
    const side = wall && sideFacing(plan, wall, shape);
    return wall && side ? [wall[finishKey(side)]] : [];
  });

const commonFinish = (finishes: (Finish | null)[]) => {
  const keys = new Set(finishes.map((finish) => JSON.stringify(finish)));
  return keys.size === 1 ? (finishes[0] ?? null) : undefined;
};

export function RoomWallsTab({
  plan,
  shape,
}: {
  plan: Plan;
  shape: RoomShape;
}) {
  const run = useProjectStore((state) => state.run);
  const recent = useRecentColors(plan);
  const common = commonFinish(wallFinishes(plan, shape));

  return (
    <div className="flex flex-col gap-3">
      {common === undefined && (
        <p className="rounded-sm bg-surface px-2.5 py-2 text-xs text-ink-muted">
          {t("finish.mixed")}
        </p>
      )}
      <FinishEditor
        surface="wall"
        finish={common ?? null}
        fallbackId="paint"
        recentColors={recent}
        mixed={common === undefined}
        onChange={(finish) => run(setRoomWallsFinish(shape.room.id, finish))}
      />
    </div>
  );
}
