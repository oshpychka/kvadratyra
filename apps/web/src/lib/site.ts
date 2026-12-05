export const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
);

export const publicPaths = ["/", "/privacy", "/terms", "/licenses"] as const;
