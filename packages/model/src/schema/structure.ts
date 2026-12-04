import { z } from "zod";
import {
  finishSchema,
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
export type Opening = z.infer<typeof openingSchema>;
export type RoomType = z.infer<typeof roomTypeSchema>;
export type Room = z.infer<typeof roomSchema>;
export type Level = z.infer<typeof levelSchema>;
