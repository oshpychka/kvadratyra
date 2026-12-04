import { t } from "@kvadratura/i18n";
import { Island } from "@kvadratura/ui";

export function Compass({ northAngle }: { northAngle: number }) {
  return (
    <Island
      role="img"
      aria-label={`${t("editor.compass")}: ${northAngle}°`}
      className="flex size-11 items-center justify-center rounded-full"
    >
      <svg
        viewBox="-16 -16 32 32"
        aria-hidden="true"
        className="size-8"
        style={{ transform: `rotate(${northAngle}deg)` }}
      >
        <path d="M0 -12 L4.5 0 L-4.5 0 Z" className="fill-accent" />
        <path d="M0 12 L4.5 0 L-4.5 0 Z" className="fill-line-strong/50" />
        <circle r={1.6} className="fill-canvas" />
      </svg>
    </Island>
  );
}
