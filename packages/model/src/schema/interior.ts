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

export const itemSchema = z
  .object({
    id: idSchema,
    levelId: idSchema,
    catalogId: idSchema,
    position: point3Schema,
    rotation: z.number().min(0).lt(360),
    mirrored: z.boolean(),
    size: size3Schema,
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
    position: point3Schema,
    lumens: z.number().int().nonnegative().max(20000),
    colorTemperature: z.number().int().min(2700).max(6500),
    color: hexColorSchema.nullable(),
    on: z.boolean(),
    groupId: idSchema.nullable(),
  })
  .strict();

export type Product = z.infer<typeof productSchema>;
export type Item = z.infer<typeof itemSchema>;
export type Light = z.infer<typeof lightSchema>;
