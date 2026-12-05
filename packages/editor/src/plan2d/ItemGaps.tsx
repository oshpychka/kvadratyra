import { add, angleOf, lerp, scale } from "@kvadratura/geometry";
import { t } from "@kvadratura/i18n";
import { itemAxes, updateItem, type Item, type Plan } from "@kvadratura/model";
import { useState } from "react";
import type { Viewport } from "../store/editor-ui-store";
import { useProjectStore } from "../store/project-store";
import { DimensionLabel } from "./DimensionLabel";
import { GapInput } from "./GapInput";
import { toScreen } from "./plan-view";
import { rayToFaces, wallFaces } from "./wall-faces";

const MAX_GAP = 6000;
const MIN_LABEL_PX = 30;
const HIT_PX = 22;

type ItemGapsProps = { item: Item; plan: Plan; viewport: Viewport };

export function ItemGaps({ item, plan, viewport }: ItemGapsProps) {
  const run = useProjectStore((state) => state.run);
  const [editing, setEditing] = useState<number | null>(null);
  const faces = wallFaces(plan);
  const { right, front } = itemAxes(item.rotation);
  const directions = [
    { direction: right, half: item.size.width / 2 },
    { direction: scale(right, -1), half: item.size.width / 2 },
    { direction: front, half: item.size.depth / 2 },
    { direction: scale(front, -1), half: item.size.depth / 2 },
  ];

  return (
    <g>
      {directions.map(({ direction, half }, index) => {
        const reach = rayToFaces(faces, item.position, direction);
        if (reach === null) return null;
        const gap = Math.round(reach - half);
        if (gap <= 0 || gap > MAX_GAP) return null;
        const from = toScreen(
          viewport,
          add(item.position, scale(direction, half)),
        );
        const to = toScreen(
          viewport,
          add(item.position, scale(direction, reach)),
        );
        const middle = lerp(from, to, 0.5);
        const showLabel = gap * viewport.scale >= MIN_LABEL_PX;
        const moveTo = (next: number) => {
          setEditing(null);
          const shift = scale(direction, gap - next);
          run(
            updateItem(item.id, {
              position: {
                ...item.position,
                x: Math.round(item.position.x + shift.x),
                y: Math.round(item.position.y + shift.y),
              },
            }),
          );
        };
        return (
          <g key={index}>
            <line
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              className="stroke-accent"
              strokeWidth={1}
              strokeDasharray="3 3"
              pointerEvents="none"
            />
            {showLabel && editing !== index && (
              <g
                role="button"
                aria-label={t("item.editGap")}
                className={item.locked ? undefined : "cursor-text"}
                pointerEvents={item.locked ? "none" : "auto"}
                onPointerDown={(event) => event.stopPropagation()}
                tabIndex={item.locked ? -1 : 0}
                onClick={() => setEditing(index)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter") return;
                  event.stopPropagation();
                  setEditing(index);
                }}
              >
                <circle
                  cx={middle.x}
                  cy={middle.y}
                  r={HIT_PX}
                  className="fill-transparent"
                />
                <DimensionLabel
                  at={middle}
                  angle={angleOf(direction)}
                  lengthMm={gap}
                  tone="accent"
                />
              </g>
            )}
            {editing === index && (
              <GapInput
                at={middle}
                gap={gap}
                onCommit={moveTo}
                onCancel={() => setEditing(null)}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}
