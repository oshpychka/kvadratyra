import { activePlan, roomShapes, type Project } from "@kvadratura/model";
import { cx } from "@kvadratura/ui";

const PAD = 400;

export function PlanThumbnail({ project }: { project: Project }) {
  const plan = activePlan(project);
  const nodes = Object.values(plan.nodes);
  const xs = nodes.map((node) => node.x);
  const ys = nodes.map((node) => node.y);
  const minX = Math.min(...xs) - PAD;
  const minY = Math.min(...ys) - PAD;
  const width = Math.max(...xs) - minX + PAD;
  const height = Math.max(...ys) - minY + PAD;

  return (
    <svg
      aria-hidden="true"
      viewBox={`${minX} ${minY} ${width} ${height}`}
      className="h-full w-full"
    >
      {roomShapes(plan).map(({ room, floor }) => (
        <polygon
          key={room.id}
          points={floor.map((point) => `${point.x},${point.y}`).join(" ")}
          className={cx(
            room.type === "bathroom" || room.type === "toilet"
              ? "fill-surface-strong"
              : "fill-canvas",
          )}
        />
      ))}
      {Object.values(plan.walls).map((wall) => {
        const start = plan.nodes[wall.startNodeId]!;
        const end = plan.nodes[wall.endNodeId]!;
        return (
          <line
            key={wall.id}
            x1={start.x}
            y1={start.y}
            x2={end.x}
            y2={end.y}
            strokeWidth={wall.thickness}
            strokeLinecap="square"
            className="stroke-plan-wall"
          />
        );
      })}
    </svg>
  );
}
