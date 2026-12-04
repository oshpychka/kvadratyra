import { z } from "zod";

export const idSchema = z.string().min(1).max(64);

export const mmSchema = z.number().int();

export const positiveMmSchema = mmSchema.positive();

export const point2Schema = z.object({ x: mmSchema, y: mmSchema }).strict();

export const point3Schema = z
  .object({ x: mmSchema, y: mmSchema, z: mmSchema })
  .strict();

export const size3Schema = z
  .object({
    width: positiveMmSchema,
    depth: positiveMmSchema,
    height: positiveMmSchema,
  })
  .strict();

export const hexColorSchema = z.string().regex(/^#[0-9a-f]{6}$/i);

export const glossSchema = z.enum([
  "deepMatte",
  "matte",
  "semiMatte",
  "satin",
  "semiGloss",
  "gloss",
]);

export const layoutPatternSchema = z.enum([
  "straight",
  "offset",
  "diagonal",
  "herringbone",
]);

export const tileSchema = z
  .object({
    width: positiveMmSchema.max(3000),
    height: positiveMmSchema.max(3000),
    groutWidth: mmSchema.min(0).max(20),
    groutColor: hexColorSchema,
  })
  .strict();

export const finishSchema = z
  .object({
    materialId: idSchema,
    color: hexColorSchema.nullable(),
    gloss: glossSchema.nullable(),
    pattern: layoutPatternSchema,
    scale: z.number().int().min(10).max(1000),
    rotation: z.number().int().min(0).lt(360),
    tile: tileSchema.nullable(),
  })
  .strict();

export type Point2 = z.infer<typeof point2Schema>;
export type Point3 = z.infer<typeof point3Schema>;
export type Size3 = z.infer<typeof size3Schema>;
export type Gloss = z.infer<typeof glossSchema>;
export type LayoutPattern = z.infer<typeof layoutPatternSchema>;
export type Tile = z.infer<typeof tileSchema>;
export type Finish = z.infer<typeof finishSchema>;
