import { z } from "zod";

export const ruleSourceSchema = z
  .object({
    kind: z.enum(["brief", "norm", "manufacturer", "ergonomics", "proposal"]),
    reference: z.string().min(1),
  })
  .strict();

export type RuleSource = z.infer<typeof ruleSourceSchema>;

export const ruleParams = {
  "wall.too-short": {
    params: { minLength: 50 },
    source: { kind: "brief", reference: "US-022" },
  },
  "wall.overlap": {
    params: { minOverlap: 1, lineTolerance: 1 },
    source: { kind: "brief", reference: "US-021" },
  },
} as const satisfies Record<
  string,
  { params: Record<string, number>; source: RuleSource }
>;

export type RuleParamsId = keyof typeof ruleParams;
