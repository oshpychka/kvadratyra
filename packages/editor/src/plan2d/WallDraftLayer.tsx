import {
  add,
  angleOf,
  distance,
  lerp,
  normalize,
  perpendicular,
  scale,
  sub,
} from "@kvadratura/geometry";
import { t } from "@kvadratura/i18n";
import type { Viewport } from "../store/editor-ui-store";
import { DimensionLabel } from "./DimensionLabel";
import { toScreen } from "./plan-view";
import { SnapGuides } from "./SnapGuides";
import type { WallDraft } from "./useWallTool";

type WallDraftLayerProps = { draft: WallDraft; viewport: Viewport };

const LABEL_GAP_PX = 22;

export function WallDraftLayer({ draft, viewport }: WallDraftLayerProps) {
  const { origin, snap, typed } = draft;
  if (!snap) return null;
  const cursor = toScreen(viewport, snap.point);

  return (
    <g aria-hidden="true" className="pointer-events-none">
      <SnapGuides guides={snap.guides} viewport={viewport} />
      {origin && <Segment draft={draft} viewport={viewport} />}
      {snap.target.kind === "node" && (
        <circle
          cx={cursor.x}
          cy={cursor.y}
          r={7}
          strokeWidth={2}
          className="fill-none stroke-accent"
        />
      )}
      {snap.target.kind === "wall" && (
        <rect
          x={cursor.x - 4}
          y={cursor.y - 4}
          width={8}
          height={8}
          transform={`rotate(45 ${cursor.x} ${cursor.y})`}
          strokeWidth={1.5}
          className="fill-canvas stroke-accent"
        />
      )}
      <circle cx={cursor.x} cy={cursor.y} r={3} className="fill-accent" />
      {!origin && (
        <text
          x={cursor.x + 14}
          y={cursor.y - 12}
          className="fill-ink-muted text-[11px] select-none"
        >
          {t("plan.wallStartHint")}
        </text>
      )}
      {origin && typed && (
        <text
          x={cursor.x + 14}
          y={cursor.y + 22}
          className="fill-ink-muted text-[11px] select-none"
        >
          {t("plan.typedHint", { value: typed })}
        </text>
      )}
    </g>
  );
}

function Segment({ draft, viewport }: WallDraftLayerProps) {
  const { origin, snap, typed, props } = draft;
  if (!origin || !snap) return null;
  const a = toScreen(viewport, origin.point);
  const b = toScreen(viewport, snap.point);
  const length = distance(origin.point, snap.point);
  const direction = normalize(sub(b, a));
  const labelAt = add(
    lerp(a, b, 0.5),
    scale(
      perpendicular(direction),
      -((props.thickness * viewport.scale) / 2 + LABEL_GAP_PX),
    ),
  );
  return (
    <g>
      <line
        x1={a.x}
        y1={a.y}
        x2={b.x}
        y2={b.y}
        strokeWidth={Math.max(2, props.thickness * viewport.scale)}
        strokeLinecap="square"
        className="stroke-accent/30"
      />
      <line
        x1={a.x}
        y1={a.y}
        x2={b.x}
        y2={b.y}
        strokeWidth={1.5}
        className="stroke-accent"
      />
      <circle cx={a.x} cy={a.y} r={3} className="fill-accent" />
      {distance(a, b) > 4 && (
        <DimensionLabel
          at={labelAt}
          angle={angleOf(direction)}
          lengthMm={length}
          text={typed ? `${typed}|` : undefined}
          tone="accent"
        />
      )}
    </g>
  );
}
