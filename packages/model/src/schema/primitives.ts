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

export const finishSchema = z
  .object({
    materialId: idSchema,
    color: hexColorSchema.nullable(),
  })
  .strict();

export type Point2 = z.infer<typeof point2Schema>;
export type Point3 = z.infer<typeof point3Schema>;
export type Size3 = z.infer<typeof size3Schema>;
export type Finish = z.infer<typeof finishSchema>;
