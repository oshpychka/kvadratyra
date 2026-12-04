import type { Plan } from "@kvadratura/model";
import { useId } from "react";
import type { Viewport } from "../store/editor-ui-store";
import { toScreen, wallSegments, type WallSegment } from "./plan-view";

type PlanWallsProps = {
  plan: Plan;
  viewport: Viewport;
  selectedId: string | null;
  hoveredId: string | null;
};

const OUTLINE_PX = 1.5;
const HATCH_PX = 5;

const isHeavy = ({ wall }: WallSegment) => wall.kind !== "partition";

function WallLine({
  segment,
  viewport,
  extra = 0,
  className,
  stroke,
}: {
  segment: WallSegment;
  viewport: Viewport;
  extra?: number;
  className?: string;
  stroke?: string;
}) {
  const start = toScreen(viewport, segment.start);
  const end = toScreen(viewport, segment.end);
  return (
    <line
      x1={start.x}
      y1={start.y}
      x2={end.x}
      y2={end.y}
      strokeWidth={Math.max(2, segment.wall.thickness * viewport.scale) + extra}
      strokeLinecap="square"
      stroke={stroke}
      className={className}
    />
  );
}

export function PlanWalls({
  plan,
  viewport,
  selectedId,
  hoveredId,
}: PlanWallsProps) {
  const hatchId = `hatch${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const segments = wallSegments(plan);
  const partitions = segments.filter((segment) => !isHeavy(segment));
  const heavy = segments.filter(isHeavy);
  const selected = segments.find(({ wall }) => wall.id === selectedId);
  const hovered = segments.find(
    ({ wall }) => wall.id === hoveredId && wall.id !== selectedId,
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
      {segments.map((segment) => (
        <WallLine
          key={segment.wall.id}
          segment={segment}
          viewport={viewport}
          extra={OUTLINE_PX * 2}
          className="stroke-plan-wall"
        />
      ))}
      {partitions.map((segment) => (
        <WallLine
          key={segment.wall.id}
          segment={segment}
          viewport={viewport}
          className="stroke-plan-partition"
        />
      ))}
      {heavy.map((segment) => (
        <WallLine
          key={segment.wall.id}
          segment={segment}
          viewport={viewport}
          stroke={`url(#${hatchId})`}
        />
      ))}
      {hovered && (
        <WallLine
          segment={hovered}
          viewport={viewport}
          className="stroke-accent/35"
        />
      )}
      {selected && (
        <WallLine
          segment={selected}
          viewport={viewport}
          className="stroke-accent"
        />
      )}
    </g>
  );
}
