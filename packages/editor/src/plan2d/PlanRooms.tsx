import { formatArea, t } from "@kvadratura/i18n";
import { roomShapes, type Plan, type Room } from "@kvadratura/model";
import { cx } from "@kvadratura/ui";
import type { Viewport } from "../store/editor-ui-store";
import { toScreen } from "./plan-view";

type PlanRoomsProps = {
  plan: Plan;
  viewport: Viewport;
  selectedId: string | null;
  hoveredId: string | null;
};

const MIN_LABEL_PX = 56;

const fillOf = (
  id: string,
  selectedId: string | null,
  hoveredId: string | null,
) => {
  if (id === selectedId) return "fill-accent-soft";
  if (id === hoveredId) return "fill-accent-soft/40";
  return "fill-canvas";
};

export const roomTitle = (room: Room) =>
  room.name ?? t(`roomType.${room.type}`);

export function PlanRooms({
  plan,
  viewport,
  selectedId,
  hoveredId,
}: PlanRoomsProps) {
  const shapes = roomShapes(plan);
  return (
    <g>
      {shapes.map(({ room, floor }) => (
        <polygon
          key={room.id}
          points={floor
            .map((point) => toScreen(viewport, point))
            .map(({ x, y }) => `${x},${y}`)
            .join(" ")}
          className={cx(
            "transition-[fill] duration-(--duration-fast)",
            fillOf(room.id, selectedId, hoveredId),
          )}
        />
      ))}
      {shapes.map(({ room, floor, area, label }) => {
        const xs = floor.map((point) => point.x);
        const ys = floor.map((point) => point.y);
        const size =
          Math.min(
            Math.max(...xs) - Math.min(...xs),
            Math.max(...ys) - Math.min(...ys),
          ) * viewport.scale;
        if (size < MIN_LABEL_PX) return null;
        const at = toScreen(viewport, label);
        return (
          <text
            key={room.id}
            x={at.x}
            y={at.y}
            textAnchor="middle"
            aria-hidden="true"
            className="pointer-events-none select-none"
          >
            <tspan
              x={at.x}
              dy="-0.2em"
              className={cx(
                "text-[13px] font-semibold",
                room.id === selectedId ? "fill-accent-ink" : "fill-ink",
              )}
            >
              {roomTitle(room)}
            </tspan>
            <tspan
              x={at.x}
              dy="1.35em"
              className="fill-ink-muted text-[12px] tabular-nums"
            >
              {formatArea(area)}
            </tspan>
          </text>
        );
      })}
    </g>
  );
}
