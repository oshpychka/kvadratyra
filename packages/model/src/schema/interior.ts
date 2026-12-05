import { z } from "zod";
import {
  finishSchema,
  hexColorSchema,
  idSchema,
  point3Schema,
  size3Schema,
} from "./primitives";

export const productSchema = z
  .object({
    shopId: idSchema,
    sku: z.string().max(64),
    priceKop: z.number().int().nonnegative(),
    url: z.url().max(2048),
  })
  .strict();

export const hostSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("floor") }).strict(),
  z.object({ kind: z.literal("ceiling") }).strict(),
  z.object({ kind: z.literal("item"), itemId: idSchema }).strict(),
  z.object({ kind: z.literal("wall"), wallId: idSchema }).strict(),
]);

export const lightKindSchema = z.enum([
  "chandelier",
  "pendant",
  "spot",
  "track",
  "sconce",
  "floorLamp",
  "tableLamp",
  "ledStrip",
]);

export const itemSchema = z
  .object({
    id: idSchema,
    levelId: idSchema,
    catalogId: idSchema,
    position: point3Schema,
    rotation: z.number().min(0).lt(360),
    mirrored: z.boolean(),
    size: size3Schema,
    host: hostSchema,
    parts: z.record(z.string().max(32), finishSchema),
    locked: z.boolean(),
    groupId: idSchema.nullable(),
    product: productSchema.nullable(),
  })
  .strict();

export const lightSchema = z
  .object({
    id: idSchema,
    levelId: idSchema,
    catalogId: idSchema,
    kind: lightKindSchema,
    position: point3Schema,
    rotation: z.number().min(0).lt(360),
    host: hostSchema,
    points: z.array(point3Schema).max(256),
    lumens: z.number().int().nonnegative().max(20000),
    colorTemperature: z.number().int().min(2700).max(6500),
    color: hexColorSchema.nullable(),
    on: z.boolean(),
    groupId: idSchema.nullable(),
  })
  .strict();

export type Host = z.infer<typeof hostSchema>;
export type LightKind = z.infer<typeof lightKindSchema>;
export type Product = z.infer<typeof productSchema>;
export type Item = z.infer<typeof itemSchema>;
export type Light = z.infer<typeof lightSchema>;
