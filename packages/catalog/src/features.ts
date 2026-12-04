export type Tier = "free" | "designer";

export const featureTiers = {
  snapshot4k: "free",
  videoHighQuality: "free",
  designerBranding: "designer",
  clientComments: "designer",
  drawingsPdf: "designer",
  unlimitedVariants: "designer",
} as const satisfies Record<string, Tier>;

export type Feature = keyof typeof featureTiers;

export const canUse = (feature: Feature, tier: Tier, paywallEnabled: boolean) =>
  !paywallEnabled || featureTiers[feature] === "free" || tier === "designer";
