import type { SVGProps } from "react";

const base: SVGProps<SVGSVGElement> = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export function WallIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M4 20V4h16" />
      <path d="M9 20V9h11" />
      <path d="M4 20h5M20 4v5" />
    </svg>
  );
}

export function DoorIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M3 20h4M17 20h4" />
      <path d="M7 20V6" />
      <path d="M7 6a14 14 0 0 1 10 14" strokeDasharray="2 2.5" />
    </svg>
  );
}

export function WindowIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M3 8h3M18 8h3M3 16h3M18 16h3" />
      <path d="M6 8v8M18 8v8" />
      <path d="M6 10.5h12M6 13.5h12" />
    </svg>
  );
}
