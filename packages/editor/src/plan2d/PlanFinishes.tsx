import { findMaterial } from "@kvadratura/catalog";
import { add, scale } from "@kvadratura/geometry";
import type { Finish, Plan } from "@kvadratura/model";
import { useId } from "react";
import { wallpaperSwatchUrl } from "../finishes/swatch-urls";
import type { Viewport } from "../store/editor-ui-store";
import { finishStrips } from "./finish-strips";
import { toScreen } from "./plan-view";

const STRIP_PX = 4;
const PATTERN_PX = 28;

type PlanFinishesProps = { plan: Plan; viewport: Viewport };

function FinishPattern({ id, finish }: { id: string; finish: Finish }) {
  const material = findMaterial(finish.materialId);
  const color = finish.color ?? material?.baseColor ?? "#f2efe9";
  const tile = finish.tile ?? material?.tile;
  const image = material?.texture
    ? `/textures/${material.texture.id}/color.webp`
    : material?.design
      ? wallpaperSwatchUrl(material.design, color)
      : null;
  return (
    <pattern
      id={id}
      patternUnits="userSpaceOnUse"
      width={PATTERN_PX}
      height={PATTERN_PX}
    >
      <rect width={PATTERN_PX} height={PATTERN_PX} fill={color} />
      {image && (
        <image
          href={image}
          width={PATTERN_PX}
          height={PATTERN_PX}
          preserveAspectRatio="xMidYMid slice"
          style={material?.tintable ? { mixBlendMode: "multiply" } : undefined}
        />
      )}
      {material?.look === "tile" && tile && (
        <path
          d={`M0 0H${PATTERN_PX}M0 0V${PATTERN_PX}M${PATTERN_PX / 2} 0V${PATTERN_PX}M0 ${PATTERN_PX / 2}H${PATTERN_PX}`}
          stroke={tile.groutColor}
          strokeWidth={1}
        />
      )}
    </pattern>
  );
}

export function PlanFinishes({ plan, viewport }: PlanFinishesProps) {
  const prefix = `finish${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const strips = finishStrips(plan);
  const patterns = new Map<string, { id: string; finish: Finish }>();
  for (const { finish } of strips) {
    const key = JSON.stringify(finish);
    if (!patterns.has(key))
      patterns.set(key, { id: `${prefix}-${patterns.size}`, finish });
  }
  const width = STRIP_PX / viewport.scale;

  return (
    <g aria-hidden="true" pointerEvents="none">
      <defs>
        {[...patterns.values()].map(({ id, finish }) => (
          <FinishPattern key={id} id={id} finish={finish} />
        ))}
      </defs>
      {strips.map(({ key, finish, start, end, inward }) => {
        const offset = scale(inward, width);
        const points = [start, end, add(end, offset), add(start, offset)]
          .map((point) => toScreen(viewport, point))
          .map(({ x, y }) => `${x},${y}`)
          .join(" ");
        return (
          <polygon
            key={key}
            points={points}
            fill={`url(#${patterns.get(JSON.stringify(finish))!.id})`}
          />
        );
      })}
    </g>
  );
}
