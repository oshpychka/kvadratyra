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
  "door.blocked-by-item": {
    params: { tolerance: 1 },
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
  "item.collision": {
    params: { tolerance: 1 },
    source: { kind: "brief", reference: "US-053" },
  },
  "item.above-ceiling": {
    params: {},
    source: { kind: "brief", reference: "US-053" },
  },
  "item.narrow-passage": {
    params: { minPassage: 700, ignoreBelow: 150, minHeight: 600 },
    source: {
      kind: "ergonomics",
      reference:
        "US-053; Нойферт: прохід між меблями 700 мм мінімум, 900 мм зручно. Пропозиція, не норма",
    },
  },
  "item.front-blocked": {
    params: {},
    source: { kind: "brief", reference: "US-053" },
  },
  "kitchen.fridge-near-stove": {
    params: { gasGap: 300, electricGap: 50 },
    source: {
      kind: "manufacturer",
      reference:
        "US-053; інструкції виробників холодильників: відступ від газової плити 300 мм, від електричної 50 мм. Звірити з 2–3 інструкціями",
    },
  },
  "item.heavy-on-drywall": {
    params: {},
    source: { kind: "brief", reference: "US-053" },
  },
  "bed.near-window-or-radiator": {
    params: { windowGap: 300, radiatorGap: 500 },
    source: {
      kind: "proposal",
      reference: "US-053; пропозиція, не норма",
    },
  },
  "item.non-standard-size": {
    params: {},
    source: {
      kind: "ergonomics",
      reference: "US-049, US-053; діапазони розмірів у каталозі меблів",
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
