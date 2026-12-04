import { formatNumber, mmToCm } from "@kvadratura/i18n";
import type { Vec } from "@kvadratura/geometry";
import { cx } from "@kvadratura/ui";

type DimensionLabelProps = {
  at: Vec;
  angle: number;
  lengthMm: number;
  text?: string;
  tone?: "plain" | "accent";
};

const CHAR_PX = 6.6;
const PAD_PX = 6;

export const uprightAngle = (radians: number) => {
  const degrees = (radians * 180) / Math.PI;
  if (degrees > 90) return degrees - 180;
  if (degrees <= -90) return degrees + 180;
  return degrees;
};

export function DimensionLabel({
  at,
  angle,
  lengthMm,
  text = formatNumber(mmToCm(lengthMm), 1),
  tone = "plain",
}: DimensionLabelProps) {
  const width = text.length * CHAR_PX + PAD_PX * 2;
  return (
    <g transform={`translate(${at.x} ${at.y}) rotate(${uprightAngle(angle)})`}>
      <rect
        x={-width / 2}
        y={-9}
        width={width}
        height={18}
        rx={4}
        className={cx(tone === "accent" ? "fill-accent" : "fill-paper")}
      />
      <text
        textAnchor="middle"
        dominantBaseline="central"
        className={cx(
          "text-[11px] font-medium tabular-nums select-none",
          tone === "accent" ? "fill-canvas" : "fill-ink-muted",
        )}
      >
        {text}
      </text>
    </g>
  );
}
