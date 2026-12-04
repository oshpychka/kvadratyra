export function BrandMark({ label }: { label: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      role="img"
      aria-label={label}
      className="size-6 shrink-0"
    >
      <rect width="24" height="24" rx="6" className="fill-accent" />
      <path
        d="M6.5 6.5h11v11h-6.5v-4.5h-4.5z"
        fill="none"
        strokeWidth="2"
        strokeLinejoin="round"
        className="stroke-canvas"
      />
    </svg>
  );
}
