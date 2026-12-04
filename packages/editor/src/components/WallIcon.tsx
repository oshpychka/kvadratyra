import type { SVGProps } from "react";

export function WallIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M4 20V4h16" />
      <path d="M9 20V9h11" />
      <path d="M4 20h5M20 4v5" />
    </svg>
  );
}
