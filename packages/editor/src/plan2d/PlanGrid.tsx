import type { Viewport } from "../store/editor-ui-store";

type PlanGridProps = { viewport: Viewport; width: number; height: number };

const MINOR = 100;
const MAJOR = 1000;
const MIN_GAP_PX = 8;

const linePositions = (offset: number, step: number, size: number) => {
  const first = Math.ceil(-offset / step) * step;
  const positions: number[] = [];
  for (let position = first; position + offset <= size; position += step)
    positions.push(position);
  return positions;
};

const gridPath = (
  viewport: Viewport,
  width: number,
  height: number,
  step: number,
) => {
  const screenStep = step * viewport.scale;
  const xs = linePositions(viewport.x, screenStep, width);
  const ys = linePositions(viewport.y, screenStep, height);
  return [
    ...xs.map((x) => `M${Math.round(x + viewport.x) + 0.5} 0V${height}`),
    ...ys.map((y) => `M0 ${Math.round(y + viewport.y) + 0.5}H${width}`),
  ].join("");
};

export function PlanGrid({ viewport, width, height }: PlanGridProps) {
  const showMinor = MINOR * viewport.scale >= MIN_GAP_PX;
  const majorStep = MAJOR * viewport.scale >= MIN_GAP_PX ? MAJOR : MAJOR * 10;
  return (
    <g aria-hidden="true" shapeRendering="crispEdges">
      {showMinor && (
        <path
          d={gridPath(viewport, width, height, MINOR)}
          className="stroke-paper-line"
        />
      )}
      <path
        d={gridPath(viewport, width, height, majorStep)}
        className="stroke-paper-line-strong"
      />
    </g>
  );
}
