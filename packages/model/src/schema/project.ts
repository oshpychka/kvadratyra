import { z } from "zod";
import { idSchema, positiveMmSchema } from "./primitives";
import { itemSchema, lightSchema } from "./interior";
import {
  levelSchema,
  nodeSchema,
  openingSchema,
  roomSchema,
  wallSchema,
} from "./structure";
import { cameraPathSchema } from "./camera-path";

export const FORMAT_VERSION = 4;

const MAX_ENTITIES = 5000;

const entityMap = <T extends z.ZodType>(entity: T) =>
  z
    .record(idSchema, entity)
    .refine(
      (map) => Object.keys(map).length <= MAX_ENTITIES,
      "too many entities",
    );

export const residentSchema = z
  .object({
    id: idSchema,
    name: z.string().max(40),
    height: positiveMmSchema.max(2500),
    weightKg: z.number().int().positive().max(300).nullable(),
    ageGroup: z.enum(["child", "adult", "senior"]),
    handedness: z.enum(["right", "left"]),
    mobility: z.enum(["none", "wheelchair", "walker"]),
  })
  .strict();

export const petSchema = z
  .object({
    id: idSchema,
    kind: z.enum(["cat", "dog", "other"]),
    size: z.enum(["small", "medium", "large"]),
  })
  .strict();

export const planSchema = z
  .object({
    levels: entityMap(levelSchema),
    nodes: entityMap(nodeSchema),
    walls: entityMap(wallSchema),
    openings: entityMap(openingSchema),
    rooms: entityMap(roomSchema),
    items: entityMap(itemSchema),
    lights: entityMap(lightSchema),
    cameraPath: cameraPathSchema,
  })
  .strict();

export const variantSchema = z
  .object({
    id: idSchema,
    name: z.string().max(80),
    plan: planSchema,
  })
  .strict();

export const settingsSchema = z
  .object({
    ceilingHeight: positiveMmSchema.min(1800).max(6000),
    floor: z.number().int().min(-5).max(200).nullable(),
    floorsTotal: z.number().int().min(1).max(200).nullable(),
    northAngle: z.number().int().min(0).lt(360),
    city: z.string().max(32),
  })
  .strict();

export const dismissalsSchema = z
  .object({
    findings: z.array(z.string().max(256)).max(MAX_ENTITIES),
    rules: z.array(z.string().max(128)).max(512),
  })
  .strict();

export const estimateSchema = z
  .object({
    lines: z
      .array(
        z
          .object({
            id: idSchema,
            label: z.string().max(120),
            quantity: z.number().nonnegative(),
            unit: z.enum(["pcs", "m", "m2"]),
            priceKop: z.number().int().nonnegative().nullable(),
          })
          .strict(),
      )
      .max(MAX_ENTITIES),
  })
  .strict();

export const projectSchema = z
  .object({
    formatVersion: z.literal(FORMAT_VERSION),
    id: idSchema,
    name: z.string().min(1).max(80),
    objectType: z.enum(["apartment", "house"]),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
    settings: settingsSchema,
    residents: z.array(residentSchema).max(12),
    pets: z.array(petSchema).max(12),
    variants: z.array(variantSchema).min(1).max(50),
    activeVariantId: idSchema,
    estimate: estimateSchema,
    dismissals: dismissalsSchema,
  })
  .strict()
  .refine(
    (project) =>
      project.variants.some(
        (variant) => variant.id === project.activeVariantId,
      ),
    {
      message: "active variant is missing",
      path: ["activeVariantId"],
    },
  );

export type Resident = z.infer<typeof residentSchema>;
export type Pet = z.infer<typeof petSchema>;
export type Plan = z.infer<typeof planSchema>;
export type Variant = z.infer<typeof variantSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type Dismissals = z.infer<typeof dismissalsSchema>;
export type Project = z.infer<typeof projectSchema>;
export type EntityKind = Exclude<keyof Plan, "cameraPath">;
