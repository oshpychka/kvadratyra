import type { Item } from "@kvadratura/model";
import { cx } from "@kvadratura/ui";
import { useMemo } from "react";
import { usePreview } from "../hooks/usePreview";
import type { Viewport } from "../store/editor-ui-store";
import { toScreen } from "./plan-view";

export type ItemTone = "plain" | "hover" | "selected" | "ghost" | "blocked";

type ItemSymbolProps = {
  item: Pick<
    Item,
    "catalogId" | "size" | "parts" | "position" | "rotation" | "mirrored"
  >;
  viewport: Viewport;
  tone: ItemTone;
};

export function ItemSymbol({ item, viewport, tone }: ItemSymbolProps) {
  const { catalogId, size, parts } = item;
  const look = useMemo(
    () => ({ catalogId, size, parts }),
    [catalogId, size, parts],
  );
  const url = usePreview(look, "top");
  const center = toScreen(viewport, item.position);
  const width = Math.max(2, size.width * viewport.scale);
  const depth = Math.max(2, size.depth * viewport.scale);

  return (
    <g
      transform={`translate(${center.x} ${center.y}) rotate(${item.rotation})`}
      opacity={tone === "ghost" || tone === "blocked" ? 0.6 : 1}
      pointerEvents="none"
    >
      {url && (
        <image
          href={url}
          x={-width / 2}
          y={-depth / 2}
          width={width}
          height={depth}
          preserveAspectRatio="none"
          transform={item.mirrored ? "scale(-1 1)" : undefined}
        />
      )}
      <rect
        x={-width / 2}
        y={-depth / 2}
        width={width}
        height={depth}
        rx={1.5}
        className={cx(
          url ? "fill-none" : "fill-surface",
          tone === "selected" || tone === "ghost"
            ? "stroke-accent"
            : tone === "blocked"
              ? "stroke-error"
              : tone === "hover"
                ? "stroke-ink"
                : "stroke-ink-subtle",
        )}
        strokeWidth={tone === "selected" || tone === "hover" ? 1.5 : 0.75}
        strokeDasharray={
          tone === "ghost" || tone === "blocked" ? "4 3" : undefined
        }
      />
    </g>
  );
}
