import { wallOverlap } from "./rules/wall-overlap";
import { wallTooShort } from "./rules/wall-too-short";
import type { Rule } from "./types";

export const rules: readonly Rule[] = [wallTooShort, wallOverlap];
