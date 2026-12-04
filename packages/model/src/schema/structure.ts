import { z } from "zod";
import {
  finishSchema,
  hexColorSchema,
  idSchema,
  mmSchema,
  positiveMmSchema,
} from "./primitives";

export const nodeSchema = z
  .object({
    id: idSchema,
    levelId: idSchema,
    x: mmSchema,
    y: mmSchema,
  })
  .strict();

export const wallKindSchema = z.enum(["partition", "loadBearing", "exterior"]);

export const wallStructureMaterialSchema = z.enum([
  "concrete",
  "brick",
  "aeratedBlock",
  "drywall",
]);

export const wallSchema = z
  .object({
    id: idSchema,
    levelId: idSchema,
    startNodeId: idSchema,
    endNodeId: idSchema,
    kind: wallKindSchema,
    loadBearing: z.boolean(),
    structureMaterial: wallStructureMaterialSchema,
    thickness: positiveMmSchema,
    height: positiveMmSchema,
    finishLeft: finishSchema.nullable(),
    finishRight: finishSchema.nullable(),
  })
  .strict();

export const sashSchema = z.enum(["fixed", "turn", "tiltTurn"]);

export const openingSchema = z
  .object({
    id: idSchema,
    wallId: idSchema,
    catalogId: idSchema,
    offset: mmSchema.nonnegative(),
    width: positiveMmSchema,
    height: positiveMmSchema,
    sillHeight: mmSchema.nonnegative(),
    hinge: z.enum(["left", "right"]),
    swing: z.enum(["inside", "outside"]),
    sillDepth: mmSchema.min(0).max(1000).nullable(),
    sashes: z.array(sashSchema).max(6),
  })
  .strict();

export const roomTypeSchema = z.enum([
  "unassigned",
  "living",
  "bedroom",
  "kids",
  "kitchen",
  "kitchenLiving",
  "bathroom",
  "toilet",
  "hallway",
  "storage",
  "balcony",
]);

export const ceilingKindSchema = z.enum([
  "flat",
  "perimeterBox",
  "centerBox",
  "stepped",
]);

export const ceilingSchema = z
  .object({
    kind: ceilingKindSchema,
    boxWidth: positiveMmSchema.max(3000),
    boxDrop: positiveMmSchema.max(1000),
    ledOn: z.boolean(),
    ledTemperature: z.number().int().min(2700).max(6500),
  })
  .strict();

export const baseboardKindSchema = z.enum(["mdf", "pvc", "wood", "hidden"]);

export const baseboardSchema = z
  .object({
    kind: baseboardKindSchema,
    height: positiveMmSchema.max(300),
    color: hexColorSchema,
  })
  .strict();

export const roomSchema = z
  .object({
    id: idSchema,
    levelId: idSchema,
    type: roomTypeSchema,
    name: z.string().max(80).nullable(),
    wallIds: z.array(idSchema).max(512),
    ceilingHeight: positiveMmSchema.nullable(),
    floorFinish: finishSchema.nullable(),
    ceilingFinish: finishSchema.nullable(),
    ceiling: ceilingSchema,
    baseboard: baseboardSchema.nullable(),
  })
  .strict();

export const levelSchema = z
  .object({
    id: idSchema,
    name: z.string().max(80),
    elevation: mmSchema,
  })
  .strict();

export type Node = z.infer<typeof nodeSchema>;
export type WallKind = z.infer<typeof wallKindSchema>;
export type WallStructureMaterial = z.infer<typeof wallStructureMaterialSchema>;
export type Wall = z.infer<typeof wallSchema>;
export type Sash = z.infer<typeof sashSchema>;
export type Opening = z.infer<typeof openingSchema>;
export type CeilingKind = z.infer<typeof ceilingKindSchema>;
export type Ceiling = z.infer<typeof ceilingSchema>;
export type BaseboardKind = z.infer<typeof baseboardKindSchema>;
export type Baseboard = z.infer<typeof baseboardSchema>;
export type RoomType = z.infer<typeof roomTypeSchema>;
export type Room = z.infer<typeof roomSchema>;
export type Level = z.infer<typeof levelSchema>;
