import { jointedOutline, type Plan, type Wall } from "@kvadratura/model";
import { useId } from "react";
import type { Viewport } from "../store/editor-ui-store";
import { toScreen } from "./plan-view";

type PlanWallsProps = {
  plan: Plan;
  viewport: Viewport;
  selectedIds: readonly string[];
  hoveredId: string | null;
};

const OUTLINE_PX = 1.5;
const HATCH_PX = 5;

const isHeavy = (wall: Wall) => wall.kind !== "partition";

function WallShape({
  plan,
  wall,
  viewport,
  outline = 0,
  className,
  fill,
}: {
  plan: Plan;
  wall: Wall;
  viewport: Viewport;
  outline?: number;
  className?: string;
  fill?: string;
}) {
  const points = jointedOutline(plan, wall);
  if (!points) return null;
  return (
    <polygon
      points={points
        .map((point) => toScreen(viewport, point))
        .map(({ x, y }) => `${x},${y}`)
        .join(" ")}
      strokeWidth={outline}
      strokeLinejoin="round"
      fill={fill}
      className={className}
    />
  );
}

export function PlanWalls({
  plan,
  viewport,
  selectedIds,
  hoveredId,
}: PlanWallsProps) {
  const hatchId = `hatch${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const walls = Object.values(plan.walls);
  const partitions = walls.filter((wall) => !isHeavy(wall));
  const heavy = walls.filter(isHeavy);
  const selected = walls.filter((wall) => selectedIds.includes(wall.id));
  const hovered = walls.find(
    (wall) => wall.id === hoveredId && !selectedIds.includes(wall.id),
  );

  return (
    <g>
      <defs>
        <pattern
          id={hatchId}
          patternUnits="userSpaceOnUse"
          width={HATCH_PX}
          height={HATCH_PX}
          patternTransform="rotate(45)"
        >
          <rect
            width={HATCH_PX}
            height={HATCH_PX}
            className="fill-plan-hatch"
          />
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={HATCH_PX}
            strokeWidth={1.25}
            className="stroke-plan-wall"
          />
        </pattern>
      </defs>
      {walls.map((wall) => (
        <WallShape
          key={wall.id}
          plan={plan}
          wall={wall}
          viewport={viewport}
          outline={OUTLINE_PX * 2}
          className="fill-plan-wall stroke-plan-wall"
        />
      ))}
      {partitions.map((wall) => (
        <WallShape
          key={wall.id}
          plan={plan}
          wall={wall}
          viewport={viewport}
          className="fill-plan-partition"
        />
      ))}
      {heavy.map((wall) => (
        <WallShape
          key={wall.id}
          plan={plan}
          wall={wall}
          viewport={viewport}
          fill={`url(#${hatchId})`}
        />
      ))}
      {hovered && (
        <WallShape
          plan={plan}
          wall={hovered}
          viewport={viewport}
          className="fill-accent/35"
        />
      )}
      {selected.map((wall) => (
        <WallShape
          key={wall.id}
          plan={plan}
          wall={wall}
          viewport={viewport}
          className="fill-accent"
        />
      ))}
    </g>
  );
}
