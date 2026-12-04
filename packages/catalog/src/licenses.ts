import { z } from "zod";

export const licenseEntrySchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    kind: z.enum(["font", "texture", "hdri", "model", "icon"]),
    author: z.string().min(1),
    source: z.url(),
    license: z.enum(["OFL-1.1", "CC0-1.0", "ISC", "MIT"]),
  })
  .strict();

export type LicenseEntry = z.infer<typeof licenseEntrySchema>;

export const licenses = [
  {
    id: "font.onest",
    title: "Onest",
    kind: "font",
    author: "The Onest Project Authors",
    source: "https://github.com/simpals/onest",
    license: "OFL-1.1",
  },
  {
    id: "icons.lucide",
    title: "Lucide",
    kind: "icon",
    author: "Lucide Contributors",
    source: "https://lucide.dev",
    license: "ISC",
  },
] as const satisfies readonly LicenseEntry[];
