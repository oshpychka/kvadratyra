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
  "opening.outside-wall": {
    params: {},
    source: { kind: "brief", reference: "US-025" },
  },
  "opening.overlap": {
    params: { minGap: 0 },
    source: { kind: "brief", reference: "US-027" },
  },
  "door.interior-in-exterior": {
    params: {},
    source: { kind: "brief", reference: "US-027" },
  },
  "door.near-corner": {
    params: { minGap: 100 },
    source: {
      kind: "manufacturer",
      reference: "US-027, ширина наличника 60–100 мм",
    },
  },
  "door.swing-clash": {
    params: {},
    source: { kind: "brief", reference: "US-027" },
  },
  "finish.wrong-surface": {
    params: {},
    source: { kind: "brief", reference: "US-036" },
  },
  "floor.wood-in-wet-room": {
    params: {},
    source: {
      kind: "manufacturer",
      reference:
        "US-036; інструкції виробників ламінату і паркету: не для приміщень з постійною вологою",
    },
  },
  "room.too-small": {
    params: { minArea: 1_000_000 },
    source: { kind: "brief", reference: "US-022" },
  },
} as const satisfies Record<
  string,
  { params: Record<string, number>; source: RuleSource }
>;

export type RuleParamsId = keyof typeof ruleParams;
